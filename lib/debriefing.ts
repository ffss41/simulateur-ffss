import { envoyerEvenement } from './useExercice';
import type { Evenement, NiveauCritere } from './types';

/**
 * Le débriefing est enregistré dans le journal sous forme de messages « evaluation »,
 * adressés à l'animateur lui-même : les stagiaires ne les voient pas.
 * Chaque modification ajoute un nouveau message ; c'est le plus récent qui compte.
 */

export const LIBELLES_NIVEAU_CRITERE: Record<NiveauCritere, string> = {
  acquis: 'Acquis',
  partiel: 'Partiel',
  non_acquis: 'Non acquis',
};

// Identifiants réservés pour la synthèse générale
export const SYNTHESE_POINTS_FORTS = '_points_forts';
export const SYNTHESE_AXES = '_axes_progression';

export type EvaluationCritere = {
  niveau: NiveauCritere | null;
  commentaire: string;
  cree_le: string;
};

/** Dernière évaluation enregistrée pour chaque critère. */
export function lireEvaluations(evenements: Evenement[]): Map<string, EvaluationCritere> {
  const resultat = new Map<string, EvaluationCritere>();
  for (const ev of evenements) {
    // Les événements sont triés du plus ancien au plus récent : le dernier écrase les précédents
    if (ev.type !== 'evaluation' || !ev.contenu.critere_id) continue;
    resultat.set(ev.contenu.critere_id, {
      niveau: ev.contenu.niveau ?? null,
      commentaire: ev.contenu.commentaire ?? '',
      cree_le: ev.cree_le,
    });
  }
  return resultat;
}

/** Enregistre l'évaluation d'un critère. Renvoie un message d'erreur, ou null si tout va bien. */
export function enregistrerEvaluation(
  sessionId: string,
  animateurId: string,
  critereId: string,
  niveau: NiveauCritere | null,
  commentaire: string,
): Promise<string | null> {
  return envoyerEvenement(sessionId, animateurId, 'evaluation', {
    texte: `Évaluation ${critereId} : ${niveau ? LIBELLES_NIVEAU_CRITERE[niveau] : 'non évalué'}`,
    // Adressé à l'animateur lui-même : invisible pour les stagiaires
    destinataire_id: animateurId,
    critere_id: critereId,
    niveau,
    commentaire,
  });
}