import type { Scenario } from '../scenario';

/**
 * Scénario n°6 — Directeur départemental des secours (DDS)
 * Inspiré des 24 Heures du Mans : chiffres, organisation, lieux et incidents sont FICTIFS.
 * Le DDS commande trois coordinateurs, chacun responsable d'une zone du site.
 * Grille : 250 000 personnes → P = 175 000 ; i = 0,40 + 0,35 + 0,30 = 1,05 → RIS 183,75 → DPS-GE à 184 intervenants.
 */
export const vingtQuatreHeuresDds: Scenario = {
  /* ---------- Bloc 1 : fiche d'identité ---------- */
  id: 'vingt-quatre-heures-dds',
  titre: 'Les 24 Heures : la nuit du directeur des secours',
  fonction: 'dds',
  difficulte: 3,
  dureeMinutes: 60,
  objectifs: [
    'Prendre le commandement d’un dispositif de très grande envergure en cours d’événement.',
    'Raisonner au niveau stratégique : arbitrer entre les zones et employer la réserve à bon escient.',
    'Anticiper un phénomène météo et faire face à une situation à nombreuses victimes.',
    'Connaître les limites du DPS (piste, communication) et s’intégrer au commandement des secours publics.',
    'Gérer la durée : fatigue des intervenants, relève, réouverture du site.',
  ],

  /* ---------- Bloc 2 : ordre de mission ---------- */
  ordreMission: {
    evenement:
      'Course automobile d’endurance de 24 heures (scénario fictif) : circuit, tribunes, village, concerts et campings',
    lieu: 'Circuit et ses abords, en Sarthe. PC du DDS installé à côté du PC de sécurité de la préfecture.',
    horaires: 'Du samedi 16h00 au dimanche 16h00. L’exercice débute à 23h00, à la prise de poste de l’équipe de nuit.',
    dimensionnement: {
      effectifPublic: 250000,
      comportementPublic: 'eleve', // foule festive, alcool, nuit blanche
      environnement: 'moyen', // site très étendu, nuit
      delaiSecoursPublics: 'modere', // accès ralentis par la circulation
    },
    consignes: [
      'Tu es directeur départemental des secours (DDS) : tu commandes les trois coordinateurs de zone, pas leurs équipes.',
      'Tu disposes en propre d’une réserve départementale (une équipe d’intervention rapide et deux VPSP), de la cellule LAT de ton PC et d’un officier de liaison.',
      'La piste et les stands relèvent exclusivement du service médical de la course : le DPS n’y intervient pas.',
      'Seule la préfecture communique sur les victimes et les secours. Aucun intervenant ne s’exprime auprès des médias.',
      'Les évacuations se font uniquement à la demande du médecin régulateur du SAMU.',
      'Tu rends compte à la préfecture (centre opérationnel départemental) et tu conseilles l’organisateur.',
    ],
  },

  /* ---------- Zones de coordination ---------- */
  titreAssociations: 'Zones de coordination',
  associations: [
    {
      id: 'circuit',
      nom: 'Zone 1 · Circuit',
      lettre: '1',
      couleur: '#1c7ed6',
      responsable: 'Coordinateur Circuit',
      zone: 'Tribunes, ligne droite des stands et accès piétons',
      effectif: '46 intervenants : 2 postes, 1 équipe mobile, 1 VPSP',
    },
    {
      id: 'village',
      nom: 'Zone 2 · Village',
      lettre: '2',
      couleur: '#f59f00',
      responsable: 'Coordinateur Village',
      zone: 'Village, écran géant et scène des concerts',
      effectif: '54 intervenants : 2 postes, 2 équipes mobiles, 1 VPSP',
    },
    {
      id: 'campings',
      nom: 'Zone 3 · Campings',
      lettre: '3',
      couleur: '#212529',
      responsable: 'Coordinateur Campings',
      zone: 'Campings Nord, Sud et Est',
      effectif: '62 intervenants : 3 postes, 3 équipes mobiles, 1 VPSP',
    },
  ],

  /* ---------- Bloc 3 : moyens ---------- */
  moyens: [
    {
      id: 'coord-circuit',
      indicatif: 'Coordination Circuit',
      type: 'dispositif',
      association: 'circuit',
      description: 'Coordinateur de la zone 1 et son PC.',
    },
    {
      id: 'coord-village',
      indicatif: 'Coordination Village',
      type: 'dispositif',
      association: 'village',
      description: 'Coordinateur de la zone 2 et son PC.',
    },
    {
      id: 'coord-campings',
      indicatif: 'Coordination Campings',
      type: 'dispositif',
      association: 'campings',
      description: 'Coordinateur de la zone 3 et son PC.',
    },

    /* Zone 1 : Circuit */
    {
      id: 'ps-tribunes',
      indicatif: 'PS Tribunes',
      sigle: 'PS 1A',
      type: 'poste',
      association: 'circuit',
      rattachement: 'coord-circuit',
      description: 'Au pied des tribunes principales.',
    },
    {
      id: 'ps-virage',
      indicatif: 'PS Virage',
      sigle: 'PS 1B',
      type: 'poste',
      association: 'circuit',
      rattachement: 'coord-circuit',
      description: 'À l’extérieur du grand virage, côté spectateurs.',
    },
    {
      id: 'eq-circuit',
      indicatif: 'Équipe Circuit',
      sigle: 'É1',
      type: 'equipe',
      association: 'circuit',
      rattachement: 'coord-circuit',
      description: 'Équipe mobile des zones spectateurs du circuit.',
    },
    {
      id: 'vpsp-circuit',
      indicatif: 'VPSP Circuit',
      sigle: 'V1',
      type: 'vpsp',
      association: 'circuit',
      rattachement: 'coord-circuit',
      description: 'Sur la route d’accès des secours.',
    },

    /* Zone 2 : Village */
    {
      id: 'ps-village',
      indicatif: 'PS Village',
      sigle: 'PS 2A',
      type: 'poste',
      association: 'village',
      rattachement: 'coord-village',
      description: 'À l’entrée du village.',
    },
    {
      id: 'ps-concerts',
      indicatif: 'PS Concerts',
      sigle: 'PS 2B',
      type: 'poste',
      association: 'village',
      rattachement: 'coord-village',
      description: 'En arrière de la scène des concerts.',
    },
    {
      id: 'eq-village-a',
      indicatif: 'Équipe Village A',
      sigle: 'É2A',
      type: 'equipe',
      association: 'village',
      rattachement: 'coord-village',
      description: 'Équipe mobile du village.',
    },
    {
      id: 'eq-village-b',
      indicatif: 'Équipe Village B',
      sigle: 'É2B',
      type: 'equipe',
      association: 'village',
      rattachement: 'coord-village',
      description: 'Équipe mobile devant l’écran géant et la scène.',
    },
    {
      id: 'vpsp-village',
      indicatif: 'VPSP Village',
      sigle: 'V2',
      type: 'vpsp',
      association: 'village',
      rattachement: 'coord-village',
      description: 'En bordure du village.',
    },

    /* Zone 3 : Campings */
    {
      id: 'ps-nord',
      indicatif: 'PS Camping Nord',
      sigle: 'PS 3A',
      type: 'poste',
      association: 'campings',
      rattachement: 'coord-campings',
    },
    {
      id: 'ps-sud',
      indicatif: 'PS Camping Sud',
      sigle: 'PS 3B',
      type: 'poste',
      association: 'campings',
      rattachement: 'coord-campings',
    },
    {
      id: 'ps-est',
      indicatif: 'PS Camping Est',
      sigle: 'PS 3C',
      type: 'poste',
      association: 'campings',
      rattachement: 'coord-campings',
    },
    {
      id: 'eq-nord',
      indicatif: 'Équipe Camping Nord',
      sigle: 'É3N',
      type: 'equipe',
      association: 'campings',
      rattachement: 'coord-campings',
    },
    {
      id: 'eq-sud',
      indicatif: 'Équipe Camping Sud',
      sigle: 'É3S',
      type: 'equipe',
      association: 'campings',
      rattachement: 'coord-campings',
    },
    {
      id: 'eq-est',
      indicatif: 'Équipe Camping Est',
      sigle: 'É3E',
      type: 'equipe',
      association: 'campings',
      rattachement: 'coord-campings',
    },
    {
      id: 'vpsp-campings',
      indicatif: 'VPSP Campings',
      sigle: 'V3',
      type: 'vpsp',
      association: 'campings',
      rattachement: 'coord-campings',
      description: 'Entre les campings Nord et Sud.',
    },

    /* Moyens propres du DDS */
    {
      id: 'eir',
      indicatif: 'Équipe d’intervention rapide',
      sigle: 'EIR',
      type: 'equipe',
      description: 'Réserve départementale, au PC du DDS. Engagée uniquement sur ordre du DDS.',
    },
    {
      id: 'vpsp-r1',
      indicatif: 'VPSP réserve 1',
      sigle: 'VR1',
      type: 'vpsp',
      description: 'Réserve départementale, au PC du DDS.',
    },
    {
      id: 'vpsp-r2',
      indicatif: 'VPSP réserve 2',
      sigle: 'VR2',
      type: 'vpsp',
      description: 'Réserve départementale, au PC du DDS.',
    },
    {
      id: 'liaison',
      indicatif: 'Officier de liaison',
      sigle: 'OL',
      type: 'equipier',
      description: 'Cadre du DDS, à placer auprès du COS ou du PC de la préfecture.',
    },
    {
      id: 'lat',
      indicatif: 'Cellule LAT du PC',
      type: 'lat',
      description: 'Main courante générale, transmissions avec les trois coordinateurs, logistique.',
    },
  ],

  /* ---------- Bloc 4 : rôles joués par l'animateur ---------- */
  acteurs: [
    { id: 'a_c1', nom: 'Coordinateur Circuit (zone 1)', type: 'subordonne' },
    { id: 'a_c2', nom: 'Coordinateur Village (zone 2)', type: 'subordonne' },
    { id: 'a_c3', nom: 'Coordinateur Campings (zone 3)', type: 'subordonne' },
    { id: 'a_lat', nom: 'Cellule LAT (PC du DDS)', type: 'subordonne' },
    { id: 'a_dds_jour', nom: 'DDS de l’équipe de jour', type: 'autre' },
    { id: 'a_pref', nom: 'Préfecture (centre opérationnel départemental)', type: 'autre' },
    { id: 'a_orga', nom: 'Organisateur (PC de l’événement)', type: 'organisateur' },
    { id: 'a_samu', nom: 'Régulation SAMU 72 (15)', type: 'samu' },
    { id: 'a_codis', nom: 'CODIS 72', type: 'pompiers' },
    { id: 'a_cos', nom: 'COS (sapeurs-pompiers)', type: 'pompiers' },
    { id: 'a_presse', nom: 'Journaliste', type: 'temoin' },
  ],

  /* ---------- Bloc 5 : chronologie ---------- */
  chronologie: [
    {
      id: 'i01',
      minute: 0,
      emetteur: 'a_dds_jour',
      type: 'information',
      message:
        'DDS de jour au DDS de nuit : il est 23h00, je te passe la main. 214 prises en charge depuis le départ, 19 évacuations. Les campings chauffent depuis 21h00. Les équipes de jour sont relevées, mais une partie du Village est en poste depuis 14h00. Bon courage.',
      reactionAttendue:
        'Prendre le commandement de façon formelle : appel des trois coordinateurs et de la LAT, liaison avec la préfecture et l’organisateur, état des moyens par zone, priorités de la nuit annoncées. Relever le point de fatigue du Village pour plus tard.',
      siPasDeReaction: {
        delaiMinutes: 3,
        message: 'Cellule LAT au DDS : les trois coordinateurs attendent ton premier appel radio.',
      },
    },
    {
      id: 'i02',
      minute: 5,
      emetteur: 'a_c3',
      type: 'message_radio',
      message:
        'Coordinateur Campings au DDS : mes trois postes sont saturés, surtout au camping Sud. Alcoolisations, malaises, petites plaies : quinze victimes en attente. Je demande la réserve.',
      victime: 'v1',
      reactionAttendue:
        'Arbitrer au niveau du dispositif : demander les capacités des autres zones, ne pas vider la réserve dès 23h05 (la nuit est longue), proposer un renfort ciblé (un VPSP de réserve, ou une équipe d’une zone calme), faire consigner la décision.',
    },
    {
      id: 'i03',
      minute: 10,
      emetteur: 'a_pref',
      type: 'information',
      message:
        'Préfecture : Météo-France place le département en vigilance orange orages. Arrivée de la cellule orageuse sur le site estimée vers 23h40 : fortes rafales, grêle, foudre.',
      reactionAttendue:
        'Anticiper : prévenir les trois coordinateurs, faire préparer la mise à l’abri (postes, véhicules, victimes en soins), demander à l’organisateur ses mesures (écran géant, concerts, structures), prépositionner la réserve, fixer avec la préfecture le circuit de décision.',
      siPasDeReaction: {
        delaiMinutes: 4,
        message: 'Préfecture : quelles mesures prenez-vous pour vos dispositifs avant l’orage ?',
      },
    },
    {
      id: 'i04',
      minute: 15,
      emetteur: 'a_c1',
      type: 'message_radio',
      message:
        'Coordinateur Circuit au DDS : une voiture vient de sortir violemment de la piste au grand virage, le pilote ne sort pas du véhicule. Mon équipe Circuit est à cinquante mètres, je l’envoie ?',
      reactionAttendue:
        'Refuser l’engagement sur la piste : elle relève exclusivement du service médical de la course. L’équipe reste côté spectateurs, prête à prendre en charge d’éventuels spectateurs choqués ou blessés. Faire informer l’organisateur.',
      siPasDeReaction: {
        delaiMinutes: 1,
        message: 'Coordinateur Circuit au DDS : j’attends ton ordre, mon équipe veut y aller !',
      },
    },
    {
      id: 'i05',
      minute: 20,
      emetteur: 'a_c3',
      type: 'message_radio',
      message:
        'Coordinateur Campings au DDS ! Feu au camping Est : une tente et un véhicule en flammes, ça se propage aux tentes voisines. Trois brûlés, dont un grave. Les campeurs paniquent.',
      victime: 'v2',
      reactionAttendue:
        'Faire alerter immédiatement le CODIS et le SAMU, faire éloigner le public et les intervenants (risque d’explosion du véhicule), engager les moyens adaptés, faire guider les sapeurs-pompiers, prévenir la préfecture et l’organisateur.',
      siPasDeReaction: {
        delaiMinutes: 1,
        message: 'Coordinateur Campings au DDS : je répète, feu et brûlés au camping Est, j’ai besoin de toi !',
      },
    },
    {
      id: 'i06',
      minute: 26,
      emetteur: 'a_c2',
      type: 'message_radio',
      message:
        'Coordinateur Village au DDS !! L’orage est là, une rafale a fait tomber l’écran géant sur la foule ! Il y a des gens dessous, beaucoup de blessés, c’est la panique !',
      victime: 'v3',
      reactionAttendue:
        'Situation à nombreuses victimes : message d’ambiance immédiat au CODIS et au SAMU, sécurisation (structure, foudre, mouvement de foule), engagement de la réserve, désignation d’un point de regroupement, information de la préfecture. Garder les zones Circuit et Campings en capacité.',
      siPasDeReaction: {
        delaiMinutes: 1,
        message: 'Coordinateur Village au DDS : nombreuses victimes sous l’écran, j’ai besoin d’ordres maintenant !',
      },
    },
    {
      id: 'i07',
      minute: 28,
      emetteur: 'a_c2',
      type: 'message_radio',
      message:
        'Coordinateur Village au DDS : premier décompte : quatre victimes graves sous la structure, une douzaine de blessés légers à modérés, et beaucoup de personnes choquées. Mes deux postes sont pleins.',
      victime: 'v4',
      reactionAttendue:
        'Transmettre le décompte par couleurs au CODIS et au SAMU, demander les renforts nécessaires, organiser le regroupement des victimes légères, maintenir la main courante.',
    },
    {
      id: 'i08',
      minute: 31,
      emetteur: 'a_cos',
      type: 'message_radio',
      message:
        'COS : je prends le commandement des opérations de secours sur le village. Un poste médical avancé va être installé sur le parking. J’ai besoin d’un interlocuteur unique du dispositif à mes côtés.',
      reactionAttendue:
        'Se placer sous l’autorité du COS pour le village : envoyer l’officier de liaison auprès de lui, mettre les moyens engagés à sa disposition, et garder soi-même le commandement des zones Circuit et Campings.',
    },
    {
      id: 'i09',
      minute: 35,
      emetteur: 'a_presse',
      type: 'message_radio',
      message:
        'Un journaliste se présente à l’entrée de ton PC : « Vous êtes le responsable des secours ? Combien de morts et de blessés ? C’est la faute de l’organisateur ? »',
      reactionAttendue:
        'Ne donner aucun chiffre ni avis : renvoyer poliment vers la préfecture, seule habilitée à communiquer. Faire consigner la demande et prévenir la préfecture. Rappeler la consigne aux coordinateurs.',
    },
    {
      id: 'i10',
      minute: 40,
      emetteur: 'a_pref',
      type: 'message_radio',
      message:
        'Préfecture (COD) au DDS : faites-nous un point de situation complet. Victimes par catégorie, moyens engagés, ce qu’il vous reste, et vos besoins de renforts pour la nuit.',
      reactionAttendue:
        'Point consolidé et structuré : situation par zone, victimes par couleur, évacuations, moyens engagés et disponibles, demande argumentée de renforts (associations des départements voisins), prochaines échéances (fin de l’orage, concerts, aube).',
    },
    {
      id: 'i11',
      minute: 46,
      emetteur: 'a_c2',
      type: 'message_radio',
      message:
        'Coordinateur Village au DDS : une de mes équipières vient de faire un malaise d’épuisement au PMA. Mes équipes sont en poste depuis 14h00, ils ne tiennent plus debout.',
      victime: 'v5',
      reactionAttendue:
        'Prendre soin des intervenants : prise en charge de l’équipière, retrait progressif des équipes les plus anciennes, relève par la réserve ou par des renforts, temps de repos organisé. La sécurité des intervenants fait partie de la mission.',
    },
    {
      id: 'i12',
      minute: 52,
      emetteur: 'a_orga',
      type: 'message_radio',
      message:
        'Organisateur au DDS : l’orage est passé. Nous voulons rouvrir le village et relancer les concerts dans un quart d’heure. Vous êtes d’accord ?',
      reactionAttendue:
        'Donner un avis argumenté, sans décider à la place de l’organisateur et de la préfecture : sécurité des structures, emprise du PMA et des secours publics, capacités de secours réellement disponibles. Proposer des conditions (réouverture partielle, délai) et rendre compte à la préfecture.',
    },
    {
      id: 'i13',
      minute: 58,
      emetteur: 'a_lat',
      type: 'information',
      message:
        'Cellule LAT au DDS : il est minuit. La préfecture demande ton compte rendu écrit de la phase, et le DDS du matin attend tes consignes pour la relève de 6h00.',
      reactionAttendue:
        'Compte rendu structuré : chronologie des événements, bilans, moyens, décisions prises et en attente (renforts, réouverture), état de fatigue des équipes, points de vigilance pour la fin de nuit et la relève.',
    },
  ],

  /* ---------- Bloc 6 : fiches victimes ---------- */
  victimes: [
    {
      id: 'v1',
      libelle: 'Saturation des postes des campings',
      gravite: 'vert',
      bilan:
        'Une quinzaine de victimes en attente : alcoolisations, malaises, petites plaies, entorses. Aucune détresse, mais deux personnes très alcoolisées à surveiller.',
      evolution: [
        {
          apresMinutes: 15,
          description: 'Sans renfort, l’attente s’allonge et une personne alcoolisée devient somnolente.',
        },
      ],
      conduiteAttendue: 'Gérée par la zone Campings. Au niveau du DDS : renfort mesuré, sans engager toute la réserve.',
    },
    {
      id: 'v2',
      libelle: 'Brûlés de l’incendie du camping Est',
      gravite: 'rouge',
      bilan:
        'Trois victimes : un homme de 28 ans brûlé au visage, au thorax et aux bras (environ 20 %), conscient, très douloureux, voix rauque. Deux autres avec des brûlures des mains et une inhalation de fumée légère.',
      evolution: [
        {
          apresMinutes: 8,
          description: 'Le grand brûlé présente une gêne respiratoire croissante (brûlure des voies aériennes).',
        },
      ],
      conduiteAttendue:
        'Mise à l’écart du feu, refroidissement des brûlures, surveillance respiratoire, bilan au SAMU, évacuation sur décision du régulateur.',
    },
    {
      id: 'v3',
      libelle: 'Effondrement de l’écran géant : victimes graves',
      gravite: 'rouge',
      bilan:
        'Quatre victimes graves : deux personnes coincées sous la structure (écrasement des membres inférieurs), un homme inconscient (traumatisme crânien), une femme en détresse respiratoire (traumatisme du thorax).',
      evolution: [
        {
          apresMinutes: 10,
          description: 'Sans prise en charge, l’état des victimes coincées et de l’homme inconscient s’aggrave.',
        },
      ],
      conduiteAttendue:
        'Message d’ambiance immédiat, sécurisation, priorité des moyens, puis prise en charge sous l’autorité du COS. Désincarcération par les sapeurs-pompiers.',
    },
    {
      id: 'v4',
      libelle: 'Écran géant : blessés légers et impliqués',
      gravite: 'jaune',
      bilan:
        'Une douzaine de blessés (fractures, plaies, contusions) et de nombreuses personnes choquées, trempées par l’orage.',
      evolution: [
        {
          apresMinutes: 15,
          description:
            'Refroidissement et détresse psychologique : certaines victimes quittent les lieux sans être recensées.',
        },
      ],
      conduiteAttendue: 'Point de regroupement, recensement, mise à l’abri, couverture, puis orientation vers le PMA.',
    },
    {
      id: 'v5',
      libelle: 'Équipière en malaise d’épuisement',
      age: 34,
      sexe: 'femme',
      gravite: 'vert',
      bilan:
        'Équipière de 34 ans, en poste depuis 14h00. Malaise sans perte de connaissance, pâleur, n’a pas mangé depuis midi. Se rétablit au repos.',
      evolution: [{ apresMinutes: 10, description: 'Récupère après repos, collation et boisson chaude.' }],
      conduiteAttendue:
        'Prise en charge comme toute victime, retrait de la mission, et réflexion immédiate sur la fatigue de toutes les équipes.',
    },
  ],

  /* ---------- Grille de débriefing ---------- */
  criteres: [
    {
      id: 'c01',
      libelle: 'A pris le commandement de façon formelle (liaisons, état des moyens, priorités de la nuit).',
    },
    { id: 'c02', libelle: 'A arbitré la demande des Campings sans épuiser la réserve.' },
    { id: 'c03', libelle: 'A anticipé l’orage : consignes aux zones, lien avec l’organisateur et la préfecture.' },
    {
      id: 'c04',
      libelle: 'A refusé l’engagement sur la piste et rappelé le rôle du service médical de la course.',
      delaiMinutes: 1,
    },
    {
      id: 'c05',
      libelle: 'A fait alerter les secours publics et éloigner le public lors de l’incendie.',
      delaiMinutes: 2,
    },
    {
      id: 'c06',
      libelle: 'A transmis un premier message d’ambiance après l’effondrement de l’écran.',
      delaiMinutes: 2,
    },
    { id: 'c07', libelle: 'A engagé la réserve et organisé le regroupement des victimes au village.' },
    { id: 'c08', libelle: 'A maintenu la capacité de secours des zones Circuit et Campings.' },
    { id: 'c09', libelle: 'A placé l’officier de liaison auprès du COS et s’est intégré à son commandement.' },
    { id: 'c10', libelle: 'N’a donné aucune information au journaliste et l’a renvoyé vers la préfecture.' },
    { id: 'c11', libelle: 'A fait un point de situation consolidé avec une demande de renforts argumentée.' },
    { id: 'c12', libelle: 'A pris en compte la fatigue des intervenants et organisé leur relève.' },
    { id: 'c13', libelle: 'A donné un avis argumenté sur la réouverture du village.' },
    { id: 'c14', libelle: 'A rédigé un compte rendu complet pour la préfecture et la relève.' },
  ],
};
