'use client';

import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { enregistrerMouvement, infosStatut, moyensEngageables, STATUTS_MOYEN } from '../lib/situation';
import type { EtatIntervention, Situation } from '../lib/situation';
import type { CouleurReperage, Moyen, PlanScenario, Position, Scenario, StyleZone } from '../lib/scenario';
import type { StatutMoyen } from '../lib/types';

type Props = {
  scenario: Scenario;
  plan: PlanScenario;
  situation: Situation;
  sessionId: string;
  moiId: string;
  vue: 'animateur' | 'stagiaire';
  desactive: boolean;
};

/* ---------- Apparence ---------- */

const STYLES_ZONE: Record<StyleZone, { fond: string; trait: string; pointille?: string }> = {
  herbe: { fond: '#d8ecc9', trait: '#b5d49f' },
  terrain: { fond: '#b7dca0', trait: '#ffffff' },
  batiment: { fond: '#cfd6de', trait: '#8a99a8' },
  route: { fond: '#b8bec6', trait: '#9aa2ab' },
  parking: { fond: '#e3e6ea', trait: '#9aa2ab', pointille: '6 4' },
  attraction: { fond: '#f6e3c7', trait: '#d9a45b' },
  scene: { fond: '#e5d9f2', trait: '#9b87c9' },
  danger: { fond: '#fbd9d0', trait: '#d9480f', pointille: '8 5' },
  eau: { fond: '#cfe5f5', trait: '#8fbfe0' },
};

const COULEUR_GRAVITE: Record<CouleurReperage, string> = {
  vert: '#2f9e44',
  jaune: '#e0b43a',
  rouge: '#c92a2a',
  noir: '#1b1b1b',
};

const LIBELLE_GRAVITE: Record<CouleurReperage, string> = {
  vert: 'vert',
  jaune: 'jaune',
  rouge: 'rouge',
  noir: 'noir',
};

/** Décalages autour d'une intervention, pour ne pas superposer plusieurs moyens */
const DECALAGES: Position[] = [
  { x: -30, y: -26 },
  { x: 30, y: -26 },
  { x: 0, y: -40 },
  { x: -34, y: 22 },
  { x: 34, y: 22 },
];

/** Nom court affiché sur la carte : « É1 », « B2 », « VPSP »… */
function sigle(m: Moyen): string {
  if (m.type === 'vpsp') return 'VPSP';
  const numero = m.indicatif.match(/\d+/)?.[0] ?? '';
  const lettre = m.type === 'equipe' ? 'É' : m.type === 'binome' ? 'B' : m.indicatif.charAt(0).toUpperCase();
  return `${lettre}${numero}`;
}

function milieu(a: Position, b: Position): Position {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function heure(iso: string | null): string {
  return iso ? new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
}

/** Rend un élément SVG cliquable au clavier (Entrée ou Espace) */
function activerAuClavier(action: () => void) {
  return (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      action();
    }
  };
}

