import type { Scenario } from '../scenario';

/**
 * Scénario n°2 — Chef d'équipe
 * Semi-marathon en ville, équipe mobile au ravitaillement du km 15.
 * Grille : 6 000 personnes × (0,35 + 0,30 + 0,25) / 1000 = RIS 5,4 → DPS-PE à 6 intervenants.
 */
export const fouleesLoireChefEquipe: Scenario = {
  /* ---------- Bloc 1 : fiche d'identité ---------- */
  id: 'foulees-loire-chef-equipe',
  titre: 'Les Foulées de la Loire : du coup de chaud au coup de chaleur',
  fonction: 'chef_equipe',
  difficulte: 1,
  dureeMinutes: 30,
  objectifs: [
    'Répartir ses équipiers selon la gravité des victimes, en gardant des moyens disponibles.',
    'Assurer sa sécurité et celle des victimes sur la voie publique.',
    'Transmettre des bilans structurés et rendre compte à son chef de poste.',
    'Reconnaître une détresse vitale et y regrouper ses moyens.',
  ],

  /* ---------- Bloc 2 : ordre de mission ---------- */
  ordreMission: {
    evenement: 'Les Foulées de la Loire (événement fictif) : semi-marathon en centre-ville',
    lieu: 'Ravitaillement du km 15, place du Marché. Le poste de secours est à l’arrivée, à 2 km.',
    horaires: 'Dimanche de 9h00 à 13h00, forte chaleur annoncée. L’exercice débute à 10h40.',
    dimensionnement: {
      effectifPublic: 6000,
      comportementPublic: 'moyen', // public debout et mobile le long du parcours
      environnement: 'modere', // voie publique, parcours étendu
      delaiSecoursPublics: 'faible', // centre de secours à moins de 10 minutes
    },
    consignes: [
      'Tu es chef de l’Équipe 2 : tu commandes le binôme 1 (Léa et Karim) et l’équipier Sam.',
      'Ton équipe dispose d’un sac de premiers secours et d’un DAE.',
      'Liaison radio avec le chef de poste uniquement : c’est lui qui alerte le SAMU.',
      'La course n’est pas interrompue : la sécurité sur la voie de course est ta priorité.',
      'Rends compte au chef de poste de chaque prise en charge.',
    ],
  },

  /* ---------- Bloc 3 : moyens ---------- */
  moyens: [
    {
      id: 'b1',
      indicatif: 'Binôme 1',
      sigle: 'B1',
      type: 'binome',
      description: 'Léa et Karim, avec le sac de premiers secours.',
    },
    {
      id: 'sam',
      indicatif: 'Équipier Sam',
      sigle: 'SAM',
      type: 'equipier',
      description: 'Équipier seul, avec le DAE.',
    },
  ],

  /* ---------- Bloc 4 : rôles joués par l'animateur ---------- */
  acteurs: [
    { id: 'a_b1', nom: 'Binôme 1 (Léa et Karim)', type: 'subordonne' },
    { id: 'a_sam', nom: 'Équipier Sam', type: 'subordonne' },
    { id: 'a_cp', nom: 'Chef de poste (PS Arrivée)', type: 'superieur' },
    { id: 'a_signaleur', nom: 'Signaleur de la course', type: 'organisateur' },
    { id: 'a_public', nom: 'Public / coureurs', type: 'temoin' },
  ],

  /* ---------- Bloc 5 : chronologie ---------- */
  chronologie: [
    {
      id: 'i01',
      minute: 0,
      emetteur: 'a_cp',
      type: 'information',
      message:
        'Chef de poste à Équipe 2 : vous êtes en place au ravitaillement du km 15. Les premiers coureurs arrivent dans 5 minutes. Liaison radio avec moi uniquement, je gère le lien avec le SAMU. Rendez compte de chaque prise en charge.',
      reactionAttendue:
        'Accuser réception. Répartir l’équipe (positions visibles, hors de la voie de course), vérifier que le sac et le DAE sont prêts, rappeler les règles de sécurité sur la voie.',
    },
    {
      id: 'i02',
      minute: 4,
      emetteur: 'a_public',
      type: 'evenement',
      message:
        'Un coureur s’arrête net devant la table de ravitaillement en se tenant le mollet : « J’ai une crampe, je n’arrive plus à avancer ! »',
      victime: 'v1',
      reactionAttendue:
        'Engager un seul équipier (Sam) et garder le binôme disponible. Faire sortir la victime de la voie de course avant tout geste. Demander un bilan.',
    },
    {
      id: 'i03',
      minute: 6,
      emetteur: 'a_sam',
      type: 'message_radio',
      message:
        'Sam à chef d’équipe : coureur de 34 ans, crampe au mollet droit, conscient, pas d’autre plainte, il a bu à chaque ravitaillement. Il veut repartir.',
      victime: 'v1',
      reactionAttendue:
        'Décider de la suite (étirements, hydratation, conseil d’abandon si la crampe persiste). Rendre compte au chef de poste d’une prise en charge sans gravité. Libérer Sam dès que possible.',
    },
    {
      id: 'i04',
      minute: 9,
      emetteur: 'a_public',
      type: 'evenement',
      message:
        'Une coureuse glisse sur des gobelets et chute lourdement juste devant le ravitaillement. D’autres coureurs l’évitent de justesse.',
      victime: 'v2',
      reactionAttendue:
        'Protéger la zone d’abord (faire signaler l’obstacle par le signaleur ou un équipier), puis engager le binôme et dégager la victime de la voie de course. Demander un bilan.',
      siPasDeReaction: {
        delaiMinutes: 1,
        message: 'Le signaleur crie : « Il faut la sortir de la route, un paquet de coureurs arrive ! »',
      },
    },
    {
      id: 'i05',
      minute: 11,
      emetteur: 'a_b1',
      type: 'message_radio',
      message:
        'Binôme 1 à chef d’équipe : femme de 41 ans, plaie superficielle au genou gauche, douleur vive au poignet droit avec une légère déformation. Pas de perte de connaissance. On l’a installée sur le trottoir.',
      victime: 'v2',
      reactionAttendue:
        'Faire immobiliser le poignet et panser le genou. Transmettre un bilan complet au chef de poste et demander l’orientation de la victime (évacuation à prévoir).',
    },
    {
      id: 'i06',
      minute: 13,
      emetteur: 'a_public',
      type: 'evenement',
      message:
        'Un spectateur vous interpelle : « Le coureur au maillot jaune, là-bas, il zigzague ! Il m’a parlé mais il disait n’importe quoi. »',
      victime: 'v3',
      reactionAttendue:
        'Envoyer immédiatement le moyen disponible (Sam). Penser au coup de chaleur d’effort. Faire sortir le coureur de la course et l’installer à l’ombre (square).',
      siPasDeReaction: {
        delaiMinutes: 1,
        message: 'Le coureur au maillot jaune s’appuie contre une barrière, puis glisse doucement au sol.',
      },
    },
    {
      id: 'i07',
      minute: 15,
      emetteur: 'a_sam',
      type: 'message_radio',
      message:
        'Sam à chef d’équipe : homme de 28 ans, très chaud au toucher, peau sèche, confus, il ne sait plus où il est. Pouls à 130, respiration rapide.',
      victime: 'v3',
      reactionAttendue:
        'Reconnaître un coup de chaleur d’effort, donc une urgence. Faire refroidir sans attendre (ombre, déshabiller, mouiller, ventiler). Transmettre un bilan au chef de poste.',
    },
    {
      id: 'i08',
      minute: 17,
      emetteur: 'a_sam',
      type: 'message_radio',
      message: 'Sam à chef d’équipe : il ne répond plus qu’à la douleur, mais il respire. J’ai besoin de renfort !',
      victime: 'v3',
      reactionAttendue:
        'Détresse vitale : regrouper les moyens sur cette victime (laisser la coureuse avec des consignes de surveillance), PLS, refroidissement continu, DAE à proximité. Bilan d’urgence au chef de poste immédiatement.',
    },
    {
      id: 'i09',
      minute: 20,
      emetteur: 'a_cp',
      type: 'message_radio',
      message:
        'Chef de poste à Équipe 2 : SAMU alerté, le SMUR et notre VPSP sont en route vers le km 15, délai 8 minutes. Faites-moi un point de situation.',
      reactionAttendue:
        'Point de situation clair : nombre de victimes et leur état, moyens engagés, gestes en cours, besoin d’un accès pour les véhicules.',
    },
    {
      id: 'i10',
      minute: 24,
      emetteur: 'a_signaleur',
      type: 'message_radio',
      message:
        'Signaleur : l’ambulance et le SMUR sont bloqués au carrefour, le peloton passe en continu ! On fait comment ?',
      reactionAttendue:
        'Organiser l’accès avec le signaleur (couloir de passage, arrêt momentané des coureurs) et envoyer si possible un équipier guider les véhicules. Rendre compte au chef de poste.',
    },
    {
      id: 'i11',
      minute: 28,
      emetteur: 'a_cp',
      type: 'message_radio',
      message:
        'Chef de poste à Équipe 2 : le SMUR est sur place ? Faites-moi un dernier point avant de reprendre votre mission au ravitaillement.',
      reactionAttendue:
        'Transmission au SMUR, compte rendu final au chef de poste, remise en condition du matériel (sac, DAE) avant de reprendre la mission.',
    },
  ],

  /* ---------- Bloc 6 : fiches victimes ---------- */
  victimes: [
    {
      id: 'v1',
      libelle: 'Coureur avec une crampe au ravitaillement',
      age: 34,
      sexe: 'homme',
      gravite: 'vert',
      bilan:
        'Conscient, orienté. Crampe au mollet droit apparue au km 14. A bu à chaque ravitaillement. Pas de douleur thoracique, pas de malaise. Respiration 20/min, pouls 96/min régulier.',
      evolution: [
        {
          apresMinutes: 5,
          description: 'Après étirements et hydratation, la crampe cède. Il souhaite repartir en marchant.',
        },
      ],
      conduiteAttendue:
        'Sortir de la voie de course, étirements, hydratation, conseils. Un seul équipier suffit. Compte rendu au chef de poste.',
    },
    {
      id: 'v2',
      libelle: 'Coureuse tombée devant le ravitaillement',
      age: 41,
      sexe: 'femme',
      gravite: 'jaune',
      bilan:
        'Consciente, orientée. Plaie superficielle au genou gauche, saignement minime. Douleur vive au poignet droit, légère déformation, mobilité des doigts conservée. Pas de choc à la tête. Respiration 18/min, pouls 104/min.',
      evolution: [
        {
          apresMinutes: 10,
          description: 'Douleur stable sous immobilisation. Elle a froid et commence à trembler (couverture).',
        },
      ],
      conduiteAttendue:
        'Sécuriser la zone avant d’intervenir. Immobiliser le poignet, panser le genou, couvrir. Bilan complet au chef de poste, évacuation à organiser.',
    },
    {
      id: 'v3',
      libelle: 'Coureur au maillot jaune qui titube',
      age: 28,
      sexe: 'homme',
      gravite: 'rouge',
      bilan:
        'Confus, désorienté, propos incohérents. Peau très chaude et sèche. Respiration 28/min, pouls 130/min. A couru sans boire depuis le km 10 par forte chaleur.',
      evolution: [
        {
          apresMinutes: 4,
          description:
            'Sans refroidissement : il ne répond plus qu’à la douleur (détresse neurologique). PLS, refroidissement continu.',
        },
        {
          apresMinutes: 4,
          description:
            'Si le refroidissement est commencé tôt : il reste confus mais conscient jusqu’à l’arrivée du SMUR.',
        },
      ],
      conduiteAttendue:
        'Reconnaître le coup de chaleur d’effort. Refroidissement immédiat, regroupement des moyens, PLS si inconscient, DAE à proximité. Bilan d’urgence au chef de poste, guidage et transmission au SMUR.',
    },
  ],

  /* ---------- Grille de débriefing ---------- */
  criteres: [
    { id: 'c01', libelle: 'A réparti son équipe et vérifié que le sac et le DAE étaient prêts.' },
    { id: 'c02', libelle: 'A engagé un seul équipier sur la crampe et gardé des moyens disponibles.' },
    { id: 'c03', libelle: 'A rendu compte au chef de poste de chaque prise en charge.' },
    { id: 'c04', libelle: 'A sécurisé la zone de la chute avant d’intervenir sur la voie de course.' },
    { id: 'c05', libelle: 'A fait immobiliser le poignet et transmis un bilan complet et structuré.' },
    { id: 'c06', libelle: 'A reconnu le coup de chaleur et fait refroidir sans attendre.', delaiMinutes: 2 },
    { id: 'c07', libelle: 'A regroupé ses moyens sur la détresse vitale.', delaiMinutes: 1 },
    { id: 'c08', libelle: 'A transmis un bilan d’urgence au chef de poste.', delaiMinutes: 2 },
    { id: 'c09', libelle: 'A organisé l’accès et le guidage des secours avec le signaleur.' },
    { id: 'c10', libelle: 'A fait un point de situation clair et transmis la victime au SMUR.' },
    { id: 'c11', libelle: 'A remis son matériel en condition avant de reprendre sa mission.' },
  ],
};
