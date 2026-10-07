import type { Scenario } from '../scenario';

/**
 * Scénario n°4 — Chef de dispositif
 * Fête nationale sur les quais de Loire (scénario fictif), deux secteurs, situation à nombreuses victimes.
 * Grille : 60 000 personnes × (0,40 + 0,30 + 0,25) / 1000 = RIS 57 → DPS-GE à 58 intervenants.
 */
export const quatorzeJuilletChefDispositif: Scenario = {
  /* ---------- Bloc 1 : fiche d'identité ---------- */
  id: 'quatorze-juillet-chef-dispositif',
  titre: 'Le 14 Juillet sur les quais : du feu d’artifice à la situation à nombreuses victimes',
  fonction: 'chef_dispositif',
  difficulte: 3,
  dureeMinutes: 50,
  objectifs: [
    'Arbitrer entre deux secteurs et anticiper les pics de fréquentation.',
    'Basculer en situation à nombreuses victimes : sécuriser, alerter, regrouper, compter.',
    'Se placer sous le commandement du COS sans perdre la maîtrise du reste du dispositif.',
    'Employer la cellule LAT et remonter une information structurée jusqu’à la préfecture.',
  ],

  /* ---------- Bloc 2 : ordre de mission ---------- */
  ordreMission: {
    evenement:
      'Fête nationale à Blois (scénario fictif) : concert et feu d’artifice tiré depuis une barge sur la Loire',
    lieu: 'Quais des deux rives de la Loire, de part et d’autre du pont Jacques-Gabriel. PC dispositif en rive droite.',
    horaires: 'Mardi 14 juillet de 20h00 à 1h00. L’exercice débute à 22h40.',
    dimensionnement: {
      effectifPublic: 60000,
      comportementPublic: 'eleve', // public debout, très dense, fin de feu d'artifice
      environnement: 'modere', // espace urbain étendu sur deux rives
      delaiSecoursPublics: 'faible', // centre de secours à moins de 10 minutes
    },
    consignes: [
      'Tu es chef de dispositif : tu commandes les chefs des secteurs Rive droite et Rive gauche, et la cellule LAT du PC.',
      'Tu disposes en propre d’une équipe d’intervention rapide et d’un VPSP de réserve.',
      'Les évacuations se font uniquement à la demande du médecin régulateur du SAMU.',
      'La cellule LAT tient la main courante générale du dispositif et assure les transmissions.',
      'Tu rends compte à la permanence FFSS 41, qui fait le lien avec la préfecture.',
    ],
  },

  /* ---------- Bloc 3 : moyens ---------- */
  moyens: [
    { id: 'secteur-rd', indicatif: 'Secteur Rive droite', type: 'secteur', description: 'Chef de secteur + 3 postes.' },
    { id: 'secteur-rg', indicatif: 'Secteur Rive gauche', type: 'secteur', description: 'Chef de secteur + 2 postes.' },
    {
      id: 'ps-chateau',
      indicatif: 'PS Château',
      sigle: 'PS1',
      type: 'poste',
      description: 'Rive droite, au pied du château.',
      rattachement: 'secteur-rd',
    },
    {
      id: 'ps-pont',
      indicatif: 'PS Pont',
      sigle: 'PS2',
      type: 'poste',
      description: 'Rive droite, à l’entrée du pont Jacques-Gabriel.',
      rattachement: 'secteur-rd',
    },
    {
      id: 'ps-place',
      indicatif: 'PS Place',
      sigle: 'PS3',
      type: 'poste',
      description: 'Rive droite, place du Château.',
      rattachement: 'secteur-rd',
    },
    {
      id: 'ps-quai',
      indicatif: 'PS Quai',
      sigle: 'PS4',
      type: 'poste',
      description: 'Rive gauche, sur le quai.',
      rattachement: 'secteur-rg',
    },
    {
      id: 'ps-parc',
      indicatif: 'PS Parc',
      sigle: 'PS5',
      type: 'poste',
      description: 'Rive gauche, à l’entrée du parc.',
      rattachement: 'secteur-rg',
    },
    {
      id: 'eq-rd',
      indicatif: 'Équipe mobile Rive droite',
      sigle: 'RD',
      type: 'equipe',
      description: 'Équipe mobile du secteur Rive droite.',
      rattachement: 'secteur-rd',
    },
    {
      id: 'eq-rg',
      indicatif: 'Équipe mobile Rive gauche',
      sigle: 'RG',
      type: 'equipe',
      description: 'Équipe mobile du secteur Rive gauche.',
      rattachement: 'secteur-rg',
    },
    {
      id: 'eir',
      indicatif: 'Équipe d’intervention rapide',
      sigle: 'EIR',
      type: 'equipe',
      description: 'Engagée uniquement sur ordre du chef de dispositif. Lot C, DAE, brancards.',
    },
    { id: 'vpsp1', indicatif: 'VPSP 41-1', sigle: 'V1', type: 'vpsp', description: 'Secteur Rive droite.' },
    { id: 'vpsp2', indicatif: 'VPSP 41-2', sigle: 'V2', type: 'vpsp', description: 'Secteur Rive droite.' },
    { id: 'vpsp3', indicatif: 'VPSP 41-3', sigle: 'V3', type: 'vpsp', description: 'Secteur Rive gauche.' },
    {
      id: 'vpsp-res',
      indicatif: 'VPSP de réserve',
      sigle: 'VR',
      type: 'vpsp',
      description: 'Au PC dispositif, engagé uniquement sur ordre du chef de dispositif.',
    },
    {
      id: 'lat',
      indicatif: 'Cellule LAT',
      type: 'lat',
      description: 'Au PC dispositif : main courante générale, transmissions, logistique.',
    },
  ],

  /* ---------- Bloc 4 : rôles joués par l'animateur ---------- */
  acteurs: [
    { id: 'a_rd', nom: 'Chef du secteur Rive droite', type: 'subordonne' },
    { id: 'a_rg', nom: 'Chef du secteur Rive gauche', type: 'subordonne' },
    { id: 'a_lat', nom: 'Cellule LAT (PC dispositif)', type: 'subordonne' },
    { id: 'a_perm', nom: 'Permanence FFSS 41 (autorité d’emploi)', type: 'superieur' },
    { id: 'a_mairie', nom: 'Mairie (organisateur)', type: 'organisateur' },
    { id: 'a_pref', nom: 'Représentant de la préfecture', type: 'autre' },
    { id: 'a_samu', nom: 'Régulation SAMU 41 (15)', type: 'samu' },
    { id: 'a_codis', nom: 'CODIS 41', type: 'pompiers' },
    { id: 'a_cos', nom: 'COS (sapeurs-pompiers)', type: 'pompiers' },
    { id: 'a_public', nom: 'Public / témoins', type: 'temoin' },
  ],

  /* ---------- Bloc 5 : chronologie ---------- */
  chronologie: [
    {
      id: 'i01',
      minute: 0,
      emetteur: 'a_perm',
      type: 'information',
      message:
        'Permanence FFSS 41 à chef de dispositif : il est 22h40, le dispositif est en place : deux secteurs, cinq postes, 58 intervenants. Tenez-nous informés.',
      reactionAttendue:
        'Accuser réception. Appel radio des deux chefs de secteur et de la cellule LAT. Faire ouvrir la main courante générale. Signaler la mise en place aux secours publics.',
    },
    {
      id: 'i02',
      minute: 4,
      emetteur: 'a_rg',
      type: 'message_radio',
      message:
        'Secteur Rive gauche à PC dispositif : trois malaises légers au PS Quai, tout est sous contrôle. Mes deux postes sont opérationnels.',
      victime: 'v1',
      reactionAttendue: 'Accuser réception, consigner. Demander la capacité restante des postes du secteur.',
    },
    {
      id: 'i03',
      minute: 10,
      emetteur: 'a_rd',
      type: 'message_radio',
      message:
        'Secteur Rive droite à PC dispositif : mes deux VPSP sont partis en évacuation (un malaise cardiaque, une fracture de jambe), retour pas avant 40 minutes. Je n’ai plus de moyen d’évacuation et la foule se masse vers le pont. Je demande un renfort.',
      reactionAttendue:
        '(Animateur : passe V1 et V2 en « En évacuation » dans le tableau de situation.) Engager ou prépositionner le VPSP de réserve en rive droite, sans dégarnir la rive gauche. Informer la permanence. Anticiper le pic de foule de la fin du feu.',
    },
    {
      id: 'i04',
      minute: 16,
      emetteur: 'a_mairie',
      type: 'information',
      message:
        'Mairie : la foule est à son maximum, plus de 60 000 personnes sur les quais. Le feu d’artifice sera tiré dans quatre minutes depuis la barge. Le pont Jacques-Gabriel reste ouvert aux piétons.',
      reactionAttendue:
        'Anticiper la sortie du feu : prépositionner l’équipe d’intervention rapide près du pont, rappeler la vigilance aux chefs de secteur, se coordonner avec la préfecture sur la gestion des flux, faire vérifier les transmissions par les LAT.',
    },
    {
      id: 'i05',
      minute: 20,
      emetteur: 'a_pref',
      type: 'information',
      message:
        'Représentant de la préfecture : le feu d’artifice commence. Fin prévue dans quatre minutes, puis ouverture de la circulation piétonne sur tous les ponts.',
      reactionAttendue: 'Consigner. Prévenir les chefs de secteur du moment de la sortie et de l’ouverture des ponts.',
    },
    {
      id: 'i06',
      minute: 24,
      emetteur: 'a_rd',
      type: 'message_radio',
      message:
        'Secteur Rive droite à PC dispositif ! Mouvement de foule sur le pont à la fin du feu, des gens sont tombés, il y a beaucoup de blessés, je n’arrive pas à les compter ! Mes équipes sont débordées.',
      victime: 'v-rouges',
      reactionAttendue:
        'Situation à nombreuses victimes : faire arrêter les flux vers le pont (préfecture, forces de l’ordre), passer sans délai un premier message d’ambiance (lieu, nature, estimation, besoins) au CODIS et au SAMU, engager l’équipe d’intervention rapide, désigner un point de regroupement des victimes, demander un décompte par couleur, informer la permanence, maintenir la rive gauche.',
      siPasDeReaction: {
        delaiMinutes: 1,
        message:
          'Secteur Rive droite à PC dispositif : je répète, nombreuses victimes sur le pont, j’ai besoin d’ordres !',
      },
    },
    {
      id: 'i07',
      minute: 28,
      emetteur: 'a_rd',
      type: 'message_radio',
      message:
        'Secteur Rive droite à PC dispositif : premier décompte : trois rouges, six jaunes, une dizaine de verts. Les rouges sont au pied du pont, côté château.',
      victime: 'v-jaunes',
      reactionAttendue:
        'Transmettre le bilan chiffré par couleurs au CODIS et au SAMU. Affecter les moyens en priorité aux rouges. Faire regrouper les verts. Demander des renforts à la permanence.',
    },
    {
      id: 'i08',
      minute: 30,
      emetteur: 'a_public',
      type: 'evenement',
      message:
        'Une dizaine de personnes choquées, avec des contusions, errent au pied du pont et cherchent leurs proches.',
      victime: 'v-verts',
      reactionAttendue:
        'Faire regrouper les victimes valides au point de regroupement, sous l’encadrement d’un équipier : recensement, soutien psychologique, surveillance.',
    },
    {
      id: 'i09',
      minute: 32,
      emetteur: 'a_codis',
      type: 'message_radio',
      message:
        'CODIS : le plan Nombreuses Victimes est déclenché. Un poste médical avancé va être installé sur la place du Château. Nous demandons l’appui de vos équipes pour le brancardage et l’armement du PMA.',
      reactionAttendue:
        'Proposer les moyens disponibles sans dégarnir la rive gauche, désigner un responsable associatif au PMA, rendre compte à la permanence.',
    },
    {
      id: 'i10',
      minute: 36,
      emetteur: 'a_cos',
      type: 'message_radio',
      message:
        'COS : je prends le commandement des opérations de secours. Mettez vos moyens engagés sur le pont à ma disposition et désignez-moi un interlocuteur unique.',
      reactionAttendue:
        'Se mettre à la disposition du COS, désigner un interlocuteur unique (lui-même ou le chef du secteur Rive droite), faire un point de situation, et garder la maîtrise du DPS sur le reste du site.',
    },
    {
      id: 'i11',
      minute: 40,
      emetteur: 'a_perm',
      type: 'message_radio',
      message:
        'Permanence FFSS 41 à chef de dispositif : la préfecture demande un point de situation. Combien de victimes, combien d’intervenants engagés, quels besoins ?',
      reactionAttendue:
        'Point structuré : victimes par couleur, évacuations, intervenants engagés sur le pont et sur le reste du dispositif, besoins de renfort, prochaines échéances.',
    },
    {
      id: 'i12',
      minute: 44,
      emetteur: 'a_rg',
      type: 'message_radio',
      message:
        'Secteur Rive gauche à PC dispositif : énorme reflux des spectateurs vers le parc, plusieurs malaises, et une personne âgée est tombée dans la cohue. Il ne me reste que le V3. Que fait-on ?',
      victime: 'v-rg',
      reactionAttendue:
        'Garantir la continuité du DPS en rive gauche (ne pas tout transférer sur le pont), renfort ciblé si possible, coordination des flux avec la mairie et la préfecture.',
    },
    {
      id: 'i13',
      minute: 48,
      emetteur: 'a_cos',
      type: 'message_radio',
      message:
        'COS : les trois urgences absolues sont évacuées, le PMA prend en charge les jaunes. Point de fin de phase réflexe : que vous reste-t-il comme moyens disponibles ?',
      reactionAttendue:
        'Donner un état précis des moyens, organiser la relève des équipes engagées et le maintien du DPS jusqu’à la fin de l’événement.',
    },
  ],

  /* ---------- Bloc 6 : fiches victimes ---------- */
  victimes: [
    {
      id: 'v1',
      libelle: 'Malaises légers en rive gauche',
      gravite: 'vert',
      bilan: 'Trois victimes conscientes : malaises liés à la chaleur et à la station debout. Aucune détresse.',
      evolution: [{ apresMinutes: 10, description: 'Toutes ressortent du poste après repos et hydratation.' }],
      conduiteAttendue: 'Gérées par le secteur Rive gauche. Au niveau du dispositif : suivre la charge, consigner.',
    },
    {
      id: 'v-rouges',
      libelle: 'Pont : urgences absolues (rouges)',
      gravite: 'rouge',
      bilan:
        'Trois victimes : une femme de 35 ans en détresse respiratoire (compression thoracique), un homme de 60 ans inconscient (traumatisme crânien), un adolescent de 15 ans en détresse circulatoire (écrasement des membres inférieurs).',
      evolution: [
        {
          apresMinutes: 10,
          description: 'Sans prise en charge rapide, l’état de l’adolescent et de l’homme de 60 ans s’aggrave.',
        },
      ],
      conduiteAttendue:
        'Priorité absolue des moyens. Message d’ambiance, puis bilan chiffré au CODIS et au SAMU. Prise en charge sous l’autorité du COS dès son arrivée.',
    },
    {
      id: 'v-jaunes',
      libelle: 'Pont : urgences relatives (jaunes)',
      gravite: 'jaune',
      bilan: 'Six victimes : fractures de membres, plaies, entorses, une suspicion de fracture du bassin. Conscientes.',
      evolution: [
        { apresMinutes: 15, description: 'Douleurs et refroidissement : besoin de couvertures et d’immobilisations.' },
      ],
      conduiteAttendue: 'Regroupement, immobilisations, couverture, puis orientation vers le PMA.',
    },
    {
      id: 'v-verts',
      libelle: 'Pont : victimes valides (verts)',
      gravite: 'vert',
      bilan: 'Une dizaine de personnes avec contusions et éraflures, très choquées, qui cherchent leurs proches.',
      evolution: [
        { apresMinutes: 10, description: 'Sans encadrement, certaines quittent les lieux sans être recensées.' },
      ],
      conduiteAttendue: 'Regroupement au point de regroupement, recensement, soutien psychologique, surveillance.',
    },
    {
      id: 'v-rg',
      libelle: 'Reflux en rive gauche : malaises et chute',
      gravite: 'jaune',
      bilan:
        'Plusieurs malaises légers, et une femme de 78 ans tombée dans la cohue : douleur à la hanche, impossible de se relever.',
      evolution: [
        { apresMinutes: 10, description: 'La personne âgée a froid et s’inquiète. Les malaises se succèdent.' },
      ],
      conduiteAttendue:
        'Gérés par le secteur Rive gauche, qui doit rester opérationnel malgré la situation sur le pont.',
    },
  ],

  /* ---------- Grille de débriefing ---------- */
  criteres: [
    { id: 'c01', libelle: 'A vérifié les liaisons avec les deux secteurs et la cellule LAT.' },
    { id: 'c02', libelle: 'A arbitré la demande du secteur Rive droite sans dégarnir la rive gauche.' },
    { id: 'c03', libelle: 'A anticipé le pic de foule de la fin du feu d’artifice.' },
    { id: 'c04', libelle: 'A fait sécuriser la zone du pont pour éviter un sur-accident.' },
    { id: 'c05', libelle: 'A transmis un premier message d’ambiance sans délai.', delaiMinutes: 2 },
    {
      id: 'c06',
      libelle: 'A engagé l’équipe d’intervention rapide et désigné un point de regroupement des victimes.',
      delaiMinutes: 3,
    },
    { id: 'c07', libelle: 'A transmis un bilan chiffré par couleurs.' },
    { id: 'c08', libelle: 'A organisé la prise en charge des victimes valides (verts).' },
    { id: 'c09', libelle: 'A répondu à la demande d’appui pour le PMA sans compromettre le reste du dispositif.' },
    { id: 'c10', libelle: 'S’est mis à la disposition du COS et a désigné un interlocuteur unique.' },
    { id: 'c11', libelle: 'A fait un point de situation structuré pour la préfecture.' },
    { id: 'c12', libelle: 'A maintenu la continuité du DPS en rive gauche.' },
    { id: 'c13', libelle: 'A employé la cellule LAT (main courante, transmissions, logistique).' },
  ],
};
