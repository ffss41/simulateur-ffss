import type { Scenario } from './scenario';
import { libelleFonction } from './types';
import type { Participant } from './types';

/**
 * Plusieurs stagiaires dans la même chaîne de commandement :
 * - un stagiaire tient le rôle principal du scénario (ex. chef de poste) ;
 * - d'autres peuvent tenir les rôles de ses subordonnés (ex. chef de l'Équipe 2),
 *   qui sinon sont joués par l'animateur.
 */

export const ROLE_PRINCIPAL = 'principal';

export type RoleJouable = {
  /** ROLE_PRINCIPAL, ou l'id de l'acteur du scénario */
  valeur: string;
  libelle: string;
  /** Fonction enregistrée pour le participant */
  fonction: string;
  /** Nom du rôle enregistré pour le participant (null pour le rôle principal) */
  roleLibelle: string | null;
};

/** Rôles qu'un stagiaire peut tenir dans ce scénario. */
export function rolesJouables(scenario: Scenario): RoleJouable[] {
  return [
    {
      valeur: ROLE_PRINCIPAL,
      libelle: `${libelleFonction(scenario.fonction)} (rôle principal)`,
      fonction: scenario.fonction,
      roleLibelle: null,
    },
    ...scenario.acteurs
      .filter((a) => a.type === 'subordonne')
      .map((a) => ({ valeur: a.id, libelle: a.nom, fonction: 'chef_equipe', roleLibelle: a.nom })),
  ];
}

/** Stagiaire qui tient un rôle d'acteur du scénario, s'il y en a un. */
export function titulaireActeur(acteurId: string, participants: Participant[]): Participant | undefined {
  return participants.find((p) => p.role === 'stagiaire' && p.acteur_id === acteurId);
}

/** Stagiaire(s) qui tiennent le rôle principal. */
export function titulairesPrincipal(participants: Participant[]): Participant[] {
  return participants.filter((p) => p.role === 'stagiaire' && !p.acteur_id);
}
