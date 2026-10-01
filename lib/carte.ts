import { envoyerEvenement } from './useExercice';
import { trouverDebut } from './deroule';
import type { Cible, EtapeCarte, Figurant, PlanScenario, Position, Scenario } from './scenario';
import type { Evenement } from './types';

/**
 * Scénographie de la carte : calcule, à un instant donné, où se trouvent les intervenants
 * extérieurs (forces de l'ordre, VSAV, SMUR…) et si un feu d'artifice est en cours.
 * Tout est déduit du journal (heures d'envoi des messages, déclenchements manuels) :
 * chaque écran calcule donc exactement la même chose.
 */

/** Transforme une cible (repère, victime, moyen…) en coordonnées sur le plan. */
export function resoudreCible(cible: Cible, plan: PlanScenario): Position {
  const centre = { x: plan.largeur / 2, y: plan.hauteur / 2 };
  if ('position' in cible) return cible.position;
  let base: Position | undefined;
  if ('repere' in cible) base = plan.reperes.find((r) => r.id === cible.repere)?.position;
  if ('victime' in cible) base = plan.positionsVictimes[cible.victime];
  if ('moyen' in cible) base = plan.positionsMoyens[cible.moyen];
  const d = cible.decalage ?? { x: 0, y: 0 };
  return { x: (base ?? centre).x + d.x, y: (base ?? centre).y + d.y };
}

export type EtatEtape = {
  etape: EtapeCarte;
  /** Heure de déclenchement (ms), ou null si pas encore connue */
  heure: number | null;
  jouee: boolean;
  manuelle: boolean;
};

/** Heure de déclenchement de chaque étape. */
export function calculerEtapes(
  scenario: Scenario,
  plan: PlanScenario,
  evenements: Evenement[],
  maintenant: number,
): EtatEtape[] {
  const envois = new Map<string, number>();
  const manuels = new Map<string, number>();
  for (const ev of evenements) {
    const t = new Date(ev.cree_le).getTime();
    const idInj = ev.contenu.injection_id;
    if (idInj && !envois.has(idInj)) envois.set(idInj, t);
    if (ev.type === 'carte' && ev.contenu.etape_id && !manuels.has(ev.contenu.etape_id)) {
      manuels.set(ev.contenu.etape_id, t);
    }
  }
  const debut = trouverDebut(evenements);
  const heureDebut = debut ? new Date(debut.cree_le).getTime() : null;

  return (plan.etapes ?? []).map((etape) => {
    const { injection, decalageSecondes } = etape.declencheur;
    const envoi = envois.get(injection) ?? null;
    let auto: number | null = null;
    if (decalageSecondes >= 0) {
      auto = envoi === null ? null : envoi + decalageSecondes * 1000;
    } else {
      const minute = scenario.chronologie.find((i) => i.id === injection)?.minute;
      const prevue =
        heureDebut === null || minute === undefined ? null : heureDebut + minute * 60000 + decalageSecondes * 1000;
      auto = prevue === null ? envoi : envoi === null ? prevue : Math.min(prevue, envoi);
    }
    const manuelle = manuels.get(etape.id) ?? null;
    const heure = manuelle === null ? auto : auto === null ? manuelle : Math.min(auto, manuelle);
    return {
      etape,
      heure,
      jouee: heure !== null && heure <= maintenant,
      manuelle: manuelle !== null && (auto === null || manuelle <= auto),
    };
  });
}

export type EtatFigurant = { figurant: Figurant; position: Position; visible: boolean };

export type Scenographie = {
  figurants: EtatFigurant[];
  /** Zones où un feu d'artifice est en cours */
  feux: string[];
  etapes: EtatEtape[];
};

function interpoler(a: Position, b: Position, avancement: number): Position {
  const t = Math.min(1, Math.max(0, avancement));
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/** Position de chaque intervenant extérieur et feux d'artifice en cours, à l'instant « maintenant ». */
export function calculerScenographie(
  scenario: Scenario,
  plan: PlanScenario,
  evenements: Evenement[],
  maintenant: number,
): Scenographie {
  const etapes = calculerEtapes(scenario, plan, evenements, maintenant);
  const etats = new Map<string, EtatFigurant>();
  for (const f of plan.figurants ?? []) {
    etats.set(f.id, { figurant: f, position: { x: 0, y: 0 }, visible: false });
  }
  const feux: string[] = [];

  // On rejoue les étapes déjà déclenchées, dans l'ordre chronologique
  const jouees = etapes
    .map((e, rang) => ({ ...e, rang }))
    .filter((e) => e.jouee && e.heure !== null)
    .sort((a, b) => (a.heure as number) - (b.heure as number) || a.rang - b.rang);

  for (const { etape, heure } of jouees) {
    const ecoule = (maintenant - (heure as number)) / 1000;
    const action = etape.action;

    if (action.type === 'feu_artifice') {
      if (ecoule < action.dureeSecondes) feux.push(action.zone);
      continue;
    }

    const etat = etats.get(action.figurant);
    if (!etat) continue;
    const arrivee = resoudreCible(action.vers, plan);
    const avancement = action.dureeSecondes > 0 ? ecoule / action.dureeSecondes : 1;

    if (action.type === 'arriver') {
      etat.visible = true;
      etat.position = interpoler(resoudreCible(action.depuis, plan), arrivee, avancement);
    } else if (action.type === 'aller') {
      const depart = etat.visible ? etat.position : arrivee;
      etat.visible = true;
      etat.position = interpoler(depart, arrivee, avancement);
    } else if (action.type === 'partir') {
      const depart = etat.visible ? etat.position : arrivee;
      etat.position = interpoler(depart, arrivee, avancement);
      etat.visible = avancement < 1;
    }
  }

  return { figurants: Array.from(etats.values()), feux, etapes };
}

/** Déclenche une étape tout de suite (bouton de l'animateur). Renvoie un message d'erreur, ou null. */
export function declencherEtape(sessionId: string, animateurId: string, etape: EtapeCarte): Promise<string | null> {
  return envoyerEvenement(sessionId, animateurId, 'carte', {
    texte: `Animation de la carte déclenchée : ${etape.libelle}`,
    destinataire_id: null,
    etape_id: etape.id,
  });
}
