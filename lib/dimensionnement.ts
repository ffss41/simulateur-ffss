/**
 * Calcul du dimensionnement d'un DPS selon la grille d'évaluation des risques
 * du référentiel national (RNMSC-DPS).
 *
 * Les indicateurs sont stockés en centièmes (25 = 0,25) pour éviter
 * les erreurs d'arrondi des nombres à virgule en informatique.
 */

export type NiveauRisque = 'faible' | 'modere' | 'moyen' | 'eleve';

export const VALEURS_INDICATEUR: Record<NiveauRisque, number> = {
  faible: 25,
  modere: 30,
  moyen: 35,
  eleve: 40,
};

export const LIBELLES_NIVEAU: Record<NiveauRisque, string> = {
  faible: 'Faible',
  modere: 'Modéré',
  moyen: 'Moyen',
  eleve: 'Élevé',
};

export type Dimensionnement = {
  /** P1 : effectif maximal du public présent en même temps */
  effectifPublic: number;
  /** P2 : comportement prévisible du public */
  comportementPublic: NiveauRisque;
  /** E1 : caractéristiques de l'environnement ou accessibilité du site */
  environnement: NiveauRisque;
  /** E2 : délai d'intervention des secours publics */
  delaiSecoursPublics: NiveauRisque;
};

export type TypeDps = 'aucun' | 'paps' | 'dps_pe' | 'dps_me' | 'dps_ge';

export const LIBELLES_TYPE_DPS: Record<TypeDps, string> = {
  aucun: 'À la diligence de l’autorité de police',
  paps: 'Point d’alerte et de premiers secours (PAPS)',
  dps_pe: 'DPS de petite envergure (DPS-PE)',
  dps_me: 'DPS de moyenne envergure (DPS-ME)',
  dps_ge: 'DPS de grande envergure (DPS-GE)',
};

export type ResultatDimensionnement = {
  /** Effectif pondéré du public (P) */
  effectifPondere: number;
  /** Indice total de risque (i = P2 + E1 + E2), ex. 1.05 */
  indiceRisque: number;
  /** Ratio d'intervenants secouristes, arrondi à 2 décimales */
  ris: number;
  /** Nombre d'intervenants secouristes à mettre en place */
  effectifIntervenants: number;
  typeDps: TypeDps;
};

export function calculerDimensionnement(d: Dimensionnement): ResultatDimensionnement {
  const p1 = Math.max(0, d.effectifPublic);

  // Effectif pondéré : au-delà de 100 000 personnes, on ne compte que la moitié de l'excédent
  const effectifPondere = p1 <= 100000 ? p1 : 100000 + (p1 - 100000) / 2;

  // Indice total de risque, en centièmes
  const indiceCentiemes =
    VALEURS_INDICATEUR[d.comportementPublic] +
    VALEURS_INDICATEUR[d.environnement] +
    VALEURS_INDICATEUR[d.delaiSecoursPublics];

  // RIS = i × P / 1000 (le /100 supplémentaire convertit les centièmes)
  const risExact = (indiceCentiemes * effectifPondere) / 100000;

  let typeDps: TypeDps;
  if (risExact <= 0.25) typeDps = 'aucun';
  else if (risExact <= 1.125) typeDps = 'paps';
  else if (risExact <= 12) typeDps = 'dps_pe';
  else if (risExact <= 36) typeDps = 'dps_me';
  else typeDps = 'dps_ge';

  let effectifIntervenants: number;
  if (typeDps === 'aucun') effectifIntervenants = 0;
  else if (typeDps === 'paps') effectifIntervenants = 2;
  else if (risExact <= 4) effectifIntervenants = 4;
  else {
    // Nombre pair immédiatement supérieur ou égal
    const arrondi = Math.ceil(risExact);
    effectifIntervenants = arrondi % 2 === 0 ? arrondi : arrondi + 1;
  }

  return {
    effectifPondere,
    indiceRisque: indiceCentiemes / 100,
    ris: Math.round(risExact * 100) / 100,
    effectifIntervenants,
    typeDps,
  };
}

export type CompositionPoste = {
  /** Toujours 1 : l'équipe du poste, commandée par le chef de poste */
  equipesPoste: 1;
  /** 0 ou 1 : deuxième équipe commandée par un chef d'équipe */
  deuxiemeEquipe: 0 | 1;
  /** 0 à 2 binômes */
  binomes: 0 | 1 | 2;
  lotsA: number;
  lotsB: number;
  lotsC: number;
};

/**
 * Composition d'un poste de secours selon son effectif (4 à 12),
 * d'après le tableau des configurations du DPS-PE.
 */
export function composerPoste(effectif: number): CompositionPoste {
  if (effectif <= 4) return { equipesPoste: 1, deuxiemeEquipe: 0, binomes: 0, lotsA: 1, lotsB: 0, lotsC: 0 };
  if (effectif <= 6) return { equipesPoste: 1, deuxiemeEquipe: 0, binomes: 1, lotsA: 1, lotsB: 1, lotsC: 0 };
  if (effectif <= 8) return { equipesPoste: 1, deuxiemeEquipe: 1, binomes: 0, lotsA: 1, lotsB: 0, lotsC: 1 };
  if (effectif <= 10) return { equipesPoste: 1, deuxiemeEquipe: 1, binomes: 1, lotsA: 1, lotsB: 1, lotsC: 1 };
  return { equipesPoste: 1, deuxiemeEquipe: 1, binomes: 2, lotsA: 1, lotsB: 2, lotsC: 1 };
}