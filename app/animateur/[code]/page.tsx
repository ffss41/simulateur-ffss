'use client';

import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Chrono from '../../../components/Chrono';
import GrilleDebriefing from '../../../components/GrilleDebriefing';
import Journal from '../../../components/Journal';
import PanneauScenario from '../../../components/PanneauScenario';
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
    <main className="min-h-screen bg-[#eef1f4] px-4 py-6 text-[#1b2733]">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-[#5b6b7c]">Animation : {moi.pseudo}</p>
            <h1 className="text-2xl font-bold">{scenario ? scenario.titre : 'Exercice libre'}</h1>
          </div>
          <div className="flex flex-wrap items-stretch gap-3">
            <Chrono evenements={evenements} />
            <div className="rounded-lg bg-[#1d3a5f] px-5 py-2 text-white">
              <p className="text-xs font-semibold uppercase tracking-wide opacity-80">Code stagiaires</p>
              <p className="font-mono text-3xl font-bold tracking-[0.3em]">{code}</p>
            </div>
          </div>
        </header>

        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg bg-white p-3 shadow-sm">
          {!debut && (
            <>
              <button
                type="button"
                onClick={demarrer}
                disabled={pilotage}
                className="rounded-md bg-[#2f9e44] px-5 py-2.5 font-semibold text-white disabled:opacity-50"
              >
                ▶ Démarrer l’exercice
              </button>
              <p className="text-sm text-[#5b6b7c]">
                Attends que tous les stagiaires soient connectés et aient lu leur ordre de mission.
              </p>
            </>
          )}
          {debut && !fin && (
            <>
              <button
                type="button"
                onClick={terminer}
                disabled={pilotage}
                className="rounded-md border-2 border-[#c92a2a] px-5 py-2 font-semibold text-[#c92a2a] disabled:opacity-50"
              >
                ■ Terminer l’exercice
              </button>
              <p className="text-sm text-[#5b6b7c]">Démarré à {new Date(debut.cree_le).toLocaleTimeString('fr-FR')}.</p>
            </>
          )}
          {fin && (
            <p className="text-sm text-[#5b6b7c]">
              Exercice terminé à {new Date(fin.cree_le).toLocaleTimeString('fr-FR')}. Tu peux télécharger le journal
              pour le débriefing.
            </p>
          )}
        </div>

        {erreur && <p className="mt-4 text-[#d9480f]">{erreur}</p>}

        {session?.scenario_id && !scenario && (
          <p className="mt-4 rounded-md border border-[#d9480f] bg-[#fff4ec] px-4 py-3">
            Le scénario « {session.scenario_id} » est introuvable dans cette version du logiciel. L’exercice continue en
            mode libre.
          </p>
        )}

        <div className={`mt-6 grid gap-6 ${scenario ? 'xl:grid-cols-2' : ''}`}>
          <div className="space-y-4">
            <section className="rounded-lg bg-white p-4 shadow-sm">
              <h2 className="font-semibold">Stagiaires connectés ({stagiaires.length})</h2>
              {stagiaires.length === 0 ? (
                <p className="mt-2 text-sm text-[#5b6b7c]">
                  Personne pour l’instant. Communique le code {code} aux stagiaires.
                </p>
              ) : (
                <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                  {stagiaires.map((s) => (
                    <li key={s.id}>
                      <p className="font-medium">{s.pseudo}</p>
                      <p className="text-sm text-[#5b6b7c]">{libelleRole(s)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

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
          </div>

          {scenario && session && (
            <div className="space-y-4">
              <TableauSituation
                scenario={scenario}
                sessionId={session.id}
                moiId={moi.id}
                evenements={evenements}
                vue="animateur"
                desactive={Boolean(fin)}
              />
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
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
