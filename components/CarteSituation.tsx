'use client';

import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { enregistrerMouvement, infosStatut, moyensEngageables, STATUTS_MOYEN } from '../lib/situation';
import { calculerScenographie } from '../lib/carte';
import { trouverFin, useMaintenant } from '../lib/deroule';
import type { EtatIntervention, Situation } from '../lib/situation';
import type {
  Association,
  CouleurReperage,
  Moyen,
  PlanScenario,
  Position,
  Scenario,
  StyleZone,
  TypeFigurant,
} from '../lib/scenario';
import type { Evenement, StatutMoyen } from '../lib/types';

type Props = {
  scenario: Scenario;
  plan: PlanScenario;
  situation: Situation;
  evenements: Evenement[];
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

/** Couleur des intervenants extérieurs (pastilles blanches bordées de couleur) */
const COULEUR_FIGURANT: Record<TypeFigurant, string> = {
  police: '#1c3faa',
  organisateur: '#495057',
  vsav: '#e03131',
  smur: '#e8590c',
  cos: '#a61e4d',
  autre: '#495057',
};

/** Couleurs et positions des gerbes du feu d'artifice (en proportion de la zone) */
const GERBES = [
  { x: 0.15, y: 0.2, couleur: '#f03e3e', debut: '0s' },
  { x: 0.4, y: -0.6, couleur: '#fab005', debut: '0.4s' },
  { x: 0.62, y: 0.1, couleur: '#4dabf7', debut: '0.8s' },
  { x: 0.85, y: -0.4, couleur: '#be4bdb', debut: '0.2s' },
  { x: 0.3, y: -0.2, couleur: '#51cf66', debut: '1.1s' },
  { x: 0.75, y: 0.35, couleur: '#ff922b', debut: '0.6s' },
];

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
  if (m.sigle) return m.sigle;
  if (m.type === 'vpsp') return 'VPSP';
  const numero = m.indicatif.match(/\d+/)?.[0] ?? '';
  const lettre = m.type === 'equipe' ? 'É' : m.type === 'binome' ? 'B' : m.indicatif.charAt(0).toUpperCase();
  return `${lettre}${numero}`;
}

/** Couleur du texte posé sur un fond : noir sur une couleur claire, blanc sur une couleur foncée */
function texteSur(fond: string): string {
  const r = parseInt(fond.slice(1, 3), 16);
  const v = parseInt(fond.slice(3, 5), 16);
  const b = parseInt(fond.slice(5, 7), 16);
  return 0.299 * r + 0.587 * v + 0.114 * b > 150 ? '#14202e' : '#ffffff';
}

