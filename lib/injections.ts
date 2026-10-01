import { envoyerEvenement } from './useExercice';
import { titulaireActeur, titulairesPrincipal } from './roles';
import type { Injection, Scenario } from './scenario';
import type { Evenement, Participant } from './types';

/**
 * Outils partagés autour des messages du scénario (la « chronologie ») :
 * savoir ce qui a été envoyé, ce qui doit l'être maintenant, et l'envoyer
 * au bon destinataire (ou comme consigne de jeu si le rôle est tenu par un stagiaire).
 */

/** Heure d'envoi (ISO) de chaque message du scénario déjà envoyé, relances comprises (« i03-relance »). */
export function heuresEnvoi(evenements: Evenement[]): Map<string, string> {
  const envois = new Map<string, string>();
  for (const ev of evenements) {
    const id = ev.contenu.injection_id;
    if (id && !envois.has(id)) envois.set(id, ev.cree_le);
  }
  return envois;
}

export type SituationInjection = 'envoye' | 'maintenant' | 'retard' | 'a_venir' | 'hors_chrono';

/** Où en est un message par rapport au chronomètre. `ecoule` en millisecondes, null si l'exercice n'a pas démarré. */
export function situationInjection(
  injection: Injection,
  envois: Map<string, string>,
  ecoule: number | null,
): SituationInjection {
  if (envois.has(injection.id)) return 'envoye';
  if (ecoule === null) return 'hors_chrono';
  const minutes = ecoule / 60000;
  if (minutes < injection.minute) return 'a_venir';
  if (minutes < injection.minute + 2) return 'maintenant';
  return 'retard';
}

/** Relances devenues nécessaires : message envoyé depuis plus longtemps que le délai prévu, sans relance envoyée. */
export function relancesEchues(scenario: Scenario, envois: Map<string, string>, maintenant: number): Injection[] {
  return scenario.chronologie.filter((inj) => {
    const envoyeLe = envois.get(inj.id);
    if (!inj.siPasDeReaction || !envoyeLe || envois.has(`${inj.id}-relance`)) return false;
    return maintenant - new Date(envoyeLe).getTime() >= inj.siPasDeReaction.delaiMinutes * 60000;
  });
}

/** Destinataire « automatique » : le stagiaire qui tient le rôle principal, sinon tout le monde (null). */
export function destinataireAutomatique(stagiaires: Participant[]): string | null {
  return titulairesPrincipal(stagiaires)[0]?.id ?? null;
}

/**
 * Envoie un message du scénario (ou sa relance).
 * Si le rôle qui parle est tenu par un stagiaire, il reçoit la situation comme consigne de jeu.
 * Renvoie un message d'erreur, ou null si tout va bien.
 */
export function envoyerInjection(options: {
  sessionId: string;
  animateurId: string;
  scenario: Scenario;
  injection: Injection;
  /** « i03 » pour le message, « i03-relance » pour sa relance */
  idEnvoi: string;
  texte: string;
  stagiaires: Participant[];
  /** Destinataire choisi : un id de participant, ou null pour tous */
  destinataireId: string | null;
}): Promise<string | null> {
  const { sessionId, animateurId, scenario, injection, idEnvoi, texte, stagiaires, destinataireId } = options;
  const role = scenario.acteurs.find((a) => a.id === injection.emetteur);
  const titulaire = titulaireActeur(injection.emetteur, stagiaires);

  if (titulaire) {
    return envoyerEvenement(sessionId, animateurId, 'information', {
      texte: `Consigne de jeu (tu tiens le rôle « ${role?.nom ?? injection.emetteur} ») : voici ce que tu constates ou dois transmettre. Fais-le avec tes propres mots.\n« ${texte} »`,
      destinataire_id: titulaire.id,
      emetteur_nom: 'Direction de l’exercice',
      injection_id: idEnvoi,
    });
  }

  return envoyerEvenement(sessionId, animateurId, injection.type, {
    texte,
    destinataire_id: destinataireId,
    emetteur_nom: role?.nom,
    injection_id: idEnvoi,
  });
}
