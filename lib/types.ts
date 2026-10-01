export type Role = 'animateur' | 'stagiaire';

export type Session = {
  id: string;
  code: string;
  statut: 'en_preparation' | 'en_cours' | 'terminee';
  // null = exercice libre, sans scénario
  scenario_id: string | null;
  // Compte du formateur qui a créé l'exercice
  animateur_user_id: string | null;
  cree_le: string;
};

export type Participant = {
  id: string;
  session_id: string;
  pseudo: string;
  role: Role;
  fonction: string | null;
  // Rôle du scénario tenu par un stagiaire (ex. « a_eq2 »), null pour le rôle principal
  acteur_id: string | null;
  // Nom affiché de ce rôle (ex. « Chef de l’Équipe 2 »), null pour le rôle principal
  role_libelle: string | null;
  // Compte du formateur (animateur uniquement) ; null pour les stagiaires
  user_id: string | null;
  rejoint_le: string;
};

export type ContenuEvenement = {
  texte: string;
  // null = destiné à tout le monde
  destinataire_id: string | null;
  // Rôle joué par l'animateur (ex. « Régulation SAMU 41 »), s'il y en a un
  emetteur_nom?: string;
  // Rôle auquel le stagiaire s'adresse (ex. « Chef de l'Équipe 2 »), s'il y en a un
  destinataire_nom?: string;
  // Identifiant du message du scénario, s'il vient de la chronologie
  injection_id?: string;
  // Débriefing (visible uniquement par l'animateur) : critère évalué, niveau et commentaire
  critere_id?: string;
  niveau?: NiveauCritere | null;
  commentaire?: string;
  // Tableau de situation : mouvement d'un moyen, ou clôture d'une intervention
  moyen_id?: string;
  statut_moyen?: StatutMoyen;
  intervention_id?: string | null;
  issue?: string;
  // Carte : étape d'animation déclenchée à la main par l'animateur
  etape_id?: string;
};

export type StatutMoyen = 'disponible' | 'en_route' | 'sur_place' | 'evacuation' | 'indisponible';

export type NiveauCritere = 'acquis' | 'partiel' | 'non_acquis';

export type Evenement = {
  id: number;
  session_id: string;
  auteur_id: string | null;
  type: string;
  contenu: ContenuEvenement;
  cree_le: string;
};

export const FONCTIONS = [
  { valeur: 'chef_equipe', libelle: "Chef d'équipe" },
  { valeur: 'chef_poste', libelle: 'Chef de poste' },
  { valeur: 'chef_secteur', libelle: 'Chef de secteur' },
  { valeur: 'chef_dispositif', libelle: 'Chef de dispositif' },
  { valeur: 'coordinateur_inter_associatif', libelle: 'Coordinateur inter-associatif' },
  { valeur: 'dds', libelle: 'Directeur départemental des secours' },
] as const;

export type Fonction = (typeof FONCTIONS)[number]['valeur'];

// Ce que l'animateur peut envoyer
export const TYPES_ANIMATEUR = [
  { valeur: 'message_radio', libelle: 'Message radio' },
  { valeur: 'evenement', libelle: 'Événement sur le terrain' },
  { valeur: 'information', libelle: 'Information' },
] as const;

// Ce que le stagiaire peut envoyer
export const TYPES_STAGIAIRE = [
  { valeur: 'message_radio', libelle: 'Message radio' },
  { valeur: 'decision', libelle: 'Décision' },
  { valeur: 'demande_renfort', libelle: 'Demande de renfort' },
  { valeur: 'bilan', libelle: 'Bilan' },
  { valeur: 'compte_rendu', libelle: 'Compte rendu' },
] as const;

// Messages automatiques de la direction de l'exercice
export const TYPES_SYSTEME = [
  { valeur: 'debut_exercice', libelle: 'Début de l’exercice' },
  { valeur: 'fin_exercice', libelle: 'Fin de l’exercice' },
  { valeur: 'evaluation', libelle: 'Évaluation' },
  { valeur: 'mouvement', libelle: 'Mouvement de moyen' },
  { valeur: 'intervention', libelle: 'Intervention' },
  { valeur: 'carte', libelle: 'Animation de la carte' },
] as const;

const TOUS_LES_TYPES: readonly { valeur: string; libelle: string }[] = [
  ...TYPES_ANIMATEUR,
  ...TYPES_STAGIAIRE,
  ...TYPES_SYSTEME,
];

export function libelleType(valeur: string): string {
  return TOUS_LES_TYPES.find((t) => t.valeur === valeur)?.libelle ?? valeur;
}

export function libelleFonction(valeur: string | null): string {
  if (!valeur) return '';
  return FONCTIONS.find((f) => f.valeur === valeur)?.libelle ?? valeur;
}

export function decrireParticipant(p: Participant | undefined): string {
  if (!p) return 'Inconnu';
  if (p.role === 'animateur') return `${p.pseudo} (animateur)`;
  const fonction = p.role_libelle ?? libelleFonction(p.fonction);
  return fonction ? `${p.pseudo} (${fonction})` : p.pseudo;
}

/** Nom du rôle tenu par un participant : « Chef de l’Équipe 2 », ou sa fonction pour le rôle principal. */
export function libelleRole(p: Participant): string {
  return p.role_libelle ?? libelleFonction(p.fonction);
}

// Clé sous laquelle le navigateur retient "qui je suis" dans une session
export function cleStockage(code: string): string {
  return `sim-participant-${code}`;
}
