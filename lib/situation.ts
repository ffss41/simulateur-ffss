import { envoyerEvenement } from './useExercice';
import type { Moyen, Scenario, Victime } from './scenario';
import type { Evenement, StatutMoyen } from './types';

/**
 * Tableau de situation : état des moyens et des interventions.
 * Comme le reste, tout est lu dans le journal : chaque changement est un message
 * « mouvement » ou « intervention », visible de tous et tracé dans la main courante.
 */

export const STATUTS_MOYEN: { valeur: StatutMoyen; libelle: string; couleur: string }[] = [
  { valeur: 'disponible', libelle: 'Disponible', couleur: '#2f9e44' },
  { valeur: 'en_route', libelle: 'En route', couleur: '#e8590c' },
  { valeur: 'sur_place', libelle: 'Sur intervention', couleur: '#c92a2a' },
  { valeur: 'evacuation', libelle: 'En évacuation', couleur: '#6741d9' },
  { valeur: 'indisponible', libelle: 'Indisponible', couleur: '#5b6b7c' },
];

export function infosStatut(statut: StatutMoyen) {
  return STATUTS_MOYEN.find((s) => s.valeur === statut) ?? STATUTS_MOYEN[0];
}

/** Statuts pour lesquels le moyen est rattaché à une intervention. */
export const STATUTS_SUR_INTERVENTION: StatutMoyen[] = ['en_route', 'sur_place', 'evacuation'];

export const ISSUES_INTERVENTION = [
  'Laissé sur place',
  'Pris en charge au poste',
  'Évacué par le VPSP',
  'Transféré aux secours publics',
  'Refus de prise en charge',
] as const;

/** Types de moyens que l'on peut engager (le poste et les LAT restent en place). */
const TYPES_ENGAGEABLES: Moyen['type'][] = ['equipe', 'binome', 'equipier', 'vpsp'];

export function moyensEngageables(scenario: Scenario): Moyen[] {
  return scenario.moyens.filter((m) => TYPES_ENGAGEABLES.includes(m.type));
}

export type EtatMoyen = {
  statut: StatutMoyen;
  interventionId: string | null;
  depuis: string | null;
};

export type EtatIntervention = {
  id: string;
  libelle: string;
  victime: Victime;
  ouverteLe: string;
  cloturee: boolean;
  issue: string | null;
  clotureLe: string | null;
  moyensIds: string[];
};

export type Situation = {
  moyens: Map<string, EtatMoyen>;
  interventions: EtatIntervention[];
};

/** Reconstitue la situation à partir du journal. */
export function lireSituation(scenario: Scenario, evenements: Evenement[]): Situation {
  const moyens = new Map<string, EtatMoyen>();
  for (const m of moyensEngageables(scenario)) {
    moyens.set(m.id, { statut: 'disponible', interventionId: null, depuis: null });
  }

  const interventions = new Map<string, EtatIntervention>();

  for (const ev of evenements) {
    // Une intervention s'ouvre dès qu'un message du scénario concernant une victime est envoyé
    const idInjection = ev.contenu.injection_id;
    if (idInjection && !idInjection.endsWith('-relance')) {
      const injection = scenario.chronologie.find((i) => i.id === idInjection);
      const victime = scenario.victimes.find((v) => v.id === injection?.victime);
      if (victime && !interventions.has(victime.id)) {
        interventions.set(victime.id, {
          id: victime.id,
          libelle: victime.libelle,
          victime,
          ouverteLe: ev.cree_le,
          cloturee: false,
          issue: null,
          clotureLe: null,
          moyensIds: [],
        });
      }
    }

    if (ev.type === 'mouvement' && ev.contenu.moyen_id && ev.contenu.statut_moyen && moyens.has(ev.contenu.moyen_id)) {
      moyens.set(ev.contenu.moyen_id, {
        statut: ev.contenu.statut_moyen,
        interventionId: ev.contenu.intervention_id ?? null,
        depuis: ev.cree_le,
      });
    }

    if (ev.type === 'intervention' && ev.contenu.intervention_id) {
      const intervention = interventions.get(ev.contenu.intervention_id);
      if (intervention) {
        intervention.cloturee = true;
        intervention.issue = ev.contenu.issue ?? null;
        intervention.clotureLe = ev.cree_le;
      }
    }
  }

  // Moyens actuellement engagés sur chaque intervention
  for (const [idMoyen, etat] of moyens) {
    if (etat.interventionId && STATUTS_SUR_INTERVENTION.includes(etat.statut)) {
      interventions.get(etat.interventionId)?.moyensIds.push(idMoyen);
    }
  }

  return { moyens, interventions: Array.from(interventions.values()) };
}

/** Enregistre le changement de statut d'un moyen. Renvoie un message d'erreur, ou null. */
export function enregistrerMouvement(
  sessionId: string,
  auteurId: string,
  moyen: Moyen,
  statut: StatutMoyen,
  intervention: EtatIntervention | null,
): Promise<string | null> {
  const lieu = intervention ? ` · ${intervention.libelle}` : '';
  return envoyerEvenement(sessionId, auteurId, 'mouvement', {
    texte: `${moyen.indicatif} : ${infosStatut(statut).libelle}${lieu}`,
    destinataire_id: null,
    moyen_id: moyen.id,
    statut_moyen: statut,
    intervention_id: intervention?.id ?? null,
  });
}

/** Enregistre la fin d'une intervention. Renvoie un message d'erreur, ou null. */
export function cloturerIntervention(
  sessionId: string,
  auteurId: string,
  intervention: EtatIntervention,
  issue: string,
): Promise<string | null> {
  return envoyerEvenement(sessionId, auteurId, 'intervention', {
    texte: `Intervention terminée : ${intervention.libelle} (${issue})`,
    destinataire_id: null,
    intervention_id: intervention.id,
    issue,
  });
}