export default function CarteSituation({ scenario, plan, situation, sessionId, moiId, vue, desactive }: Props) {
  const [selection, setSelection] = useState<{ type: 'moyen' | 'intervention'; id: string } | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const moyens = moyensEngageables(scenario);
  const poste = scenario.moyens.find((m) => m.type === 'poste');
  const centre: Position = { x: plan.largeur / 2, y: plan.hauteur / 2 };
  const ouvertes = situation.interventions.filter((i) => !i.cloturee);
  // Numéro de chaque intervention, dans l'ordre d'ouverture
  const numero = (id: string) => situation.interventions.findIndex((i) => i.id === id) + 1;

  const positionBase = (m: Moyen) => plan.positionsMoyens[m.id] ?? centre;
  const positionVictime = (i: EtatIntervention) => plan.positionsVictimes[i.id] ?? centre;

  /** Où dessiner un moyen, selon son statut */
  function positionMoyen(m: Moyen): { position: Position; trajet?: [Position, Position] } {
    const etat = situation.moyens.get(m.id);
    const intervention = ouvertes.find((i) => i.id === etat?.interventionId);
    if (!etat || !intervention) {
      if (etat?.statut === 'evacuation') {
        const rang = moyens.filter((x) => situation.moyens.get(x.id)?.statut === 'evacuation').indexOf(m);
        const d = DECALAGES[Math.max(0, rang) % DECALAGES.length];
        return { position: { x: plan.pointEvacuation.x + d.x, y: plan.pointEvacuation.y + 16 } };
      }
      return { position: positionBase(m) };
    }
    const lieu = positionVictime(intervention);
    if (etat.statut === 'en_route') {
      return { position: milieu(positionBase(m), lieu), trajet: [positionBase(m), lieu] };
    }
    if (etat.statut === 'sur_place') {
      const rang = intervention.moyensIds.indexOf(m.id);
      const d = DECALAGES[Math.max(0, rang) % DECALAGES.length];
      return { position: { x: lieu.x + d.x, y: lieu.y + d.y } };
    }
    if (etat.statut === 'evacuation') {
      return { position: milieu(lieu, plan.pointEvacuation), trajet: [lieu, plan.pointEvacuation] };
    }
    return { position: positionBase(m) };
  }

  const moyenChoisi = selection?.type === 'moyen' ? moyens.find((m) => m.id === selection.id) : undefined;
  const interventionChoisie =
    selection?.type === 'intervention' ? ouvertes.find((i) => i.id === selection.id) : undefined;

  async function changerStatut(m: Moyen, statut: StatutMoyen, intervention: EtatIntervention | null) {
    setEnCours(true);
    setErreur(null);
    const probleme = await enregistrerMouvement(sessionId, moiId, m, statut, intervention);
    if (probleme) setErreur(probleme);
    else setSelection(null);
    setEnCours(false);
  }

  function cliquerIntervention(i: EtatIntervention) {
    if (moyenChoisi && !desactive && !enCours) {
      const etat = situation.moyens.get(moyenChoisi.id);
      // Déjà en route vers cette intervention : on le déclare arrivé ; sinon, on l'engage
      const statut: StatutMoyen =
        etat?.statut === 'en_route' && etat.interventionId === i.id ? 'sur_place' : 'en_route';
      changerStatut(moyenChoisi, statut, i);
      return;
    }
    setSelection({ type: 'intervention', id: i.id });
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-lg border border-[#c9d2dc]">
        <svg
          viewBox={`0 0 ${plan.largeur} ${plan.hauteur}`}
          className="block w-full min-w-[640px] select-none"
          role="img"
          aria-label="Plan du dispositif"
          onClick={() => setSelection(null)}
        >
          <defs>
            <style>{`.moyen { transition: transform 0.8s ease; }`}</style>
          </defs>

          {/* Fond */}
          <rect x={0} y={0} width={plan.largeur} height={plan.hauteur} fill={STYLES_ZONE.herbe.fond} />

          {/* Zones du site */}
          {plan.zones.map((z) => {
            const style = STYLES_ZONE[z.style];
            const cx = z.forme === 'rect' ? z.x + z.largeur / 2 : z.x;
            const cy =
              z.forme === 'rect'
                ? z.libelleEn === 'haut'
                  ? z.y + 18
                  : z.y + z.hauteur / 2 + 5
                : z.libelleEn === 'haut'
                  ? z.y - z.rayon + 18
                  : z.y + 5;
            return (
              <g key={z.id}>
                {z.forme === 'rect' ? (
                  <rect
                    x={z.x}
                    y={z.y}
                    width={z.largeur}
                    height={z.hauteur}
                    rx={6}
                    fill={style.fond}
                    stroke={style.trait}
                    strokeWidth={2}
                    strokeDasharray={style.pointille}
                  />
                ) : (
                  <circle
                    cx={z.x}
                    cy={z.y}
                    r={z.rayon}
                    fill={style.fond}
                    stroke={style.trait}
                    strokeWidth={2}
                    strokeDasharray={style.pointille}
                  />
                )}
                {z.libelle && (
                  <text x={cx} y={cy} textAnchor="middle" fontSize={14} fontWeight={600} fill="#3c4a58">
                    {z.libelle}
                  </text>
                )}
              </g>
            );
          })}

          {/* Repères (entrées, accès) */}
          {plan.reperes.map((r) => (
            <g key={r.id}>
              <circle cx={r.position.x} cy={r.position.y} r={6} fill="#1d3a5f" />
              {/* Le texte est écrit deux fois : un contour blanc dessous, puis le texte bleu, pour rester lisible */}
              <text
                x={r.position.x + 10}
                y={r.position.y + 5}
                fontSize={13}
                fontWeight={700}
                fill="#ffffff"
                stroke="#ffffff"
                strokeWidth={4}
              >
                {r.libelle}
              </text>
              <text x={r.position.x + 10} y={r.position.y + 5} fontSize={13} fontWeight={700} fill="#1d3a5f">
                {r.libelle}
              </text>
            </g>
          ))}

          {/* Poste de secours (volontairement sans croix rouge, emblème protégé) */}
          {poste && (
            <g>
              <rect
                x={positionBase(poste).x - 24}
                y={positionBase(poste).y - 16}
                width={48}
                height={32}
                rx={4}
                fill="#1d3a5f"
                stroke="#ffffff"
                strokeWidth={2}
              />
              <text
                x={positionBase(poste).x}
                y={positionBase(poste).y + 6}
                textAnchor="middle"
                fontSize={16}
                fontWeight={800}
                fill="#ffffff"
              >
                PS
              </text>
            </g>
          )}

          {/* Trajets des moyens en route ou en évacuation */}
          {moyens.map((m) => {
            const { trajet } = positionMoyen(m);
            if (!trajet) return null;
            return (
              <line
                key={`trajet-${m.id}`}
                x1={trajet[0].x}
                y1={trajet[0].y}
                x2={trajet[1].x}
                y2={trajet[1].y}
                stroke={infosStatut(situation.moyens.get(m.id)?.statut ?? 'disponible').couleur}
                strokeWidth={3}
                strokeDasharray="8 6"
                opacity={0.8}
              />
            );
          })}

          {/* Interventions en cours */}
          {ouvertes.map((i) => {
            const p = positionVictime(i);
            const sansMoyen = i.moyensIds.length === 0;
            const choisie = interventionChoisie?.id === i.id;
            const fond = vue === 'animateur' ? COULEUR_GRAVITE[i.victime.gravite] : '#1b2733';
            return (
              <g
                key={i.id}
                role="button"
                tabIndex={0}
                aria-label={`Intervention n°${numero(i.id)} : ${i.libelle}`}
                className="cursor-pointer focus:outline-none"
                onClick={(e) => {
                  e.stopPropagation();
                  cliquerIntervention(i);
                }}
                onKeyDown={activerAuClavier(() => cliquerIntervention(i))}
              >
                {sansMoyen && (
                  <circle cx={p.x} cy={p.y} r={16} fill="none" stroke="#c92a2a" strokeWidth={3}>
                    <animate attributeName="r" values="16;30;16" dur="1.6s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="1;0;1" dur="1.6s" repeatCount="indefinite" />
                  </circle>
                )}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={16}
                  fill={fond}
                  stroke={choisie ? '#1d3a5f' : '#ffffff'}
                  strokeWidth={choisie ? 5 : 3}
                />
                <text x={p.x} y={p.y + 6} textAnchor="middle" fontSize={16} fontWeight={800} fill="#ffffff">
                  {numero(i.id)}
                </text>
              </g>
            );
          })}

          {/* Moyens */}
          {moyens.map((m) => {
            const etat = situation.moyens.get(m.id);
            const { position } = positionMoyen(m);
            const choisi = moyenChoisi?.id === m.id;
            const couleur = infosStatut(etat?.statut ?? 'disponible').couleur;
            const texte = sigle(m);
            const largeur = Math.max(44, texte.length * 11 + 16);
            return (
              <g
                key={m.id}
                className="moyen cursor-pointer focus:outline-none"
                style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
                role="button"
                tabIndex={0}
                aria-label={`${m.indicatif} : ${infosStatut(etat?.statut ?? 'disponible').libelle}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelection(choisi ? null : { type: 'moyen', id: m.id });
                }}
                onKeyDown={activerAuClavier(() => setSelection(choisi ? null : { type: 'moyen', id: m.id }))}
              >
                {choisi && (
                  <rect
                    x={-largeur / 2 - 6}
                    y={-19}
                    width={largeur + 12}
                    height={38}
                    rx={19}
                    fill="none"
                    stroke="#1d3a5f"
                    strokeWidth={3}
                    strokeDasharray="5 3"
                  />
                )}
                <rect
                  x={-largeur / 2}
                  y={-13}
                  width={largeur}
                  height={26}
                  rx={13}
                  fill={couleur}
                  stroke="#ffffff"
                  strokeWidth={2.5}
                />
                <text x={0} y={5} textAnchor="middle" fontSize={14} fontWeight={800} fill="#ffffff">
                  {texte}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Légende */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#5b6b7c]">
        {STATUTS_MOYEN.map((s) => (
          <span key={s.valeur} className="inline-flex items-center gap-1">
            <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: s.couleur }} />
            {s.libelle}
          </span>
        ))}
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-3 w-3 rounded-full border-2 border-[#c92a2a]" />
          Intervention sans moyen
        </span>
      </div>

      {/* Panneau d'information sous la carte */}
      <div className="rounded-md bg-[#eef1f4] px-3 py-2 text-sm">
        {erreur && <p className="mb-1 text-[#c92a2a]">{erreur}</p>}

        {!selection && (
          <p className="text-[#5b6b7c]">
            {desactive
              ? 'Exercice terminé : la carte est consultable mais plus modifiable.'
              : 'Clique sur un moyen pour le sélectionner, puis sur une intervention pour l’y engager.'}
          </p>
        )}

        {moyenChoisi && (
          <div className="space-y-2">
            <p>
              <span className="font-semibold">{moyenChoisi.indicatif}</span> ·{' '}
              {infosStatut(situation.moyens.get(moyenChoisi.id)?.statut ?? 'disponible').libelle}
            </p>
            {!desactive && (
              <>
                <p className="text-[#5b6b7c]">
                  {ouvertes.length > 0
                    ? 'Clique sur une intervention de la carte pour l’y engager (un deuxième clic le déclare sur place), ou choisis un statut :'
                    : 'Aucune intervention en cours. Tu peux changer son statut :'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {(['disponible', 'indisponible'] as StatutMoyen[]).map((statut) => (
                    <button
                      key={statut}
                      type="button"
                      disabled={enCours}
                      onClick={() => changerStatut(moyenChoisi, statut, null)}
                      className="rounded-md border border-[#1d3a5f] bg-white px-3 py-1 font-semibold text-[#1d3a5f] disabled:opacity-50"
                    >
                      {infosStatut(statut).libelle}
                    </button>
                  ))}
                  {(() => {
                    const etat = situation.moyens.get(moyenChoisi.id);
                    const intervention = ouvertes.find((i) => i.id === etat?.interventionId);
                    if (!intervention) return null;
                    return (['sur_place', 'evacuation'] as StatutMoyen[]).map((statut) => (
                      <button
                        key={statut}
                        type="button"
                        disabled={enCours || etat?.statut === statut}
                        onClick={() => changerStatut(moyenChoisi, statut, intervention)}
                        className="rounded-md border border-[#1d3a5f] bg-white px-3 py-1 font-semibold text-[#1d3a5f] disabled:opacity-40"
                      >
                        {infosStatut(statut).libelle} (n°{numero(intervention.id)})
                      </button>
                    ));
                  })()}
                  <button
                    type="button"
                    onClick={() => setSelection(null)}
                    className="px-2 py-1 font-semibold text-[#5b6b7c]"
                  >
                    Annuler
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {interventionChoisie && (
          <div className="space-y-1">
            <p>
              <span className="font-semibold">
                n°{numero(interventionChoisie.id)} · {interventionChoisie.libelle}
              </span>{' '}
              <span className="text-[#5b6b7c]">depuis {heure(interventionChoisie.ouverteLe)}</span>
            </p>
            {vue === 'animateur' && (
              <p className="text-[#5b6b7c]">Gravité réelle : {LIBELLE_GRAVITE[interventionChoisie.victime.gravite]}</p>
            )}
            <p>
              {interventionChoisie.moyensIds.length > 0
                ? `Engagé(s) : ${interventionChoisie.moyensIds
                    .map((id) => moyens.find((m) => m.id === id)?.indicatif ?? id)
                    .join(', ')}`
                : 'Aucun moyen engagé.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
