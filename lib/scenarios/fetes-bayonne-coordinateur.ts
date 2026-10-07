import type { Scenario } from '../scenario';

/**
 * Scénario n°5 — Coordinateur inter-associatif
 * Inspiré des Fêtes de Bayonne : chiffres, organisation, associations et incidents sont FICTIFS.
 * Trois associations agréées tiennent chacune un dispositif ; le coordinateur les fait travailler ensemble.
 * Grille : 120 000 personnes → P = 110 000 ; i = 0,40 + 0,40 + 0,30 = 1,10 → RIS 121 → DPS-GE à 122 intervenants.
 */
export const fetesBayonneCoordinateur: Scenario = {
  /* ---------- Bloc 1 : fiche d'identité ---------- */
  id: 'fetes-bayonne-coordinateur',
  titre: 'Les Fêtes de Bayonne : trois associations, un seul dispositif',
  fonction: 'coordinateur_inter_associatif',
  difficulte: 3,
  dureeMinutes: 50,
  objectifs: [
    'Faire travailler ensemble trois associations aux habitudes différentes, sur un canal commun.',
    'Arbitrer les demandes entre associations et faire respecter la chaîne de commandement.',
    'Garder la vue d’ensemble pendant des incidents simultanés (noyade, rixe, colis suspect).',
    'Maintenir les liaisons quand une association devient injoignable.',
    'Rendre compte au DDS et transmettre la situation à la relève.',
  ],

  /* ---------- Bloc 2 : ordre de mission ---------- */
  ordreMission: {
    evenement: 'Soirée d’ouverture des Fêtes de Bayonne (scénario fictif) : cérémonie au balcon de l’hôtel de ville',
    lieu: 'Grand Bayonne, Petit Bayonne et quais de l’Adour et de la Nive. PC de sécurité commun en rive droite de la Nive.',
    horaires: 'Mercredi de 18h00 à 2h00. L’exercice débute à 21h45, la cérémonie d’ouverture a lieu à 22h00.',
    dimensionnement: {
      effectifPublic: 120000,
      comportementPublic: 'eleve', // foule très dense, alcool, ambiance festive toute la nuit
      environnement: 'eleve', // ruelles étroites, deux cours d'eau, nuit
      delaiSecoursPublics: 'modere', // accès des engins ralenti par la foule
    },
    consignes: [
      'Tu es coordinateur inter-associatif : tu commandes les chefs de dispositif des trois associations, pas leurs équipes directement.',
      'Chaque association tient sa zone avec ses propres moyens. Tout renfort d’une association vers une autre passe par toi.',
      'Le canal radio commun (canal 4) relie le coordinateur et les trois chefs de dispositif ; chaque association garde son canal interne.',
      'Tu disposes en propre d’une équipe de réserve inter-associative et de la cellule LAT du PC de sécurité.',
      'Les sauvetages aquatiques sont de la compétence des sapeurs-pompiers : les sauveteurs de l’association Charlie n’interviennent qu’en appui et en sécurité.',
      'Les évacuations se font uniquement à la demande du médecin régulateur du SAMU.',
      'Tu rends compte au directeur départemental des secours (DDS).',
    ],
  },

  /* ---------- Associations ---------- */
  associations: [
    {
      id: 'alpha',
      nom: 'Association Alpha',
      lettre: 'A',
      couleur: '#1c7ed6',
      responsable: 'Chef de dispositif Alpha',
      zone: 'Grand Bayonne : place de la Liberté, hôtel de ville et cathédrale',
      effectif: '48 intervenants : 2 postes, 2 équipes mobiles, 1 VPSP',
    },
    {
      id: 'bravo',
      nom: 'Association Bravo',
      lettre: 'B',
      couleur: '#f59f00',
      responsable: 'Chef de dispositif Bravo',
      zone: 'Petit Bayonne : ruelles, bars et musée',
      effectif: '40 intervenants : 2 postes, 2 équipes mobiles, 1 VPSP',
    },
    {
      id: 'charlie',
      nom: 'Association Charlie',
      lettre: 'C',
      couleur: '#212529',
      responsable: 'Chef de dispositif Charlie',
      zone: 'Quais de l’Adour et de la Nive',
      effectif: '34 intervenants dont 8 sauveteurs aquatiques : 2 postes, 1 équipe mobile, 1 équipe nautique, 1 VPSP',
    },
  ],

  /* ---------- Bloc 3 : moyens ---------- */
  moyens: [
    {
      id: 'dps-alpha',
      indicatif: 'Dispositif Alpha',
      type: 'dispositif',
      association: 'alpha',
      description: 'Chef de dispositif Alpha et son PC, place de la Liberté.',
    },
    {
      id: 'dps-bravo',
      indicatif: 'Dispositif Bravo',
      type: 'dispositif',
      association: 'bravo',
      description: 'Chef de dispositif Bravo et son PC, Petit Bayonne.',
    },
    {
      id: 'dps-charlie',
      indicatif: 'Dispositif Charlie',
      type: 'dispositif',
      association: 'charlie',
      description: 'Chef de dispositif Charlie et son PC, quai de l’Adour.',
    },

    /* Association Alpha */
    {
      id: 'ps-mairie',
      indicatif: 'PS Mairie',
      sigle: 'PS A1',
      type: 'poste',
      association: 'alpha',
      rattachement: 'dps-alpha',
      description: 'Sous les arcades de l’hôtel de ville.',
    },
    {
      id: 'ps-cathedrale',
      indicatif: 'PS Cathédrale',
      sigle: 'PS A2',
      type: 'poste',
      association: 'alpha',
      rattachement: 'dps-alpha',
      description: 'Sur le parvis de la cathédrale.',
    },
    {
      id: 'eq-a1',
      indicatif: 'Équipe Alpha 1',
      sigle: 'ÉA1',
      type: 'equipe',
      association: 'alpha',
      rattachement: 'dps-alpha',
      description: 'Équipe mobile, place de la Liberté.',
    },
    {
      id: 'eq-a2',
      indicatif: 'Équipe Alpha 2',
      sigle: 'ÉA2',
      type: 'equipe',
      association: 'alpha',
      rattachement: 'dps-alpha',
      description: 'Équipe mobile, rues du Grand Bayonne.',
    },
    {
      id: 'vpsp-a',
      indicatif: 'VPSP Alpha',
      sigle: 'VA',
      type: 'vpsp',
      association: 'alpha',
      rattachement: 'dps-alpha',
      description: 'Stationné derrière l’hôtel de ville.',
    },

    /* Association Bravo */
    {
      id: 'ps-petit-bayonne',
      indicatif: 'PS Petit Bayonne',
      sigle: 'PS B1',
      type: 'poste',
      association: 'bravo',
      rattachement: 'dps-bravo',
      description: 'Au débouché du pont Marengo.',
    },
    {
      id: 'ps-ruelles',
      indicatif: 'PS Ruelles',
      sigle: 'PS B2',
      type: 'poste',
      association: 'bravo',
      rattachement: 'dps-bravo',
      description: 'Au cœur des ruelles, près du musée.',
    },
    {
      id: 'eq-b1',
      indicatif: 'Équipe Bravo 1',
      sigle: 'ÉB1',
      type: 'equipe',
      association: 'bravo',
      rattachement: 'dps-bravo',
      description: 'Équipe mobile, rues des bars.',
    },
    {
      id: 'eq-b2',
      indicatif: 'Équipe Bravo 2',
      sigle: 'ÉB2',
      type: 'equipe',
      association: 'bravo',
      rattachement: 'dps-bravo',
      description: 'Équipe mobile, quai de la Nive rive droite.',
    },
    {
      id: 'vpsp-b',
      indicatif: 'VPSP Bravo',
      sigle: 'VB',
      type: 'vpsp',
      association: 'bravo',
      rattachement: 'dps-bravo',
      description: 'Stationné en bordure du Petit Bayonne (les ruelles ne sont pas accessibles aux véhicules).',
    },

    /* Association Charlie */
    {
      id: 'ps-quai',
      indicatif: 'PS Quai de l’Adour',
      sigle: 'PS C1',
      type: 'poste',
      association: 'charlie',
      rattachement: 'dps-charlie',
      description: 'Sur le quai de l’Adour, côté Grand Bayonne.',
    },
    {
      id: 'ps-nautique',
      indicatif: 'Poste nautique',
      sigle: 'PS C2',
      type: 'poste',
      association: 'charlie',
      rattachement: 'dps-charlie',
      description: 'Au confluent de la Nive et de l’Adour.',
    },
    {
      id: 'eq-c1',
      indicatif: 'Équipe Charlie 1',
      sigle: 'ÉC1',
      type: 'equipe',
      association: 'charlie',
      rattachement: 'dps-charlie',
      description: 'Équipe mobile, quais.',
    },
    {
      id: 'eq-nautique',
      indicatif: 'Équipe nautique Charlie',
      sigle: 'NAU',
      type: 'equipe',
      association: 'charlie',
      rattachement: 'dps-charlie',
      description: '4 sauveteurs aquatiques, bouées et cordes. Intervient en appui des sapeurs-pompiers.',
    },
    {
      id: 'vpsp-c',
      indicatif: 'VPSP Charlie',
      sigle: 'VC',
      type: 'vpsp',
      association: 'charlie',
      rattachement: 'dps-charlie',
      description: 'Stationné sur le quai de l’Adour.',
    },

    /* Moyens communs du coordinateur */
    {
      id: 'reserve',
      indicatif: 'Réserve inter-associative',
      sigle: 'RES',
      type: 'equipe',
      description:
        'Une équipe mixte des trois associations, au PC de sécurité. Engagée uniquement sur ordre du coordinateur.',
    },
    {
      id: 'lat',
      indicatif: 'Cellule LAT inter-associative',
      type: 'lat',
      description: 'Au PC de sécurité : main courante commune, canal commun, liaison avec la police et la mairie.',
    },
  ],

  /* ---------- Bloc 4 : rôles joués par l'animateur ---------- */
  acteurs: [
    { id: 'a_alpha', nom: 'Chef de dispositif Alpha', type: 'subordonne' },
    { id: 'a_bravo', nom: 'Chef de dispositif Bravo', type: 'subordonne' },
    { id: 'a_charlie', nom: 'Chef de dispositif Charlie', type: 'subordonne' },
    { id: 'a_lat', nom: 'Cellule LAT (PC de sécurité)', type: 'subordonne' },
    { id: 'a_dds', nom: 'Directeur départemental des secours (DDS)', type: 'superieur' },
    { id: 'a_mairie', nom: 'PC de sécurité de la ville (organisateur)', type: 'organisateur' },
    { id: 'a_police', nom: 'Police nationale (PC de sécurité)', type: 'autre' },
    { id: 'a_samu', nom: 'Régulation SAMU 64 (15)', type: 'samu' },
    { id: 'a_codis', nom: 'CODIS 64', type: 'pompiers' },
    { id: 'a_public', nom: 'Public / témoins', type: 'temoin' },
  ],

  /* ---------- Bloc 5 : chronologie ---------- */
  chronologie: [
    {
      id: 'i01',
      minute: 0,
      emetteur: 'a_lat',
      type: 'information',
      message:
        'Cellule LAT à coordinateur : il est 21h45, les trois associations annoncent leurs dispositifs en place. Alpha sur le canal 1, Bravo sur le canal 2, Charlie sur le canal 3. Canal commun : canal 4. La main courante commune est ouverte.',
      reactionAttendue:
        'Faire un appel radio des trois chefs de dispositif sur le canal commun et vérifier chaque liaison. Faire confirmer l’effectif réellement en place par association. Demander à la LAT un moyen de liaison de secours (téléphones des trois chefs). Rendre compte de la mise en place au DDS.',
      siPasDeReaction: {
        delaiMinutes: 3,
        message: 'Cellule LAT à coordinateur : on lance l’appel radio des trois chefs sur le canal 4 ?',
      },
    },
    {
      id: 'i02',
      minute: 5,
      emetteur: 'a_alpha',
      type: 'message_radio',
      message:
        'Chef Alpha à coordinateur : la place de la Liberté se remplit beaucoup plus vite que prévu, on va avoir 40 000 personnes au balcon. Mon VPSP ne passera jamais dans la foule. Je demande que le VPSP Bravo vienne se poster derrière la mairie pour l’ouverture.',
      reactionAttendue:
        'Arbitrer et non pas exécuter : interroger Bravo sur sa propre charge avant de lui retirer un moyen, envisager la réserve inter-associative ou un prépositionnement du VPSP Alpha sur un axe dégagé avec la police, décider, informer les deux chefs de la décision sur le canal commun, faire consigner par la LAT.',
    },
    {
      id: 'i03',
      minute: 10,
      emetteur: 'a_charlie',
      type: 'message_radio',
      message:
        'Chef Charlie à coordinateur ! Une personne vient de tomber dans l’Adour depuis le quai, au pied du pont Saint-Esprit. Elle est emportée par le courant. Mon équipe nautique part, on lui a lancé une bouée.',
      victime: 'v1',
      reactionAttendue:
        'Alerter immédiatement le CODIS (sauvetage aquatique) et le SAMU, ou s’assurer que Charlie l’a fait. Rappeler la sécurité de l’équipe nautique (pas d’entrée à l’eau sans moyen d’assurance). Faire baliser le quai et suivre la victime depuis la rive. Informer le DDS.',
      siPasDeReaction: {
        delaiMinutes: 1,
        message:
          'Chef Charlie à coordinateur : les pompiers sont-ils prévenus ? Mon équipe nautique demande si elle peut entrer à l’eau.',
      },
    },
    {
      id: 'i04',
      minute: 15,
      emetteur: 'a_mairie',
      type: 'information',
      message:
        'PC de sécurité de la ville : la cérémonie d’ouverture commence au balcon de l’hôtel de ville. 40 000 personnes sur la place de la Liberté et dans les rues autour. Plusieurs malaises signalés devant les barrières.',
      victime: 'v3',
      reactionAttendue:
        'Vérifier qu’Alpha absorbe les malaises avec ses moyens, anticiper la dispersion après la cérémonie, se tenir prêt à engager la réserve, demander à la police de maintenir un axe de dégagement pour les secours.',
    },
    {
      id: 'i05',
      minute: 20,
      emetteur: 'a_bravo',
      type: 'message_radio',
      message:
        'Chef Bravo à coordinateur : le chef Alpha vient de m’appeler directement pour que j’envoie mon équipe Bravo 1 place de la Liberté. Je refuse : mes ruelles sont saturées et je ne prends pas d’ordres d’une autre association. Qu’est-ce que je fais ?',
      reactionAttendue:
        'Rappeler à tous, sur le canal commun, que les demandes entre associations passent par le coordinateur. Évaluer les besoins réels d’Alpha et la charge de Bravo, décider (par exemple la réserve plutôt que Bravo 1), soutenir le chef Bravo dans son refus s’il est fondé, recadrer Alpha sans le désavouer publiquement. Rendre compte au DDS si le blocage persiste.',
    },
    {
      id: 'i06',
      minute: 24,
      emetteur: 'a_bravo',
      type: 'message_radio',
      message:
        'Chef Bravo à coordinateur ! Rixe dans une ruelle du Petit Bayonne, derrière le PS Ruelles. Un homme d’une trentaine d’années blessé à l’arme blanche au ventre, il saigne beaucoup. L’agresseur est parti en courant, la foule est très agitée.',
      victime: 'v2',
      reactionAttendue:
        'Sécurité d’abord : pas d’engagement des secouristes tant que la zone n’est pas sûre, alerte immédiate de la police et du SAMU, engagement des moyens les plus proches dès que possible, guidage du SMUR et du VPSP (ruelles inaccessibles aux véhicules), information du DDS. Anticiper la fermeture possible du quartier.',
      siPasDeReaction: {
        delaiMinutes: 1,
        message:
          'Chef Bravo à coordinateur : je répète, blessé grave par arme blanche, mon équipe attend tes ordres et la police !',
      },
    },
    {
      id: 'i07',
      minute: 30,
      emetteur: 'a_lat',
      type: 'message_radio',
      message:
        'Cellule LAT à coordinateur : nous n’avons plus aucun contact radio avec l’association Charlie depuis deux minutes, ni sur le canal 3 ni sur le canal commun. Leur relais radio semble en panne. On ne sait pas où en est la personne tombée dans l’Adour.',
      reactionAttendue:
        'Basculer sur la liaison de secours (téléphone du chef Charlie), envoyer un agent de liaison au PS Quai si besoin, faire consigner l’heure de la perte de liaison, demander à Charlie un point sur la victime de l’Adour dès le contact rétabli, informer le DDS.',
      siPasDeReaction: {
        delaiMinutes: 2,
        message: 'Cellule LAT à coordinateur : toujours rien du côté de Charlie. Que fait-on ?',
      },
    },
    {
      id: 'i08',
      minute: 34,
      emetteur: 'a_dds',
      type: 'message_radio',
      message:
        'DDS à coordinateur : la préfecture me demande un point consolidé des trois associations. Combien de victimes prises en charge, combien d’évacuations, quels moyens restent disponibles, et quels sont vos points de vigilance ?',
      reactionAttendue:
        'Point structuré par association et consolidé : interventions en cours et terminées, évacuations, moyens disponibles, liaison avec Charlie, rixe dans le Petit Bayonne, besoins éventuels et prochaines échéances (dispersion, relève).',
    },
    {
      id: 'i09',
      minute: 38,
      emetteur: 'a_police',
      type: 'message_radio',
      message:
        'Police nationale à coordinateur : un colis suspect vient d’être découvert contre le mur de la cathédrale, à dix mètres du PS Cathédrale. Nous établissons un périmètre de 100 mètres. Le poste de secours doit être évacué tout de suite.',
      victime: 'v4',
      reactionAttendue:
        'Faire évacuer le PS Cathédrale avec ses victimes hors du périmètre, désigner avec Alpha un emplacement de repli, informer les trois associations sur le canal commun (orientation du public et des victimes), faire consigner, rendre compte au DDS. Garder une capacité de soins dans le Grand Bayonne.',
      siPasDeReaction: {
        delaiMinutes: 1,
        message:
          'Police nationale à coordinateur : votre poste est toujours dans le périmètre, évacuez-le maintenant !',
      },
    },
    {
      id: 'i10',
      minute: 44,
      emetteur: 'a_dds',
      type: 'message_radio',
      message:
        'DDS à coordinateur : le département me demande un VPSP pour un autre événement à quinze kilomètres, où le DPS est débordé. Pouvez-vous en libérer un sans compromettre la couverture des fêtes ?',
      reactionAttendue:
        'Ne pas répondre au hasard : faire le point des VPSP (disponibles, en évacuation), évaluer la couverture restante et les échéances (dispersion de la foule, fermeture du quartier), répondre de façon argumentée au DDS, avec des conditions ou un refus motivé. C’est au DDS de trancher en connaissance de cause.',
    },
    {
      id: 'i11',
      minute: 48,
      emetteur: 'a_lat',
      type: 'information',
      message:
        'Cellule LAT à coordinateur : le coordinateur de la relève de nuit est arrivé au PC de sécurité. Il attend ta transmission avant de prendre le commandement.',
      reactionAttendue:
        'Transmission structurée : situation générale, état de chaque association, interventions en cours (rixe, Adour, colis suspect), moyens disponibles et engagés, liaisons (panne Charlie), décisions en attente (VPSP demandé par le DDS), points de vigilance pour la nuit. Signer la main courante.',
    },
  ],

  /* ---------- Bloc 6 : fiches victimes ---------- */
  victimes: [
    {
      id: 'v1',
      libelle: 'Personne tombée dans l’Adour',
      age: 24,
      sexe: 'homme',
      gravite: 'jaune',
      bilan:
        'Homme de 24 ans sorti de l’eau par les sapeurs-pompiers, après environ 5 minutes. Conscient mais confus, a avalé de l’eau, tousse, frissons intenses, peau froide. Alcoolisation importante. Pas de plaie visible.',
      evolution: [
        {
          apresMinutes: 10,
          description:
            'Sans couverture ni mise à l’abri, l’hypothermie progresse : somnolence, respiration plus rapide.',
        },
        { apresMinutes: 20, description: 'Gêne respiratoire croissante (risque de noyade secondaire).' },
      ],
      conduiteAttendue:
        'Sauvetage par les sapeurs-pompiers, l’équipe nautique en appui et en sécurité. Ensuite : réchauffement, surveillance respiratoire, bilan au SAMU, évacuation sur décision du régulateur.',
    },
    {
      id: 'v2',
      libelle: 'Blessé par arme blanche dans une ruelle',
      age: 31,
      sexe: 'homme',
      gravite: 'rouge',
      bilan:
        'Homme de 31 ans, plaie à l’abdomen par arme blanche, hémorragie importante. Conscient, pâle, en sueur, pouls rapide et filant. Allongé au sol au milieu d’une foule agitée.',
      evolution: [
        { apresMinutes: 5, description: 'Signes de détresse circulatoire qui s’aggravent : il devient somnolent.' },
        { apresMinutes: 12, description: 'Sans prise en charge, il perd connaissance.' },
      ],
      conduiteAttendue:
        'Engagement uniquement en zone sécurisée par la police. Compression de la plaie, position adaptée, protection contre le froid, bilan au SAMU, guidage du SMUR dans les ruelles, brancardage jusqu’au véhicule.',
    },
    {
      id: 'v3',
      libelle: 'Malaises devant les barrières de la place',
      gravite: 'vert',
      bilan:
        'Cinq personnes : malaises liés à la chaleur, à la compression contre les barrières et à l’alcool. Toutes conscientes, aucune détresse.',
      evolution: [{ apresMinutes: 15, description: 'Toutes ressortent du PS Mairie après repos et hydratation.' }],
      conduiteAttendue:
        'Gérées par l’association Alpha. Au niveau du coordinateur : suivre la charge d’Alpha et se tenir prêt à l’appuyer.',
    },
    {
      id: 'v4',
      libelle: 'Victimes en soins au PS Cathédrale',
      gravite: 'jaune',
      bilan:
        'Deux victimes en cours de prise en charge : une jeune femme avec une entorse grave de la cheville, immobilisée, et un homme avec une plaie du cuir chevelu, pansement compressif en place.',
      evolution: [
        {
          apresMinutes: 10,
          description: 'Les deux victimes doivent être transportées : aucune ne peut marcher seule.',
        },
      ],
      conduiteAttendue:
        'Brancardage hors du périmètre avec le matériel essentiel, reprise des soins au point de repli, information du SAMU si une évacuation était prévue.',
    },
  ],

  /* ---------- Grille de débriefing ---------- */
  criteres: [
    { id: 'c01', libelle: 'A vérifié les liaisons avec les trois chefs de dispositif sur le canal commun.' },
    { id: 'c02', libelle: 'A prévu une liaison de secours (téléphones, agent de liaison).' },
    {
      id: 'c03',
      libelle: 'A arbitré la demande d’Alpha après avoir évalué la charge de Bravo, et a fait connaître sa décision.',
    },
    { id: 'c04', libelle: 'A fait alerter les sapeurs-pompiers pour la chute dans l’Adour.', delaiMinutes: 2 },
    { id: 'c05', libelle: 'A rappelé la sécurité de l’équipe nautique.' },
    { id: 'c06', libelle: 'A rappelé que les demandes entre associations passent par le coordinateur.' },
    {
      id: 'c07',
      libelle: 'A fait attendre la sécurisation par la police avant d’engager des secouristes sur la rixe.',
    },
    { id: 'c08', libelle: 'A fait alerter la police et le SAMU pour la victime par arme blanche.', delaiMinutes: 2 },
    { id: 'c09', libelle: 'A réagi à la perte de liaison avec Charlie par un moyen de secours.', delaiMinutes: 3 },
    { id: 'c10', libelle: 'A fait un point consolidé et structuré pour le DDS.' },
    { id: 'c11', libelle: 'A fait évacuer le PS Cathédrale et désigné un point de repli.', delaiMinutes: 2 },
    { id: 'c12', libelle: 'A répondu au DDS de façon argumentée sur la demande de VPSP.' },
    { id: 'c13', libelle: 'A transmis une situation complète à la relève.' },
  ],
};
