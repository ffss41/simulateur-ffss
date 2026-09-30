'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { seDeconnecter, useConnexion } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { FONCTIONS, cleStockage, libelleFonction } from '../lib/types';
import { SCENARIOS, trouverScenario } from '../lib/scenarios';
import { ROLE_PRINCIPAL, rolesJouables } from '../lib/roles';
import { LIBELLES_DIFFICULTE } from '../lib/scenario';

// Pas de 0/O ni de 1/I pour éviter les confusions à l'oral
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function genererCode(): string {
  const tirage = new Uint32Array(6);
  crypto.getRandomValues(tirage);
  return Array.from(tirage, (n) => ALPHABET[n % ALPHABET.length]).join('');
}

const champ =
  'w-full rounded-md border border-[#c9d2dc] bg-white px-3 py-2 text-[#1b2733] focus:outline-none focus:ring-2 focus:ring-[#1d3a5f]';
const bouton =
  'w-full rounded-md px-4 py-2.5 font-semibold text-white disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-offset-2';

export default function Accueil() {
  const router = useRouter();
  const connexion = useConnexion();

  const [pseudoAnimateur, setPseudoAnimateur] = useState('');
  const [scenarioId, setScenarioId] = useState('');
  const [code, setCode] = useState('');
  const [pseudoStagiaire, setPseudoStagiaire] = useState('');
  const [fonction, setFonction] = useState<string>('chef_poste');
  const [roleChoisi, setRoleChoisi] = useState<string>(ROLE_PRINCIPAL);
  // Infos sur l'exercice correspondant au code tapé : scénario et rôles déjà pris
  const [infosSession, setInfosSession] = useState<{
    code: string;
    scenarioId: string | null;
    pris: Record<string, string>;
  } | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const scenarioChoisi = SCENARIOS.find((s) => s.id === scenarioId);

  // Dès que le code est complet, on regarde quel scénario il utilise et quels rôles sont déjà pris
  useEffect(() => {
    const c = code.trim().toUpperCase();
    if (c.length < 6) return;
    let annule = false;
    (async () => {
      const { data: session } = await supabase
        .from('sim_sessions')
        .select('id, scenario_id')
        .eq('code', c)
        .maybeSingle();
      if (annule || !session) return;
      const { data: presents } = await supabase
        .from('sim_participants')
        .select('pseudo, role, acteur_id')
        .eq('session_id', session.id);
      if (annule) return;
      const pris: Record<string, string> = {};
      for (const p of presents ?? []) {
        if (p.role === 'stagiaire') pris[p.acteur_id ?? ROLE_PRINCIPAL] = p.pseudo;
      }
      setInfosSession({ code: c, scenarioId: session.scenario_id, pris });
    })();
    return () => {
      annule = true;
    };
  }, [code]);

  const infos = infosSession && infosSession.code === code.trim().toUpperCase() ? infosSession : null;
  const scenarioRejoint = trouverScenario(infos?.scenarioId);
  const roles = scenarioRejoint ? rolesJouables(scenarioRejoint) : null;

  async function creerExercice(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const pseudo = pseudoAnimateur.trim();
    if (!pseudo) {
      setErreur('Indique ton nom pour créer l’exercice.');
      return;
    }
    const compte = connexion.utilisateur;
    if (!compte || !connexion.estAnimateur) {
      setErreur('Connecte-toi avec ton compte formateur pour créer un exercice.');
      return;
    }
    setEnCours(true);
    setErreur(null);

    try {
      // On réessaie si le code tiré existe déjà (très rare)
      let session: { id: string; code: string } | null = null;
      for (let essai = 0; essai < 5 && !session; essai++) {
        const { data, error } = await supabase
          .from('sim_sessions')
          .insert({ code: genererCode(), scenario_id: scenarioId || null, animateur_user_id: compte.id })
          .select('id, code')
          .single();
        if (!error) session = data;
        else if (error.code !== '23505') throw error;
      }
      if (!session) throw new Error('Aucun code libre trouvé');

      const { data: moi, error } = await supabase
        .from('sim_participants')
        .insert({ session_id: session.id, pseudo, role: 'animateur', fonction: null, user_id: compte.id })
        .select('id')
        .single();
      if (error) throw error;

      localStorage.setItem(cleStockage(session.code), moi.id);
      router.push(`/animateur/${session.code}`);
    } catch (err) {
      console.error(err);
      setErreur('L’exercice n’a pas pu être créé. Vérifie ta connexion et réessaie.');
      setEnCours(false);
    }
  }

  async function rejoindreExercice(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    const pseudo = pseudoStagiaire.trim();
    if (!c || !pseudo) {
      setErreur('Indique le code donné par l’animateur et ton nom.');
      return;
    }
    setEnCours(true);
    setErreur(null);

    try {
      const { data: session, error } = await supabase
        .from('sim_sessions')
        .select('id, code, scenario_id')
        .eq('code', c)
        .maybeSingle();
      if (error) throw error;
      if (!session) {
        setErreur(`Aucun exercice avec le code ${c}. Vérifie-le auprès de l’animateur.`);
        setEnCours(false);
        return;
      }

      // Avec un scénario : on enregistre le rôle tenu dans la chaîne de commandement
      const scenarioSession = trouverScenario(session.scenario_id);
      const role = scenarioSession
        ? (rolesJouables(scenarioSession).find((r) => r.valeur === roleChoisi) ?? rolesJouables(scenarioSession)[0])
        : null;

      if (role) {
        // Dernière vérification : le rôle n'a pas été pris entre-temps par quelqu'un d'autre
        let requete = supabase
          .from('sim_participants')
          .select('pseudo')
          .eq('session_id', session.id)
          .eq('role', 'stagiaire');
        requete = role.valeur === ROLE_PRINCIPAL ? requete.is('acteur_id', null) : requete.eq('acteur_id', role.valeur);
        const { data: dejaPris } = await requete;
        if (dejaPris && dejaPris.length > 0) {
          setErreur(`Le rôle « ${role.libelle} » est déjà tenu par ${dejaPris[0].pseudo}. Choisis-en un autre.`);
          setEnCours(false);
          return;
        }
      }

      const { data: moi, error: e2 } = await supabase
        .from('sim_participants')
        .insert({
          session_id: session.id,
          pseudo,
          role: 'stagiaire',
          fonction: role ? role.fonction : fonction,
          acteur_id: role && role.valeur !== ROLE_PRINCIPAL ? role.valeur : null,
          role_libelle: role ? role.roleLibelle : null,
        })
        .select('id')
        .single();
      if (e2) throw e2;

      localStorage.setItem(cleStockage(c), moi.id);
      router.push(`/stagiaire/${c}`);
    } catch (err) {
      console.error(err);
      setErreur('Impossible de rejoindre l’exercice. Vérifie ta connexion et réessaie.');
      setEnCours(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#eef1f4] px-4 py-10 text-[#1b2733]">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold">Simulateur de commandement</h1>
        <p className="mt-2 max-w-2xl text-[#5b6b7c]">
          FFSS 41 : entraînement des responsables, du chef d’équipe au directeur départemental des secours.
        </p>

        {erreur && (
          <p role="alert" className="mt-6 rounded-md border border-[#d9480f] bg-[#fff4ec] px-4 py-3">
            {erreur}
          </p>
        )}

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <form onSubmit={rejoindreExercice} className="space-y-4 rounded-lg bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Rejoindre un exercice</h2>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Code de l’exercice</span>
              <input
                className={`${champ} font-mono text-lg uppercase tracking-widest`}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                maxLength={10}
                autoComplete="off"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Ton nom ou indicatif</span>
              <input
                className={champ}
                value={pseudoStagiaire}
                onChange={(e) => setPseudoStagiaire(e.target.value)}
                maxLength={40}
              />
            </label>
            {roles ? (
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Rôle tenu pendant l’exercice</span>
                <select className={champ} value={roleChoisi} onChange={(e) => setRoleChoisi(e.target.value)}>
                  {roles.map((r) => {
                    const prisPar = infos?.pris[r.valeur];
                    return (
                      <option key={r.valeur} value={r.valeur} disabled={Boolean(prisPar)}>
                        {r.libelle}
                        {prisPar ? ` (déjà tenu par ${prisPar})` : ''}
                      </option>
                    );
                  })}
                </select>
                <span className="mt-1 block text-xs text-[#5b6b7c]">
                  Les rôles non tenus par un stagiaire sont joués par l’animateur.
                </span>
              </label>
            ) : (
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Fonction tenue pendant l’exercice</span>
                <select className={champ} value={fonction} onChange={(e) => setFonction(e.target.value)}>
                  {FONCTIONS.map((f) => (
                    <option key={f.valeur} value={f.valeur}>
                      {f.libelle}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button type="submit" disabled={enCours} className={`${bouton} bg-[#1d3a5f] focus:ring-[#1d3a5f]`}>
              Rejoindre
            </button>
          </form>

          {connexion.chargement ? (
            <div className="rounded-lg bg-white p-6 text-[#5b6b7c] shadow-sm">Vérification de la connexion…</div>
          ) : !connexion.utilisateur || !connexion.estAnimateur ? (
            <div className="space-y-4 rounded-lg bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold">Animer un exercice</h2>
              <p className="text-sm text-[#5b6b7c]">
                Réservé aux formateurs : connecte-toi avec ton compte du logiciel de gestion des formations.
              </p>
              {connexion.utilisateur && (
                <p className="rounded-md border border-[#d9480f] bg-[#fff4ec] px-3 py-2 text-sm">
                  Le compte {connexion.utilisateur.email} n’a pas le rôle de formateur.{' '}
                  <button type="button" onClick={() => seDeconnecter()} className="font-semibold underline">
                    Se déconnecter
                  </button>
                </p>
              )}
              <Link
                href="/connexion"
                className="block w-full rounded-md bg-[#d9480f] px-4 py-2.5 text-center font-semibold text-white"
              >
                Se connecter
              </Link>
            </div>
          ) : (
            <form onSubmit={creerExercice} className="space-y-4 rounded-lg bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold">Animer un exercice</h2>
              <p className="text-sm text-[#5b6b7c]">
                Connecté : {connexion.utilisateur.email} ·{' '}
                <button type="button" onClick={() => seDeconnecter()} className="underline">
                  Se déconnecter
                </button>
              </p>
              <p className="text-sm text-[#5b6b7c]">
                Tu obtiens un code à communiquer aux stagiaires, puis tu pilotes l’exercice depuis ton écran.
              </p>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Ton nom</span>
                <input
                  className={champ}
                  value={pseudoAnimateur}
                  onChange={(e) => setPseudoAnimateur(e.target.value)}
                  maxLength={40}
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Scénario</span>
                <select className={champ} value={scenarioId} onChange={(e) => setScenarioId(e.target.value)}>
                  <option value="">Exercice libre (sans scénario)</option>
                  {SCENARIOS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.titre}
                    </option>
                  ))}
                </select>
              </label>
              {scenarioChoisi && (
                <p className="rounded-md bg-[#eef1f4] px-3 py-2 text-sm text-[#5b6b7c]">
                  Pour : {libelleFonction(scenarioChoisi.fonction)}. Niveau :{' '}
                  {LIBELLES_DIFFICULTE[scenarioChoisi.difficulte]}. Durée : {scenarioChoisi.dureeMinutes} min.
                </p>
              )}
              <button type="submit" disabled={enCours} className={`${bouton} bg-[#d9480f] focus:ring-[#d9480f]`}>
                Créer l’exercice
              </button>
            </form>
          )}
        </div>

        <p className="mt-8 text-sm text-[#5b6b7c]">
          N’indique que des prénoms ou indicatifs : aucune donnée personnelle n’est nécessaire pour s’entraîner.
        </p>
      </div>
    </main>
  );
}
