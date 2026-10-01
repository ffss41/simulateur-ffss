'use client';

import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Chrono from '../../../components/Chrono';
import GrilleDebriefing from '../../../components/GrilleDebriefing';
import Journal from '../../../components/Journal';
import PanneauScenario from '../../../components/PanneauScenario';
import ProchaineAction from '../../../components/ProchaineAction';
import TableauSituation from '../../../components/TableauSituation';
import { trouverScenario } from '../../../lib/scenarios';
import { envoyerEvenement, useExercice, useMoiId } from '../../../lib/useExercice';
import { exporterJournal } from '../../../lib/export';
import { trouverDebut, trouverFin } from '../../../lib/deroule';
import { useConnexion } from '../../../lib/auth';
import { TYPES_ANIMATEUR, decrireParticipant, libelleRole } from '../../../lib/types';
import type { Evenement } from '../../../lib/types';

const champ =
  'w-full rounded-md border border-[#c9d2dc] bg-white px-3 py-2 text-[#1b2733] focus:outline-none focus:ring-2 focus:ring-[#d9480f]';

export default function PageAnimateur() {
  const params = useParams<{ code: string }>();
  const code = (params?.code ?? '').toUpperCase();

  const { session, participants, evenements, erreur, chargement } = useExercice(code);
  const moiLocal = useMoiId(code);
  const connexion = useConnexion();

  const [destinataire, setDestinataire] = useState('tous');
  const [role, setRole] = useState('');
  const [type, setType] = useState<string>(TYPES_ANIMATEUR[0].valeur);
  const [texte, setTexte] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);
  const [pilotage, setPilotage] = useState(false);
  const zoneMessage = useRef<HTMLTextAreaElement>(null);

  // L'animateur est retrouvé grâce à son compte (depuis n'importe quel ordinateur),
  // ou, pour les anciens exercices, grâce à la mémoire du navigateur
  const compteId = connexion.utilisateur?.id;
  const moi =
    participants.find((p) => p.role === 'animateur' && compteId && p.user_id === compteId) ??
    participants.find((p) => p.id === moiLocal);
  const moiId = moi?.id ?? null;
  const stagiaires = participants.filter((p) => p.role === 'stagiaire');
  const scenario = trouverScenario(session?.scenario_id);
  const acteurChoisi = scenario?.acteurs.find((a) => a.id === role);
  // Les évaluations du débriefing ne s'affichent pas dans le journal
  const messagesJournal = evenements.filter((ev) => ev.type !== 'evaluation');
  const debut = trouverDebut(evenements);
  const fin = trouverFin(evenements);

  // Démarrage et fin : deux messages spéciaux envoyés à tous, tracés dans le journal
  async function demarrer() {
    if (!session || !moi || debut) return;
    setPilotage(true);
    setErreurEnvoi(null);
    const probleme = await envoyerEvenement(session.id, moi.id, 'debut_exercice', {
      texte: 'Début de l’exercice. Bonne mission à tous.',
      destinataire_id: null,
      emetteur_nom: 'Direction de l’exercice',
    });
    if (probleme) setErreurEnvoi(probleme);
    setPilotage(false);
  }

  async function terminer() {
    if (!session || !moi || !debut || fin) return;
    if (
      !window.confirm(
        'Terminer l’exercice ? Le chronomètre s’arrêtera et les stagiaires ne pourront plus envoyer de messages.',
      )
    ) {
      return;
    }
    setPilotage(true);
    setErreurEnvoi(null);
    const probleme = await envoyerEvenement(session.id, moi.id, 'fin_exercice', {
      texte: 'Fin de l’exercice. Merci à tous, place au débriefing.',
      destinataire_id: null,
      emetteur_nom: 'Direction de l’exercice',
    });
    if (probleme) setErreurEnvoi(probleme);
    setPilotage(false);
  }

  // Prépare le formulaire pour répondre à un message de stagiaire, dans le bon rôle
  function repondre(ev: Evenement) {
    const acteur = scenario?.acteurs.find((a) => a.nom === ev.contenu.destinataire_nom);
    setRole(acteur?.id ?? '');
    setDestinataire(ev.auteur_id ?? 'tous');
    zoneMessage.current?.focus();
    zoneMessage.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!session || !moi || !texte.trim()) return;
    setEnvoi(true);
    setErreurEnvoi(null);
    const probleme = await envoyerEvenement(session.id, moi.id, type, {
      texte: texte.trim(),
      destinataire_id: destinataire === 'tous' ? null : destinataire,
      emetteur_nom: acteurChoisi?.nom,
    });
    if (probleme) setErreurEnvoi(probleme);
    else setTexte('');
    setEnvoi(false);
  }

  if (chargement || connexion.chargement) {
    return <main className="min-h-screen bg-[#eef1f4] p-8 text-[#5b6b7c]">Chargement de l’exercice…</main>;
  }

  if (!connexion.utilisateur || !connexion.estAnimateur) {
    return (
      <main className="min-h-screen bg-[#eef1f4] p-8 text-[#1b2733]">
        <p>Cet écran est réservé aux formateurs connectés.</p>
        <Link href="/connexion" className="mt-4 inline-block font-semibold underline">
          Se connecter
        </Link>
      </main>
    );
  }

  if (erreur && !session) {
    return (
      <main className="min-h-screen bg-[#eef1f4] p-8 text-[#1b2733]">
        <p>{erreur}</p>
        <Link href="/" className="mt-4 inline-block underline">
          Retour à l’accueil
        </Link>
      </main>
    );
  }

  if (!moi || moi.role !== 'animateur') {
    return (
      <main className="min-h-screen bg-[#eef1f4] p-8 text-[#1b2733]">
        <p>Cet exercice a été créé par un autre formateur : seul lui peut l’animer.</p>
        <Link href="/" className="mt-4 inline-block underline">
          Retour à l’accueil
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-fond text-encre">
      {/* ---------- Barre de commandement ---------- */}
      <header className="grid items-center gap-4 bg-nuit px-4 py-3 text-white sm:px-7 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-xs uppercase tracking-[0.12em] text-brume">FFSS 41 · Simulateur de commandement</span>
          <h1 className="text-xl font-bold">{scenario ? scenario.titre : 'Exercice libre'}</h1>
          <p className="text-sm text-[#c3d0dd]">
            {stagiaires.length === 0
              ? 'Aucun stagiaire connecté'
              : `${stagiaires.length} stagiaire${stagiaires.length > 1 ? 's' : ''} : ${stagiaires
                  .map((s) => `${s.pseudo} · ${libelleRole(s)}`)
                  .join(' — ')}`}
          </p>
        </div>
        <Chrono evenements={evenements} variante="sombre" />
        <div className="flex flex-wrap items-center gap-3 lg:justify-end">
          <div className="flex flex-col lg:items-end">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brume">Code stagiaires</span>
            <span className="font-mono text-2xl font-semibold tracking-[0.2em]">{code}</span>
          </div>
          {debut && !fin && (
            <button
              type="button"
              onClick={terminer}
              disabled={pilotage}
              className="h-11 rounded-lg border-2 border-[#ff8787] px-4 font-semibold text-[#ffc9c9] disabled:opacity-50"
            >
              Terminer
            </button>
          )}
        </div>
      </header>

      {/* ---------- Prochaine action : toujours visible ---------- */}
      {session && (
        <ProchaineAction
          scenario={scenario}
          sessionId={session.id}
          moiId={moi.id}
          stagiaires={stagiaires}
          evenements={evenements}
          onDemarrer={demarrer}
          demarrageEnCours={pilotage}
        />
      )}

      {(erreur || erreurEnvoi) && <p className="px-4 pt-4 text-intervention sm:px-7">{erreurEnvoi ?? erreur}</p>}

      {session?.scenario_id && !scenario && (
        <p className="mx-4 mt-4 rounded-lg border border-signal bg-signal-clair px-4 py-3 sm:mx-7">
          Le scénario « {session.scenario_id} » est introuvable dans cette version du logiciel. L’exercice continue en
          mode libre.
        </p>
      )}

      {/* ---------- Trois colonnes : situation, radio, scénario ---------- */}
      <div
        className={`grid gap-5 px-4 py-5 sm:px-7 ${
          scenario ? 'xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)]' : 'mx-auto max-w-3xl'
        }`}
      >
        {scenario && session && (
          <section className="min-w-0" aria-label="Situation">
            <TableauSituation
              scenario={scenario}
              sessionId={session.id}
              moiId={moi.id}
              evenements={evenements}
              vue="animateur"
              desactive={Boolean(fin)}
            />
          </section>
        )}

        <section className="min-w-0 space-y-4" aria-label="Radio">
          <Journal
            evenements={messagesJournal}
            participants={participants}
            moiId={moiId}
            messageVide="Le journal est vide. Envoie le premier message pour lancer l’exercice."
            onRepondre={repondre}
          />

          <form onSubmit={envoyer} className="space-y-3 rounded-lg bg-white p-4 shadow-sm">
            <h2 className="font-semibold">Message libre</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {scenario && (
                <label className="block">
                  <span className="mb-1 block text-sm font-medium">Parler en tant que</span>
                  <select className={champ} value={role} onChange={(e) => setRole(e.target.value)}>
                    <option value="">Animateur (moi)</option>
                    {scenario.acteurs.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.nom}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Destinataire</span>
                <select className={champ} value={destinataire} onChange={(e) => setDestinataire(e.target.value)}>
                  <option value="tous">Tous les stagiaires</option>
                  {stagiaires.map((s) => (
                    <option key={s.id} value={s.id}>
                      {decrireParticipant(s)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Type</span>
                <select className={champ} value={type} onChange={(e) => setType(e.target.value)}>
                  {TYPES_ANIMATEUR.map((t) => (
                    <option key={t.valeur} value={t.valeur}>
                      {t.libelle}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Message</span>
              <textarea
                ref={zoneMessage}
                className={`${champ} min-h-24`}
                value={texte}
                onChange={(e) => setTexte(e.target.value)}
                placeholder="Ex. : Du PC manifestation, personne au sol près de la buvette nord, consciente, saigne du front."
              />
            </label>
            {erreurEnvoi && <p className="text-sm text-[#d9480f]">{erreurEnvoi}</p>}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                disabled={envoi || !texte.trim()}
                className="rounded-md bg-[#d9480f] px-5 py-2.5 font-semibold text-white disabled:opacity-50"
              >
                Envoyer
              </button>
              <button
                type="button"
                onClick={() => exporterJournal(code, evenements, participants)}
                disabled={messagesJournal.length === 0}
                className="rounded-md border border-[#1d3a5f] bg-white px-4 py-2 font-semibold text-[#1d3a5f] disabled:opacity-50"
              >
                Télécharger le journal
              </button>
            </div>
          </form>
        </section>

        {scenario && session && (
          <section className="min-w-0 space-y-4" aria-label="Scénario">
            <PanneauScenario
              scenario={scenario}
              sessionId={session.id}
              moiId={moi.id}
              stagiaires={stagiaires}
              evenements={evenements}
            />
            <GrilleDebriefing
              code={code}
              scenario={scenario}
              sessionId={session.id}
              moiId={moi.id}
              evenements={evenements}
              participants={participants}
            />
          </section>
        )}
      </div>
    </main>
  );
}
