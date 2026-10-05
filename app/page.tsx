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
import { calculerDimensionnement } from '../lib/dimensionnement';

// Pas de 0/O ni de 1/I pour éviter les confusions à l'oral
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function genererCode(): string {
  const tirage = new Uint32Array(6);
  crypto.getRandomValues(tirage);
  return Array.from(tirage, (n) => ALPHABET[n % ALPHABET.length]).join('');
}

const champ =
  'h-12 w-full rounded-lg border border-[#c3ccd6] bg-white px-3.5 text-base font-normal text-encre focus:ring-2 focus:ring-marine focus:outline-none';
const bouton =
  'h-12 w-full rounded-lg px-4 text-base font-bold text-white disabled:opacity-50 focus:ring-2 focus:ring-offset-2 focus:outline-none';

export default function Accueil() {
  const router = useRouter();
  const connexion = useConnexion();

  const [pseudoAnimateur, setPseudoAnimateur] = useState('');
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0]?.id ?? '');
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
  // Si le rôle choisi est déjà pris, on propose automatiquement le premier rôle libre
  const roleEffectif =
    roles && infos?.pris[roleChoisi] ? (roles.find((r) => !infos.pris[r.valeur])?.valeur ?? roleChoisi) : roleChoisi;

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
        ? (rolesJouables(scenarioSession).find((r) => r.valeur === roleEffectif) ?? rolesJouables(scenarioSession)[0])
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

  const etiquette = 'rounded-full bg-voile px-2.5 py-0.5 text-xs font-semibold text-encre';
  const surtitre = 'text-xs font-bold tracking-[0.1em] uppercase';

  return (
    <main className="flex min-h-screen flex-col bg-fond text-encre">
      {/* ---------- Bandeau d'accueil ---------- */}
      <header className="bg-nuit px-4 pt-10 pb-20 text-white sm:px-8">
        <div className="mx-auto flex max-w-5xl flex-col gap-2.5">
          <span className="text-[13px] tracking-[0.14em] text-brume uppercase">
            FFSS 41 · Formation des responsables
          </span>
          <h1 className="text-3xl leading-tight font-bold sm:text-[44px]">Simulateur de commandement</h1>
          <p className="max-w-2xl text-base text-[#c3d0dd] sm:text-lg">
            Du chef d’équipe au directeur départemental des secours : des mises en situation en temps réel, avec
            débriefing.
          </p>
        </div>
      </header>

      <div className="flex-1 px-4 pb-12 sm:px-8">
        <div className="mx-auto -mt-11 max-w-5xl">
          {erreur && (
            <p role="alert" className="mb-4 rounded-xl border border-signal bg-signal-clair px-4 py-3">
              {erreur}
            </p>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            {/* ---------- Stagiaire ---------- */}
            <form
              onSubmit={rejoindreExercice}
              className="flex flex-col gap-4 rounded-2xl border border-trait bg-white p-6 sm:p-7"
            >
              <div className="flex flex-col gap-1">
                <span className={`${surtitre} text-marine`}>Je suis stagiaire</span>
                <h2 className="text-2xl font-bold">Rejoindre un exercice</h2>
              </div>

              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Code donné par l’animateur
                <input
                  className="h-16 w-full rounded-xl border-2 border-marine bg-white px-4 font-mono text-3xl font-semibold tracking-[0.35em] text-encre uppercase focus:ring-2 focus:ring-marine focus:outline-none"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  maxLength={10}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                />
              </label>

              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Ton prénom ou indicatif
                <input
                  className={champ}
                  value={pseudoStagiaire}
                  onChange={(e) => setPseudoStagiaire(e.target.value)}
                  maxLength={40}
                />
              </label>

              {roles ? (
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-2 text-sm font-semibold">Rôle tenu</legend>
                  {roles.map((r) => {
                    const prisPar = infos?.pris[r.valeur];
                    const choisi = roleEffectif === r.valeur && !prisPar;
                    return (
                      <label
                        key={r.valeur}
                        className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 ${
                          prisPar
                            ? 'border border-trait bg-fond text-[#6b7a89]'
                            : choisi
                              ? 'border-2 border-marine font-semibold'
                              : 'border border-trait'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <input
                            type="radio"
                            name="role"
                            value={r.valeur}
                            checked={choisi}
                            disabled={Boolean(prisPar)}
                            onChange={() => setRoleChoisi(r.valeur)}
                            className="h-4 w-4 accent-marine"
                          />
                          {r.libelle}
                        </span>
                        {prisPar && <span className="text-[13px]">tenu par {prisPar}</span>}
                      </label>
                    );
                  })}
                  <span className="text-xs text-doux">
                    Les rôles non tenus par un stagiaire sont joués par l’animateur.
                  </span>
                </fieldset>
              ) : (
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  Fonction tenue pendant l’exercice
                  <select className={champ} value={fonction} onChange={(e) => setFonction(e.target.value)}>
                    {FONCTIONS.map((f) => (
                      <option key={f.valeur} value={f.valeur}>
                        {f.libelle}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <button type="submit" disabled={enCours} className={`${bouton} mt-auto bg-marine focus:ring-marine`}>
                Rejoindre l’exercice
              </button>
            </form>

            {/* ---------- Formateur ---------- */}
            {connexion.chargement ? (
              <div className="rounded-2xl border border-trait bg-white p-7 text-doux">
                Vérification de la connexion…
              </div>
            ) : !connexion.utilisateur || !connexion.estAnimateur ? (
              <div className="flex flex-col gap-4 rounded-2xl border border-trait bg-white p-6 sm:p-7">
                <div className="flex flex-col gap-1">
                  <span className={`${surtitre} text-signal`}>Je suis formateur</span>
                  <h2 className="text-2xl font-bold">Animer un exercice</h2>
                </div>
                <p className="text-doux">
                  Réservé aux formateurs : connecte-toi avec ton compte du logiciel de gestion des formations.
                </p>
                {connexion.utilisateur && (
                  <p className="rounded-xl border border-signal bg-signal-clair px-3.5 py-2.5 text-sm">
                    Le compte {connexion.utilisateur.email} n’a pas le rôle de formateur.{' '}
                    <button type="button" onClick={() => seDeconnecter()} className="font-semibold underline">
                      Se déconnecter
                    </button>
                  </p>
                )}
                <Link
                  href="/connexion"
                  className={`${bouton} mt-auto flex items-center justify-center bg-signal focus:ring-signal`}
                >
                  Se connecter
                </Link>
              </div>
            ) : (
              <form
                onSubmit={creerExercice}
                className="flex flex-col gap-4 rounded-2xl border border-trait bg-white p-6 sm:p-7"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <span className={`${surtitre} text-signal`}>Je suis formateur</span>
                    <h2 className="text-2xl font-bold">Animer un exercice</h2>
                  </div>
                  <button type="button" onClick={() => seDeconnecter()} className="text-[13px] font-semibold underline">
                    Se déconnecter
                  </button>
                </div>
                <p className="text-sm text-doux">Connecté : {connexion.utilisateur.email}</p>

                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  Ton nom
                  <input
                    className={champ}
                    value={pseudoAnimateur}
                    onChange={(e) => setPseudoAnimateur(e.target.value)}
                    maxLength={40}
                  />
                </label>

                <fieldset className="flex flex-col gap-2.5">
                  <legend className="mb-2 text-sm font-semibold">Choisir un scénario</legend>
                  {SCENARIOS.map((sc) => {
                    const choisi = scenarioId === sc.id;
                    const r = calculerDimensionnement(sc.ordreMission.dimensionnement);
                    return (
                      <label
                        key={sc.id}
                        className={`flex gap-3 rounded-xl p-3.5 ${
                          choisi ? 'border-2 border-signal bg-[#fff8f3]' : 'border border-trait'
                        }`}
                      >
                        <input
                          type="radio"
                          name="scenario"
                          value={sc.id}
                          checked={choisi}
                          onChange={() => setScenarioId(sc.id)}
                          className="mt-1 h-4 w-4 accent-signal"
                        />
                        <span className="flex flex-col gap-1.5">
                          <span className="font-bold">{sc.titre}</span>
                          <span className="flex flex-wrap gap-1.5">
                            <span className={etiquette}>{libelleFonction(sc.fonction)}</span>
                            <span className={etiquette}>{LIBELLES_DIFFICULTE[sc.difficulte]}</span>
                            <span className={etiquette}>{sc.dureeMinutes} min</span>
                            <span className={etiquette}>{r.effectifIntervenants} intervenants</span>
                          </span>
                        </span>
                      </label>
                    );
                  })}
                  <label
                    className={`flex gap-3 rounded-xl p-3.5 ${
                      scenarioId === '' ? 'border-2 border-signal bg-[#fff8f3]' : 'border border-trait'
                    }`}
                  >
                    <input
                      type="radio"
                      name="scenario"
                      value=""
                      checked={scenarioId === ''}
                      onChange={() => setScenarioId('')}
                      className="mt-1 h-4 w-4 accent-signal"
                    />
                    <span className="flex flex-col gap-1">
                      <span className="font-semibold">Exercice libre</span>
                      <span className="text-[13px] text-doux">Sans scénario : tu improvises tous les messages.</span>
                    </span>
                  </label>
                </fieldset>

                <button type="submit" disabled={enCours} className={`${bouton} mt-auto bg-signal focus:ring-signal`}>
                  Créer l’exercice
                </button>
              </form>
            )}
          </div>

          <p className="mt-8 text-sm text-doux">
            N’indique que des prénoms ou indicatifs : aucune donnée personnelle n’est nécessaire pour s’entraîner.
          </p>
        </div>
      </div>
    </main>
  );
}
