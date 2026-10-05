'use client';

import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Chrono from '../../../components/Chrono';
import Journal from '../../../components/Journal';
import OrdreMissionStagiaire from '../../../components/OrdreMissionStagiaire';
import TableauSituation from '../../../components/TableauSituation';
import { trouverScenario } from '../../../lib/scenarios';
import { trouverFin } from '../../../lib/deroule';
import { lireSituation, moyensEngageables, infosStatut, STATUTS_SUR_INTERVENTION } from '../../../lib/situation';
import { titulaireActeur, titulairesPrincipal } from '../../../lib/roles';
import { envoyerEvenement, useExercice, useMoiId } from '../../../lib/useExercice';
import { TYPES_STAGIAIRE, libelleRole } from '../../../lib/types';
import type { StatutMoyen } from '../../../lib/types';

const champ =
  'h-11 w-full rounded-lg border border-[#c3ccd6] bg-white px-3 text-[15px] text-encre focus:ring-2 focus:ring-marine focus:outline-none';

/** Libellés courts des types de message, pour tenir sur un écran de téléphone */
const TYPES_COURTS: Record<string, string> = {
  message_radio: 'Radio',
  decision: 'Décision',
  demande_renfort: 'Renfort',
  bilan: 'Bilan',
  compte_rendu: 'CR',
};

/** Couleurs des pastilles de statut (texte blanc lisible) */
const FOND_PASTILLE: Record<StatutMoyen, string> = {
  disponible: '#2b8a3e',
  en_route: '#c2410c',
  sur_place: '#c92a2a',
  evacuation: '#6741d9',
  indisponible: '#5b6b7c',
};

type Onglet = 'radio' | 'carte' | 'situation' | 'mission';

