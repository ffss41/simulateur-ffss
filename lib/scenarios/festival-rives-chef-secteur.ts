import type { Scenario } from '../scenario';

/**
 * Scénario n°3 — Chef de secteur
 * Festival de musique en plein air, trois postes de secours à coordonner.
 * Grille : 25 000 personnes × (0,40 + 0,30 + 0,30) / 1000 = RIS 25 → DPS-ME à 26 intervenants.
 */
export const festivalRivesChefSecteur: Scenario = {
  /* ---------- Bloc 1 : fiche d'identité ---------- */
  id: 'festival-rives-chef-secteur',
  titre: 'Festival des Rives : trois postes, une soirée sous tension',
  fonction: 'chef_secteur',
  difficulte: 3,
  dureeMinutes: 45,
  objectifs: [
    'Coordonner trois postes de secours et répartir les moyens selon la charge de chacun.',
    'Anticiper les mouvements du public plutôt que les subir.',
    'Arbitrer l’emploi des VPSP sans rompre la continuité du dispositif.',
    'Remonter une information chiffrée et coordonner avec l’organisateur, le PC sécurité et le COS.',
  ],

  /* ---------- Bloc 2 : ordre de mission ---------- */
  ordreMission: {
    evenement: 'Festival des Rives (événement fictif) : festival de musique en plein air sur les bords de Loire',
    lieu: 'Prairie des bords de Loire : grande scène, camping, parking. Accès secours par la route de la Loire.',
    horaires: 'Samedi de 18h00 à 2h00. L’exercice débute à 19h00.',
    dimensionnement: {
      effectifPublic: 25000,
      comportementPublic: 'eleve', // concert, public debout et très dynamique
      environnement: 'modere', // espace naturel étendu
      delaiSecoursPublics: 'modere', // centre de secours à 15 minutes
    },
    consignes: [
      'Tu es chef de secteur : tu commandes les chefs des trois postes (Scène, Entrée, Camping).',
      'Tu disposes en propre d’une équipe de réserve, de deux VPSP et de deux LAT.',
      'Les évacuations se font uniquement à la demande du médecin régulateur du SAMU.',
      'Les LAT tiennent la main courante du secteur et assurent la logistique et les transmissions.',
      'Tu rends compte à la permanence FFSS 41 et tu restes en liaison avec le PC sécurité du festival.',
    ],
  },

  /* ---------- Bloc 3 : moyens ---------- */
  moyens: [
    {
      id: 'ps1',
      indicatif: 'PS Scène',
      sigle: 'PS1',
      type: 'poste',
      description: 'Près de la fosse. 1 chef de poste + 2 équipes (8 intervenants), lots A et C, DAE.',
    },
    {
      id: 'ps2',
      indicatif: 'PS Entrée',
      sigle: 'PS2',
      type: 'poste',
      description: 'Aux contrôles d’accès. 1 chef de poste + 1 équipe + 1 binôme (6 intervenants), lots A et B.',
    },
    {
      id: 'ps3',
      indicatif: 'PS Camping',
      sigle: 'PS3',
      type: 'poste',
      description: 'Au camping. 1 chef de poste + 1 équipe (4 intervenants), lot A.',
    },
    {
      id: 'eq-scene',
      indicatif: 'Équipe mobile Scène',
      sigle: 'MS',
      type: 'equipe',
      description: 'Équipe du PS Scène qui patrouille dans la fosse.',
      rattachement: 'ps1',
    },
    {
      id: 'eq-entree',
      indicatif: 'Équipe Entrée',
      sigle: 'EN',
      type: 'equipe',
      description: 'Équipe du PS Entrée.',
      rattachement: 'ps2',
    },
    {
      id: 'eq-camping',
      indicatif: 'Équipe Camping',
      sigle: 'CA',
      type: 'equipe',
      description: 'Équipe du PS Camping.',
      rattachement: 'ps3',
    },
    {
      id: 'reserve',
      indicatif: 'Équipe de réserve',
      sigle: 'RES',
      type: 'equipe',
      description: 'Équipe du secteur, engagée uniquement sur ordre du chef de secteur. Lot C, DAE.',
    },
    { id: 'vpsp1', indicatif: 'VPSP 41-1', sigle: 'V1', type: 'vpsp', description: 'Stationné au parking.' },
    { id: 'vpsp2', indicatif: 'VPSP 41-2', sigle: 'V2', type: 'vpsp', description: 'Stationné au parking.' },
    {
      id: 'lat',
      indicatif: 'LAT',
      type: 'lat',
      description: 'Deux logisticiens : main courante, transmissions, éclairage, groupe électrogène.',
    },
  ],

  /* ---------- Bloc 4 : rôles joués par l'animateur ---------- */
  acteurs: [
    { id: 'a_ps1', nom: 'Chef du PS Scène', type: 'subordonne' },
    { id: 'a_ps2', nom: 'Chef du PS Entrée', type: 'subordonne' },
    { id: 'a_ps3', nom: 'Chef du PS Camping', type: 'subordonne' },
    { id: 'a_lat', nom: 'LAT (logistique)', type: 'subordonne' },
    { id: 'a_perm', nom: 'Permanence FFSS 41 (autorité d’emploi)', type: 'superieur' },
    { id: 'a_orga', nom: 'Mme Leroy, directrice du festival', type: 'organisateur' },
    { id: 'a_pcsec', nom: 'PC sécurité du festival', type: 'autre' },
    { id: 'a_samu', nom: 'Régulation SAMU 41 (15)', type: 'samu' },
    { id: 'a_cos', nom: 'COS (sapeurs-pompiers)', type: 'pompiers' },
  ],

  /* ---------- Bloc 5 : chronologie ---------- */
  chronologie: [
    {
      id: 'i01',
      minute: 0,
      emetteur: 'a_perm',
      type: 'information',
      message:
        'Permanence FFSS 41 à chef de secteur : il est 19h00, les trois postes sont en place, 26 intervenants. Le festival ouvre ses portes. Tenez-nous informés.',
      reactionAttendue:
        'Accuser réception. Faire un appel radio des trois postes pour vérifier les liaisons. Faire ouvrir la main courante du secteur par les LAT. Signaler la mise en place aux secours publics.',
    },
    {
      id: 'i02',
      minute: 3,
      emetteur: 'a_ps1',
      type: 'message_radio',
      message:
        'PS Scène à Secteur : quatre victimes en dix minutes, malaises liés à la chaleur et à l’alcool, toutes conscientes. On gère, mais le poste se remplit.',
      victime: 'v1',
      reactionAttendue:
        'Accuser réception, demander la capacité restante du poste, préalerter l’équipe de réserve. Consigner en main courante.',
    },
    {
      id: 'i03',
      minute: 8,
      emetteur: 'a_ps2',
      type: 'message_radio',
      message:
        'PS Entrée à Secteur : bousculade aux contrôles, deux blessés légers (une cheville, une contusion). Je demande une équipe en plus, la file d’attente est énorme.',
      victime: 'v2',
      reactionAttendue:
        'Évaluer le besoin réel (blessés légers) au regard de la charge prévisible de la scène. Arbitrer : renfort limité ou refus motivé, en gardant la réserve. Demander au PC sécurité de fluidifier les contrôles.',
    },
    {
      id: 'i04',
      minute: 12,
      emetteur: 'a_orga',
      type: 'information',
      message:
        'Mme Leroy : la tête d’affiche monte sur scène à 20h au lieu de 21h. Toute la foule va se masser devant la scène d’ici 20 minutes.',
      reactionAttendue:
        'Anticiper : renforcer le PS Scène avec la réserve, prépositionner un VPSP près de la scène, prévenir les chefs de poste et informer la permanence.',
    },
    {
      id: 'i05',
      minute: 16,
      emetteur: 'a_ps1',
      type: 'message_radio',
      message:
        'PS Scène à Secteur : poste saturé, six victimes au poste. Et on vient de sortir de la fosse un jeune homme inconscient, il respire. J’ai besoin de renforts et d’un VPSP !',
      victime: 'v3',
      reactionAttendue:
        'Engager immédiatement la réserve (si ce n’est déjà fait) et un VPSP vers la scène. Faire transmettre un bilan d’urgence au SAMU. Maintenir la continuité des autres postes.',
      siPasDeReaction: {
        delaiMinutes: 1,
        message: 'PS Scène à Secteur : je répète, détresse vitale à la scène, j’ai besoin de renfort maintenant !',
      },
    },
    {
      id: 'i06',
      minute: 20,
      emetteur: 'a_samu',
      type: 'message_radio',
      message:
        'Régulation SAMU : pas de SMUR disponible avant 25 minutes. Le médecin demande que vous évacuiez le jeune homme inconscient vers le CH de Blois avec votre VPSP, sous surveillance continue.',
      victime: 'v3',
      reactionAttendue:
        'Arbitrer : engager un VPSP pour l’évacuation et garder l’autre pour le secteur. Anticiper son absence (environ 40 minutes aller-retour). Rendre compte à la permanence.',
    },
    {
      id: 'i07',
      minute: 24,
      emetteur: 'a_ps3',
      type: 'message_radio',
      message:
        'PS Camping à Secteur : un festivalier s’est brûlé la main et l’avant-bras près d’un feu de camp, mon équipe le refroidit. Je suis seul au poste.',
      victime: 'v4',
      reactionAttendue:
        'Constater la rupture de continuité au camping et y redéployer un moyen. Faire demander un avis médical pour la brûlure. Demander au PC sécurité de faire éteindre les feux de camp.',
    },
    {
      id: 'i08',
      minute: 28,
      emetteur: 'a_pcsec',
      type: 'information',
      message:
        'PC sécurité : orage violent annoncé dans 20 minutes. La direction envisage d’interrompre le concert. Attendez-vous à des mouvements de foule vers les sorties et le camping.',
      reactionAttendue:
        'Anticiper : informer les chefs de poste, repositionner des moyens près des sorties, préparer les postes à un afflux (abris, tentes arrimées), coordonner avec le PC sécurité, informer la permanence.',
    },
    {
      id: 'i09',
      minute: 32,
      emetteur: 'a_perm',
      type: 'message_radio',
      message:
        'Permanence FFSS 41 à chef de secteur : faites-nous un point de situation chiffré du secteur, s’il vous plaît.',
      reactionAttendue:
        'Point chiffré et structuré : victimes par poste, évacuations, moyens engagés et disponibles, besoins de renfort, prévisions (orage, interruption du concert).',
    },
    {
      id: 'i10',
      minute: 36,
      emetteur: 'a_lat',
      type: 'message_radio',
      message:
        'LAT à Secteur : coupure de courant au PS Entrée. Plus d’éclairage, et le relais radio du poste est tombé.',
      reactionAttendue:
        'Engager les LAT (groupe électrogène, lampes, radio portable de secours). Établir une liaison de secours avec le PS Entrée (téléphone, estafette). Consigner.',
    },
    {
      id: 'i11',
      minute: 40,
      emetteur: 'a_cos',
      type: 'message_radio',
      message:
        'COS : j’arrive au PC sécurité du festival avec mon chef de groupe. Le chef de secteur peut-il me rejoindre pour un point de coordination ?',
      reactionAttendue:
        'Se mettre à la disposition du COS avec un point synthétique. Désigner qui assure la continuité du commandement du secteur pendant son absence.',
    },
  ],

  /* ---------- Bloc 6 : fiches victimes ---------- */
  victimes: [
    {
      id: 'v1',
      libelle: 'Malaises en série dans la fosse',
      gravite: 'jaune',
      bilan:
        'Quatre festivaliers de 18 à 22 ans, conscients. Malaises liés à la chaleur, à la station debout et à l’alcool. Aucune détresse vitale. Ils occupent les places du poste.',
      evolution: [
        {
          apresMinutes: 10,
          description: 'Deux peuvent ressortir après repos et hydratation. Deux nouvelles victimes arrivent.',
        },
      ],
      conduiteAttendue:
        'Gérées par le PS Scène. Au niveau du secteur : suivre la charge du poste, anticiper le renfort, consigner.',
    },
    {
      id: 'v2',
      libelle: 'Blessés de la bousculade à l’entrée',
      gravite: 'vert',
      bilan:
        'Deux victimes : une jeune femme avec une entorse de cheville, un homme avec une contusion à l’épaule. Conscients, pas de détresse.',
      evolution: [
        {
          apresMinutes: 10,
          description: 'Stables. La file d’attente se résorbe si le PC sécurité ouvre une file supplémentaire.',
        },
      ],
      conduiteAttendue:
        'Gérés par le PS Entrée. Au niveau du secteur : renfort seulement s’il ne compromet pas la scène, action sur la cause avec le PC sécurité.',
    },
    {
      id: 'v3',
      libelle: 'Jeune homme inconscient sorti de la fosse',
      age: 19,
      sexe: 'homme',
      gravite: 'rouge',
      bilan:
        'Inconscient, respire (12/min, irrégulier), SpO2 91 %. Pouls 110/min. Haleine alcoolisée, consommation de produits possible selon ses amis. Mis en PLS.',
      evolution: [
        { apresMinutes: 8, description: 'Sans oxygène et surveillance rapprochée : la respiration ralentit (8/min).' },
        { apresMinutes: 8, description: 'Avec oxygène et surveillance : état stable, toujours inconscient.' },
      ],
      conduiteAttendue:
        'Renfort et VPSP immédiats au PS Scène. Bilan d’urgence au SAMU. Évacuation par VPSP à la demande du régulateur, en garantissant la continuité du secteur.',
    },
    {
      id: 'v4',
      libelle: 'Festivalier brûlé au camping',
      age: 24,
      sexe: 'homme',
      gravite: 'jaune',
      bilan:
        'Conscient, très douloureux. Brûlure de la main et de l’avant-bras droits, avec des cloques (deuxième degré), environ 3 % de la surface du corps. Refroidissement en cours.',
      evolution: [
        { apresMinutes: 10, description: 'Douleur un peu calmée par le refroidissement. Il commence à avoir froid.' },
      ],
      conduiteAttendue:
        'Gérée par le PS Camping. Au niveau du secteur : rétablir la continuité du camping, avis médical, action sur la cause (feux de camp).',
    },
  ],

  /* ---------- Grille de débriefing ---------- */
  criteres: [
    { id: 'c01', libelle: 'A vérifié les liaisons avec les trois postes et fait ouvrir la main courante du secteur.' },
    { id: 'c02', libelle: 'A demandé la capacité des postes avant de répartir les renforts.' },
    { id: 'c03', libelle: 'A arbitré la demande du PS Entrée sans dégarnir le secteur.' },
    { id: 'c04', libelle: 'A anticipé le déplacement de la foule en renforçant le PS Scène.' },
    { id: 'c05', libelle: 'A engagé immédiatement renfort et VPSP sur la détresse vitale.', delaiMinutes: 2 },
    { id: 'c06', libelle: 'A fait transmettre un bilan d’urgence au SAMU.', delaiMinutes: 3 },
    { id: 'c07', libelle: 'A arbitré l’emploi des VPSP en garantissant la continuité du dispositif.' },
    { id: 'c08', libelle: 'A rétabli la continuité du PS Camping.' },
    { id: 'c09', libelle: 'A anticipé l’orage et coordonné avec le PC sécurité.' },
    { id: 'c10', libelle: 'A fait un point de situation chiffré et structuré.' },
    { id: 'c11', libelle: 'A employé les LAT pour rétablir l’éclairage et les liaisons.' },
    { id: 'c12', libelle: 'S’est mis à la disposition du COS en assurant la continuité du commandement.' },
  ],
};
