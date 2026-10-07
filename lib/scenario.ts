/**
 * Format d'un scénario d'exercice.
 * Chaque scénario suit exactement cette structure en 6 blocs.
 */
import type { Dimensionnement } from './dimensionnement';
import type { Fonction } from './types';

/* ---------- Bloc 1 : fiche d'identité (directement dans Scenario) ---------- */

export type Difficulte = 1 | 2 | 3;

export const LIBELLES_DIFFICULTE: Record<Difficulte, string> = {
  1: 'Découverte',
  2: 'Intermédiaire',
  3: 'Confirmé',
};

/* ---------- Bloc 2 : ordre de mission ---------- */

export type OrdreMission = {
  /** Ex. : « Fête votive de Saint-Gervais » */
  evenement: string;
  lieu: string;
  /** Ex. : « Samedi 14h00 – 23h00 » */
  horaires: string;
  /** Données de la grille d'évaluation des risques */
  dimensionnement: Dimensionnement;
  /** Consignes particulières données au responsable */
  consignes: string[];
};

/* ---------- Bloc 3 : moyens ---------- */

export type TypeMoyen =
  'dispositif' | 'secteur' | 'poste' | 'equipe' | 'binome' | 'equipier' | 'vpsp' | 'lat' | 'autre';

export const LIBELLES_TYPE_MOYEN: Record<TypeMoyen, string> = {
  dispositif: 'Dispositif',
  secteur: 'Secteur',
  poste: 'Poste de secours',
  equipe: 'Équipe',
  binome: 'Binôme',
  equipier: 'Équipier',
  vpsp: 'VPSP',
  lat: 'LAT',
  autre: 'Autre',
};

export type Moyen = {
  /** Identifiant unique dans le scénario, ex. « eq2 » */
  id: string;
  /** Indicatif radio, ex. « Équipe 2 » */
  indicatif: string;
  type: TypeMoyen;
  /** Ex. : « 1 chef d'équipe + 3 équipiers, lot C » */
  description?: string;
  /** id du moyen auquel celui-ci est rattaché (ex. une équipe rattachée à un poste) */
  rattachement?: string;
  /** Nom court affiché sur la carte (ex. « B1 », « SAM ») ; calculé automatiquement s'il est absent */
  sigle?: string;
  /** id de l'association à laquelle appartient le moyen (scénarios inter-associatifs) ; vide = moyen commun */
  association?: string;
};

/* ---------- Associations (scénarios inter-associatifs, facultatif) ---------- */

export type Association = {
  /** Identifiant unique dans le scénario, ex. « alpha » */
  id: string;
  /** Ex. : « Association Alpha » */
  nom: string;
  /** Lettre affichée dans la pastille de la carte, ex. « A » */
  lettre: string;
  /** Couleur de l'association sur la carte et dans les listes (format #rrggbb) */
  couleur: string;
  /** Ex. : « Chef de dispositif Alpha » */
  responsable: string;
  /** Zone tenue par l'association, ex. « Grand Bayonne et place de la Liberté » */
  zone: string;
  /** Ex. : « 48 intervenants, 2 postes, 2 équipes mobiles, 1 VPSP » */
  effectif?: string;
};

/* ---------- Bloc 4 : rôles joués par l'animateur ---------- */

export type TypeActeur = 'subordonne' | 'superieur' | 'organisateur' | 'samu' | 'pompiers' | 'temoin' | 'autre';

export const LIBELLES_TYPE_ACTEUR: Record<TypeActeur, string> = {
  subordonne: 'Subordonné',
  superieur: 'Échelon supérieur',
  organisateur: 'Organisateur',
  samu: 'SAMU',
  pompiers: 'Sapeurs-pompiers',
  temoin: 'Témoin / public',
  autre: 'Autre',
};

export type Acteur = {
  id: string;
  /** Ex. : « Équipe 2 », « Régulation SAMU 41 », « M. Martin, organisateur » */
  nom: string;
  type: TypeActeur;
};

/* ---------- Bloc 6 : fiches victimes ---------- */

export type CouleurReperage = 'vert' | 'jaune' | 'rouge' | 'noir';

export type EvolutionVictime = {
  /** Minutes après la découverte de la victime */
  apresMinutes: number;
  /** Ce qui se passe si rien n'est fait (ou ce qui évolue naturellement) */
  description: string;
};

export type Victime = {
  id: string;
  /** Ex. : « Homme au sol près de la buvette » */
  libelle: string;
  age?: number;
  sexe?: 'homme' | 'femme';
  gravite: CouleurReperage;
  /** Bilan à donner quand l'équipe le demande (logique des 4 regards du PSE) */
  bilan: string;
  evolution: EvolutionVictime[];
  /** Ce qu'on attend de la chaîne de commandement pour cette victime */
  conduiteAttendue: string;
};

/* ---------- Bloc 5 : chronologie des événements ---------- */

export type TypeInjection = 'message_radio' | 'evenement' | 'information';

export type SiPasDeReaction = {
  /** Délai en minutes après l'envoi du message */
  delaiMinutes: number;
  /** Message à envoyer si le stagiaire n'a pas réagi */
  message: string;
};