export default function PageStagiaire() {
  const params = useParams<{ code: string }>();
  const code = (params?.code ?? '').toUpperCase();

  const { session, participants, evenements, erreur, chargement } = useExercice(code);
  const moiId = useMoiId(code);

  const [type, setType] = useState<string>(TYPES_STAGIAIRE[0].valeur);
  const [aQui, setAQui] = useState('');
  const [texte, setTexte] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);
  // Onglet affiché sur téléphone (sur grand écran, tout est visible en même temps)
  const [onglet, setOnglet] = useState<Onglet>('radio');
  // Dernier message vu dans la radio : sert à compter les messages non lus sur les autres onglets
  const [vuJusqua, setVuJusqua] = useState(0);

  const moi = participants.find((p) => p.id === moiId);
  const animateur = participants.find((p) => p.role === 'animateur');
  const scenario = trouverScenario(session?.scenario_id);
  const termine = Boolean(trouverFin(evenements));

  // Le stagiaire voit : les messages pour tous, ceux qui lui sont adressés, et les siens
  const visibles = evenements.filter(
    (ev) => ev.contenu.destinataire_id === null || ev.contenu.destinataire_id === moiId || ev.auteur_id === moiId,
  );

  // À qui le stagiaire peut s'adresser : les autres stagiaires de la chaîne et les rôles du scénario.
  // Un rôle tenu par un stagiaire lui est remis directement ; sinon, c'est l'animateur qui le joue.
  const interlocuteurs: { valeur: string; libelle: string; nom: string; destinataireId: string | null }[] = scenario
    ? [
        ...titulairesPrincipal(participants)
          .filter((p) => p.id !== moiId)
          .map((p) => ({
            valeur: `p:${p.id}`,
            libelle: `${libelleRole(p)} (${p.pseudo})`,
            nom: libelleRole(p),
            destinataireId: p.id,
          })),
        ...scenario.acteurs
          .filter((a) => a.id !== moi?.acteur_id)
          .map((a) => {
            const titulaire = titulaireActeur(a.id, participants);
            return {
              valeur: a.id,
              libelle: titulaire ? `${a.nom} (${titulaire.pseudo})` : a.nom,
              nom: a.nom,
              destinataireId: titulaire?.id ?? animateur?.id ?? null,
            };
          }),
      ]
    : [];
  const interlocuteurChoisi = interlocuteurs.find((i) => i.valeur === aQui);
  const destinataireValide = !scenario || aQui !== '';

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!session || !moi || !texte.trim() || !destinataireValide || termine) return;
    setEnvoi(true);
    setErreurEnvoi(null);
    const probleme = await envoyerEvenement(session.id, moi.id, type, {
      texte: texte.trim(),
      destinataire_id: interlocuteurChoisi ? interlocuteurChoisi.destinataireId : (animateur?.id ?? null),
      destinataire_nom: aQui === 'animateur' ? 'Animateur (hors exercice)' : interlocuteurChoisi?.nom,
    });
    if (probleme) setErreurEnvoi(probleme);
    else setTexte('');
    setEnvoi(false);
  }

  if (chargement) {
    return <main className="min-h-screen bg-fond p-8 text-doux">Connexion à l’exercice…</main>;
  }

  if (erreur && !session) {
    return (
      <main className="min-h-screen bg-fond p-8 text-encre">
        <p>{erreur}</p>
        <Link href="/" className="mt-4 inline-block font-semibold underline">
          Retour à l’accueil
        </Link>
      </main>
    );
  }

  if (!moi) {
    return (
      <main className="min-h-screen bg-fond p-8 text-encre">
        <p>Tu n’as pas encore rejoint cet exercice depuis ce navigateur.</p>
        <Link href="/" className="mt-4 inline-block font-semibold underline">
          Rejoindre avec le code {code}
        </Link>
      </main>
    );
  }

  // État des moyens, pour le bandeau de situation sous l'en-tête
  const situation = scenario ? lireSituation(scenario, evenements) : null;
  const moyens = scenario ? moyensEngageables(scenario) : [];
  const numero = (id: string) => (situation ? situation.interventions.findIndex((i) => i.id === id) + 1 : 0);

  // Messages reçus non lus quand on est sur un autre onglet (téléphone)
  const recus = visibles.filter(
    (ev) => ev.auteur_id !== moiId && !['carte', 'mouvement', 'intervention', 'evaluation'].includes(ev.type),
  );
  const dernierId = visibles.length > 0 ? visibles[visibles.length - 1].id : 0;
  const nonLus = onglet === 'radio' ? 0 : recus.filter((ev) => ev.id > vuJusqua).length;

  function changerOnglet(nouvel: Onglet) {
    // En quittant la radio, on retient le dernier message vu
    if (onglet === 'radio') setVuJusqua(dernierId);
    setOnglet(nouvel);
  }

  /** Classes d'une section : visible sur téléphone seulement si son onglet est actif */
  const sur = (o: Onglet) => (onglet === o ? 'block' : 'hidden');

  const radio = (
    <Journal
      evenements={visibles}
      participants={participants}
      moiId={moiId}
      variante="bulles"
      titre="Radio"
      hauteur="h-[46vh] lg:h-[58vh]"
      messageVide="En attente du début de l’exercice. Les messages s’afficheront ici."
    >
      {termine ? (
        <p className="p-4 text-center font-semibold">L’exercice est terminé. Merci ! Place au débriefing.</p>
      ) : (
        <form onSubmit={envoyer} className="flex flex-col gap-2.5 p-3">
          {scenario && (
            <label className="flex items-center gap-2 text-sm font-semibold text-doux">
              À
              <select className={champ} value={aQui} onChange={(e) => setAQui(e.target.value)}>
                <option value="">— Choisir le destinataire —</option>
                {interlocuteurs.map((i) => (
                  <option key={i.valeur} value={i.valeur}>
                    {i.libelle}
                  </option>
                ))}
                <option value="animateur">Animateur (question hors exercice)</option>
              </select>
            </label>
          )}
          <div className="flex gap-1.5 overflow-x-auto" role="group" aria-label="Type de message">
            {TYPES_STAGIAIRE.map((t) => (
              <button
                key={t.valeur}
                type="button"
                onClick={() => setType(t.valeur)}
                aria-pressed={type === t.valeur}
                title={t.libelle}
                className={`h-9 shrink-0 rounded-full px-3 text-sm font-semibold ${
                  type === t.valeur ? 'bg-marine text-white' : 'border border-[#c3ccd6] bg-white text-encre'
                }`}
              >
                {TYPES_COURTS[t.valeur] ?? t.libelle}
              </button>
            ))}
          </div>
          <div className="flex items-end gap-2">
            <label htmlFor="message-stagiaire" className="sr-only">
              Message
            </label>
            <textarea
              id="message-stagiaire"
              rows={2}
              className="min-h-11 flex-1 resize-y rounded-lg border border-[#c3ccd6] bg-white px-3 py-2 text-[15px] text-encre focus:ring-2 focus:ring-marine focus:outline-none"
              value={texte}
              onChange={(e) => setTexte(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault();
                  e.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Ex. : Équipe 2, engagez-vous avec le DAE…"
            />
            <button
              type="submit"
              disabled={envoi || !texte.trim() || !destinataireValide}
              className="h-11 rounded-lg bg-marine px-4 font-bold text-white disabled:opacity-50"
            >
              Envoyer
            </button>
          </div>
          {!destinataireValide && texte.trim() && (
            <p className="text-sm text-doux">Choisis à qui tu t’adresses avant d’envoyer.</p>
          )}
          {erreurEnvoi && <p className="text-sm text-intervention">{erreurEnvoi}</p>}
        </form>
      )}
    </Journal>
  );

  const ONGLETS: { valeur: Onglet; libelle: string; icone: ReactNode }[] = [
    {
      valeur: 'radio',
      libelle: 'Radio',
      icone: (
        <>
          <path d="M4 12a8 8 0 0 1 8-8" />
          <path d="M7 12a5 5 0 0 1 5-5" />
          <circle cx="12" cy="12" r="2" />
          <path d="M12 14v6" />
        </>
      ),
    },
    {
      valeur: 'carte',
      libelle: 'Carte',
      icone: (
        <>
          <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z" />
          <path d="M9 4v14" />
          <path d="M15 6v14" />
        </>
      ),
    },
    {
      valeur: 'situation',
      libelle: 'Situation',
      icone: (
        <>
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M8 9h8" />
          <path d="M8 13h8" />
          <path d="M8 17h5" />
        </>
      ),
    },
    {
      valeur: 'mission',
      libelle: 'Mission',
      icone: (
        <>
          <path d="M6 3h9l3 3v15H6z" />
          <path d="M9 10h6" />
          <path d="M9 14h6" />
        </>
      ),
    },
  ];

  return (
    <main className="min-h-screen bg-fond pb-24 text-encre lg:pb-8">
      {/* ---------- En-tête ---------- */}
      <header className="flex items-center justify-between gap-3 bg-nuit px-4 py-3 text-white sm:px-7">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[11px] uppercase tracking-[0.12em] text-brume">Exercice {code}</span>
          <h1 className="text-lg leading-tight font-bold sm:text-xl">{libelleRole(moi)}</h1>
          <span className="truncate text-sm text-[#c3d0dd]">
            {moi.pseudo}
            {scenario ? ` · ${scenario.ordreMission.evenement}` : ''}
          </span>
        </div>
        <Chrono evenements={evenements} variante="sombre" />
      </header>

      {/* ---------- Bandeau de situation : l'état des moyens d'un coup d'œil ---------- */}
      {situation && moyens.length > 0 && (
        <div className="flex gap-2 overflow-x-auto border-b border-trait bg-white px-4 py-2.5 sm:px-7">
          {moyens.map((m) => {
            const etat = situation.moyens.get(m.id);
            if (!etat) return null;
            const n =
              etat.interventionId && STATUTS_SUR_INTERVENTION.includes(etat.statut) ? numero(etat.interventionId) : 0;
            return (
              <span
                key={m.id}
                className="shrink-0 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap text-white"
                style={{ backgroundColor: FOND_PASTILLE[etat.statut] }}
              >
                {m.indicatif} · {infosStatut(etat.statut).libelle.toLowerCase()}
                {n > 0 ? ` n°${n}` : ''}
              </span>
            );
          })}
        </div>
      )}

      {erreur && <p className="px-4 pt-3 text-intervention sm:px-7">{erreur}</p>}

      {/* ---------- Contenu : onglets sur téléphone, deux colonnes sur grand écran ---------- */}
      {scenario && session ? (
        <div className="mx-auto grid max-w-7xl gap-5 px-3 py-4 sm:px-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className={`${sur('radio')} min-w-0 lg:block`}>{radio}</div>

          <div className="min-w-0 space-y-5">
            {/* Téléphone : carte seule, ou listes seules, selon l'onglet */}
            <div className={`${sur('carte')} lg:hidden`}>
              <TableauSituation
                scenario={scenario}
                sessionId={session.id}
                moiId={moi.id}
                evenements={evenements}
                vue="stagiaire"
                desactive={termine}
                parties="carte"
              />
            </div>
            <div className={`${sur('situation')} lg:hidden`}>
              <TableauSituation
                scenario={scenario}
                sessionId={session.id}
                moiId={moi.id}
                evenements={evenements}
                vue="stagiaire"
                desactive={termine}
                parties="listes"
              />
            </div>
            {/* Grand écran : tout le tableau de situation */}
            <div className="hidden lg:block">
              <TableauSituation
                scenario={scenario}
                sessionId={session.id}
                moiId={moi.id}
                evenements={evenements}
                vue="stagiaire"
                desactive={termine}
              />
            </div>
            <div className={`${sur('mission')} lg:block`}>
              <OrdreMissionStagiaire scenario={scenario} />
            </div>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-2xl px-3 py-4 sm:px-7">{radio}</div>
      )}

      {/* ---------- Navigation basse (téléphone, avec scénario) ---------- */}
      {scenario && (
        <nav
          className="fixed inset-x-0 bottom-0 grid grid-cols-4 border-t border-trait bg-white px-1.5 pt-1.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
          aria-label="Sections"
        >
          {ONGLETS.map((o) => (
            <button
              key={o.valeur}
              type="button"
              onClick={() => changerOnglet(o.valeur)}
              aria-current={onglet === o.valeur ? 'page' : undefined}
              className={`relative flex flex-col items-center gap-0.5 py-1.5 text-xs ${
                onglet === o.valeur ? 'font-bold text-marine' : 'font-semibold text-doux'
              }`}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {o.icone}
              </svg>
              {o.libelle}
              {o.valeur === 'radio' && nonLus > 0 && (
                <span className="absolute top-0.5 right-[calc(50%-22px)] min-w-5 rounded-full bg-signal px-1 text-[11px] leading-5 font-bold text-white">
                  {nonLus}
                  <span className="sr-only">
                    {' '}
                    message{nonLus > 1 ? 's' : ''} non lu{nonLus > 1 ? 's' : ''}
                  </span>
                </span>
              )}
            </button>
          ))}
        </nav>
      )}
    </main>
  );
}