/** Petit rond à la couleur de l'association, avec sa lettre, posé sur le coin d'une pastille */
function BadgeAssociation({ association, x, y }: { association: Association; x: number; y: number }) {
  return (
    <g pointerEvents="none">
      <circle cx={x} cy={y} r={9} fill={association.couleur} stroke="#ffffff" strokeWidth={2} />
      <text x={x} y={y + 4} textAnchor="middle" fontSize={11} fontWeight={800} fill={texteSur(association.couleur)}>
        {association.lettre}
      </text>
    </g>
  );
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

export default function CarteSituation({
  scenario,
  plan,
  situation,
  evenements,
  sessionId,
  moiId,
  vue,
  desactive,
}: Props) {
  const [selection, setSelection] = useState<{ type: 'moyen' | 'intervention'; id: string } | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  // Horloge de la carte : avance chaque seconde, et s'arrête à la fin de l'exercice
  const fin = trouverFin(evenements);
  const horloge = useMaintenant(!fin);
  const maintenant = fin ? new Date(fin.cree_le).getTime() : horloge;
  const scenographie = calculerScenographie(scenario, plan, evenements, maintenant);

  const moyens = moyensEngageables(scenario);
  // Tous les postes de secours du scénario (un seul pour un DPS de petite envergure, plusieurs au-delà)
  const postes = scenario.moyens.filter((m) => m.type === 'poste');
  const centre: Position = { x: plan.largeur / 2, y: plan.hauteur / 2 };
  const ouvertes = situation.interventions.filter((i) => !i.cloturee);
  // Numéro de chaque intervention, dans l'ordre d'ouverture
  const numero = (id: string) => situation.interventions.findIndex((i) => i.id === id) + 1;

  const positionBase = (m: Moyen) => plan.positionsMoyens[m.id] ?? centre;
  // Association du moyen (scénarios inter-associatifs uniquement)
  const associations = scenario.associations ?? [];
  const associationDe = (m: Moyen) => associations.find((a) => a.id === m.association);
  const positionVictime = (i: EtatIntervention) => plan.positionsVictimes[i.id] ?? centre;

  /** Position d'un moyen arrivé à l'hôpital : décalée vers la gauche s'il y en a plusieurs */
  function positionHopital(m: Moyen): Position {
    const hopital = plan.hopital?.position ?? plan.pointEvacuation;
    const rang = moyens.filter((x) => situation.moyens.get(x.id)?.statut === 'evacuation').indexOf(m);
    return { x: hopital.x - Math.max(0, rang) * 56, y: hopital.y };
  }

  /** Où dessiner un moyen, selon son statut */
  function positionMoyen(m: Moyen): { position: Position; trajet?: [Position, Position] } {
    const etat = situation.moyens.get(m.id);
    const intervention = ouvertes.find((i) => i.id === etat?.interventionId);
    if (!etat || !intervention) {
      if (etat?.statut === 'evacuation') {
        // Parti vers l'hôpital (en bord de carte), ou vers le point d'évacuation s'il n'y a pas d'hôpital
        if (plan.hopital) {
          const arrivee = positionHopital(m);
          return { position: arrivee, trajet: [positionBase(m), arrivee] };
        }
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
      if (plan.hopital) {
        const arrivee = positionHopital(m);
        return { position: arrivee, trajet: [lieu, arrivee] };
      }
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
    <div className="flex flex-col gap-3 pb-4">
      <div className="overflow-x-auto border-y border-voile">
        <svg
          viewBox={`0 0 ${plan.largeur} ${plan.hauteur}`}
          className="block w-full min-w-[640px] select-none"
          role="img"
          aria-label="Plan du dispositif"
          onClick={() => setSelection(null)}
        >
          <defs>
            <style>{`.moyen { transition: transform 0.8s ease; } .moyen.evacuation { transition: transform 12s linear; } .figurant { transition: transform 1.1s linear; }`}</style>
          </defs>

          {/* Fond */}
          <rect x={0} y={0} width={plan.largeur} height={plan.hauteur} fill={STYLES_ZONE.herbe.fond} />

          {/* Zones du site */}
          {plan.zones.map((z) => {
            const style = STYLES_ZONE[z.style];
            const cx = z.libelleX ?? (z.forme === 'rect' ? z.x + z.largeur / 2 : z.x);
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

          {/* Centre hospitalier (destination des évacuations) : panneau sous la route */}
          {plan.hopital && (
            <g>
              <rect
                x={plan.hopital.position.x - 80}
                y={plan.hopital.position.y + 26}
                width={110}
                height={26}
                rx={4}
                fill="#ffffff"
                stroke="#1d3a5f"
                strokeWidth={2}
              />
              <text
                x={plan.hopital.position.x - 25}
                y={plan.hopital.position.y + 44}
                textAnchor="middle"
                fontSize={12}
                fontWeight={700}
                fill="#1d3a5f"
              >
                {`↗ ${plan.hopital.libelle}`}
              </text>
            </g>
          )}

          {/* Feux d'artifice en cours */}
          {scenographie.feux.map((idZone) => {
            const zone = plan.zones.find((z) => z.id === idZone);
            if (!zone || zone.forme !== 'rect') return null;
            return (
              <g key={`feu-${idZone}`} pointerEvents="none">
                {GERBES.map((g, n) => {
                  const cx = zone.x + zone.largeur * g.x;
                  const cy = zone.y + zone.hauteur * g.y;
                  return (
                    <g key={n}>
                      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                        <line
                          key={angle}
                          x1={cx}
                          y1={cy}
                          x2={cx + Math.cos((angle * Math.PI) / 180) * 34}
                          y2={cy + Math.sin((angle * Math.PI) / 180) * 34}
                          stroke={g.couleur}
                          strokeWidth={3}
                          strokeLinecap="round"
                          opacity={0}
                        >
                          <animate
                            attributeName="opacity"
                            values="0;1;0"
                            dur="1.6s"
                            begin={g.debut}
                            repeatCount="indefinite"
                          />
                        </line>
                      ))}
                      <circle cx={cx} cy={cy} r={4} fill={g.couleur} opacity={0}>
                        <animate
                          attributeName="r"
                          values="2;40;2"
                          dur="1.6s"
                          begin={g.debut}
                          repeatCount="indefinite"
                        />
                        <animate
                          attributeName="opacity"
                          values="1;0;1"
                          dur="1.6s"
                          begin={g.debut}
                          repeatCount="indefinite"
                        />
                      </circle>
                    </g>
                  );
                })}
                <text
                  x={zone.x + zone.largeur / 2}
                  y={zone.y - 8}
                  textAnchor="middle"
                  fontSize={14}
                  fontWeight={800}
                  fill="#d9480f"
                >
                  Feu d’artifice en cours
                </text>
              </g>
            );
          })}

          {/* Postes de secours (volontairement sans croix rouge, emblème protégé) */}
          {postes.map((poste) => {
            const p = positionBase(poste);
            const texte = poste.sigle ?? 'PS';
            const largeur = Math.max(48, texte.length * 12 + 14);
            const association = associationDe(poste);
            return (
              <g key={poste.id}>
                <title>{association ? `${poste.indicatif} (${association.nom})` : poste.indicatif}</title>
                <rect
                  x={p.x - largeur / 2}
                  y={p.y - 16}
                  width={largeur}
                  height={32}
                  rx={4}
                  fill="#16324f"
                  stroke="#ffffff"
                  strokeWidth={2}
                />
                <text x={p.x} y={p.y + 6} textAnchor="middle" fontSize={16} fontWeight={800} fill="#ffffff">
                  {texte}
                </text>
                {association && <BadgeAssociation association={association} x={p.x - largeur / 2} y={p.y - 16} />}
              </g>
            );
          })}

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

          {/* Intervenants extérieurs (forces de l'ordre, VSAV, SMUR…) */}
          {scenographie.figurants
            .filter((f) => f.visible)
            .map(({ figurant, position }) => {
              const couleur = COULEUR_FIGURANT[figurant.type];
              const largeur = Math.max(46, figurant.libelle.length * 10 + 16);
              return (
                <g
                  key={figurant.id}
                  className="figurant"
                  style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
                  pointerEvents="none"
                >
                  <title>{figurant.nom}</title>
                  <rect
                    x={-largeur / 2}
                    y={-12}
                    width={largeur}
                    height={24}
                    rx={4}
                    fill="#ffffff"
                    stroke={couleur}
                    strokeWidth={3}
                  />
                  <text x={0} y={5} textAnchor="middle" fontSize={12} fontWeight={800} fill={couleur}>
                    {figurant.libelle}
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
            const association = associationDe(m);
            return (
              <g
                key={m.id}
                className={`moyen cursor-pointer focus:outline-none ${etat?.statut === 'evacuation' ? 'evacuation' : ''}`}
                style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
                role="button"
                tabIndex={0}
                aria-label={`${m.indicatif}${association ? ` (${association.nom})` : ''} : ${infosStatut(etat?.statut ?? 'disponible').libelle}`}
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
                {association && <BadgeAssociation association={association} x={-largeur / 2 + 4} y={-12} />}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Légende */}
      {associations.length > 0 && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 px-4 text-xs font-semibold text-encre">
          {associations.map((a) => (
            <span key={a.id} className="inline-flex items-center gap-1.5">
              <span
                className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-extrabold"
                style={{ backgroundColor: a.couleur, color: texteSur(a.couleur) }}
              >
                {a.lettre}
              </span>
              {a.nom}
            </span>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-x-4 gap-y-1 px-4 text-xs text-doux">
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
        {(plan.figurants ?? []).length > 0 && (
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-3 w-4 rounded-sm border-2 border-[#1c3faa] bg-white" />
            Intervenant extérieur
          </span>
        )}
      </div>

      {/* Panneau d'information sous la carte */}
      <div className="mx-4 rounded-lg bg-voile px-3 py-2.5 text-sm">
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
              <span className="font-semibold">{moyenChoisi.indicatif}</span>
              {associationDe(moyenChoisi) && (
                <span className="text-doux"> ({associationDe(moyenChoisi)?.nom})</span>
              )} · {infosStatut(situation.moyens.get(moyenChoisi.id)?.statut ?? 'disponible').libelle}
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