export type Injection = {
  id: string;
  /** Moment prévu, en minutes depuis le début de l'exercice (T+) */
  minute: number;
  /** id de l'acteur qui parle */
  emetteur: string;
  type: TypeInjection;
  /** Le texte envoyé au stagiaire */
  message: string;
  /** id de la victime concernée, le cas échéant */
  victime?: string;
  /** Ce qu'on attend du stagiaire (visible uniquement par l'animateur) */
  reactionAttendue?: string;
  /** Relance à prévoir si le stagiaire ne réagit pas */
  siPasDeReaction?: SiPasDeReaction;
};

/* ---------- Grille de débriefing ---------- */

export type Critere = {
  id: string;
  /** Ex. : « A alerté le SAMU pour la victime en détresse vitale » */
  libelle: string;
  /** Délai attendu en minutes, le cas échéant */
  delaiMinutes?: number;
};

/* ---------- Plan schématique du site (facultatif) ---------- */

/** Coordonnées sur le plan, en « points » : (0, 0) est le coin en haut à gauche. */
export type Position = { x: number; y: number };

export type StyleZone =
  'herbe' | 'terrain' | 'batiment' | 'route' | 'parking' | 'attraction' | 'scene' | 'danger' | 'eau';

type ZoneCommune = {
  id: string;
  libelle?: string;
  style: StyleZone;
  /** Où écrire le nom de la zone (au centre par défaut) */
  libelleEn?: 'centre' | 'haut';
  /** Position horizontale du nom, si le centre est masqué (ex. un pont qui traverse un quai) */
  libelleX?: number;
};

export type ZonePlan =
  | (ZoneCommune & { forme: 'rect'; x: number; y: number; largeur: number; hauteur: number })
  | (ZoneCommune & { forme: 'cercle'; x: number; y: number; rayon: number });

export type Repere = {
  id: string;
  libelle: string;
  position: Position;
};

/* ---------- Scénographie de la carte : intervenants extérieurs animés ---------- */

export type TypeFigurant = 'police' | 'organisateur' | 'vsav' | 'smur' | 'cos' | 'autre';

/** Intervenant extérieur visible sur la carte (non commandé par le stagiaire) */
export type Figurant = {
  id: string;
  /** Texte court affiché sur la carte, ex. « POLICE » */
  libelle: string;
  /** Nom complet, ex. « Forces de l’ordre » */
  nom: string;
  type: TypeFigurant;
};

/** Un lieu sur la carte : une position, ou un repère, une victime ou un moyen (avec un petit décalage éventuel) */
export type Cible =
  | { position: Position }
  | { repere: string; decalage?: Position }
  | { victime: string; decalage?: Position }
  | { moyen: string; decalage?: Position };

/**
 * Moment du déclenchement, par rapport à un message de la chronologie :
 * - décalage positif ou nul : après l'ENVOI réel du message ;
 * - décalage négatif : avant l'heure PRÉVUE du message au chronomètre (ou dès son envoi s'il part plus tôt).
 */
export type Declencheur = { injection: string; decalageSecondes: number };

export type ActionCarte =
  | { type: 'arriver'; figurant: string; depuis: Cible; vers: Cible; dureeSecondes: number }
  | { type: 'aller'; figurant: string; vers: Cible; dureeSecondes: number }
  | { type: 'partir'; figurant: string; vers: Cible; dureeSecondes: number }
  | { type: 'feu_artifice'; zone: string; dureeSecondes: number };

export type EtapeCarte = {
  id: string;
  /** Description pour l'animateur, ex. « Les forces de l’ordre arrivent à la buvette » */
  libelle: string;
  declencheur: Declencheur;
  action: ActionCarte;
};

export type PlanScenario = {
  /** Taille du plan en points (le plan s'adapte ensuite à l'écran) */
  largeur: number;
  hauteur: number;
  zones: ZonePlan[];
  /** Points de repère fixes : entrées, accès… */
  reperes: Repere[];
  /** Position de base de chaque moyen (clé = id du moyen) */
  positionsMoyens: Record<string, Position>;
  /** Lieu de chaque victime (clé = id de la victime) */
  positionsVictimes: Record<string, Position>;
  /** Où se placent les moyens partis en évacuation */
  pointEvacuation: Position;
  /** Centre hospitalier vers lequel partent les évacuations (en bord de carte) */
  hopital?: { libelle: string; position: Position };
  /** Intervenants extérieurs animés sur la carte */
  figurants?: Figurant[];
  /** Déroulé des animations de la carte */
  etapes?: EtapeCarte[];
};

/* ---------- Le scénario complet ---------- */

export type Scenario = {
  /* Bloc 1 : fiche d'identité */
  id: string;
  titre: string;
  fonction: Fonction;
  difficulte: Difficulte;
  dureeMinutes: number;
  objectifs: string[];

  /* Bloc 2 */
  ordreMission: OrdreMission;
  /* Bloc 3 */
  moyens: Moyen[];
  /* Bloc 4 */
  acteurs: Acteur[];
  /* Bloc 5 */
  chronologie: Injection[];
  /* Bloc 6 */
  victimes: Victime[];

  /* Débriefing */
  criteres: Critere[];

  /* Associations engagées (scénarios inter-associatifs, facultatif) */
  associations?: Association[];
  /** Titre de la liste des groupes dans l'ordre de mission (« Associations engagées » par défaut, ex. « Zones de coordination ») */
  titreAssociations?: string;

  /* Plan schématique du site (facultatif) */
  plan?: PlanScenario;
};
