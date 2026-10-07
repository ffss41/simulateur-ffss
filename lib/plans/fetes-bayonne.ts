import type { PlanScenario } from '../scenario';

/**
 * Plan schématique de Bayonne pour la soirée d'ouverture des fêtes (scénario fictif).
 * L'Adour coule en haut du plan ; la Nive la rejoint et sépare le Grand Bayonne (à gauche)
 * du Petit Bayonne (à droite). Le plan mesure 1000 × 640 points. (0, 0) est le coin en haut à gauche.
 */
export const planFetesBayonne: PlanScenario = {
  largeur: 1000,
  hauteur: 640,

  zones: [
    {
      id: 'saint-esprit',
      forme: 'rect',
      x: 0,
      y: 0,
      largeur: 1000,
      hauteur: 36,
      style: 'route',
      libelle: 'Quai de Saint-Esprit (accès secours)',
      libelleX: 300,
    },
    {
      id: 'adour',
      forme: 'rect',
      x: 0,
      y: 36,
      largeur: 1000,
      hauteur: 94,
      style: 'eau',
      libelle: 'L’Adour',
      libelleX: 120,
    },
    { id: 'pont-st-esprit', forme: 'rect', x: 600, y: 30, largeur: 56, hauteur: 108, style: 'route' },
    {
      id: 'quai-adour',
      forme: 'rect',
      x: 0,
      y: 130,
      largeur: 1000,
      hauteur: 36,
      style: 'route',
    },
    { id: 'quai-nive-g', forme: 'rect', x: 420, y: 166, largeur: 30, hauteur: 474, style: 'route' },
    { id: 'quai-nive-d', forme: 'rect', x: 510, y: 166, largeur: 30, hauteur: 474, style: 'route' },
    {
      id: 'nive',
      forme: 'rect',
      x: 450,
      y: 130,
      largeur: 60,
      hauteur: 510,
      style: 'eau',
      libelle: 'Nive',
      libelleX: 480,
    },
    { id: 'pont-marengo', forme: 'rect', x: 420, y: 330, largeur: 120, hauteur: 34, style: 'route' },

    /* Grand Bayonne (rive gauche de la Nive) */
    {
      id: 'grand-bayonne',
      forme: 'rect',
      x: 20,
      y: 186,
      largeur: 180,
      hauteur: 130,
      style: 'batiment',
      libelle: 'Grand Bayonne',
    },
    {
      id: 'hotel-de-ville',
      forme: 'rect',
      x: 250,
      y: 180,
      largeur: 160,
      hauteur: 40,
      style: 'batiment',
      libelle: 'Hôtel de ville',
    },
    {
      id: 'place-liberte',
      forme: 'rect',
      x: 250,
      y: 220,
      largeur: 160,
      hauteur: 110,
      style: 'scene',
      libelle: 'Place de la Liberté',
      libelleEn: 'haut',
    },
    {
      id: 'cathedrale',
      forme: 'rect',
      x: 110,
      y: 430,
      largeur: 220,
      hauteur: 100,
      style: 'batiment',
      libelle: 'Cathédrale',
    },
    {
      id: 'rues-gb',
      forme: 'rect',
      x: 20,
      y: 560,
      largeur: 380,
      hauteur: 64,
      style: 'batiment',
      libelle: 'Rues commerçantes',
    },

    /* Petit Bayonne (rive droite de la Nive) */
    {
      id: 'petit-bayonne',
      forme: 'rect',
      x: 570,
      y: 186,
      largeur: 240,
      hauteur: 120,
      style: 'batiment',
      libelle: 'Petit Bayonne (bars)',
    },
    {
      id: 'pc-securite',
      forme: 'rect',
      x: 850,
      y: 186,
      largeur: 130,
      hauteur: 60,
      style: 'batiment',
      libelle: 'PC de sécurité',
    },
    { id: 'musee', forme: 'rect', x: 600, y: 420, largeur: 190, hauteur: 80, style: 'batiment', libelle: 'Musée' },
    {
      id: 'ruelles',
      forme: 'rect',
      x: 830,
      y: 390,
      largeur: 150,
      hauteur: 230,
      style: 'batiment',
      libelle: 'Ruelles',
      libelleEn: 'haut',
    },
    {
      id: 'chateau-neuf',
      forme: 'rect',
      x: 600,
      y: 550,
      largeur: 190,
      hauteur: 70,
      style: 'batiment',
      libelle: 'Château-Neuf',
    },
  ],

  reperes: [
    { id: 'pont-st-esprit', libelle: 'Pont Saint-Esprit', position: { x: 628, y: 18 } },
    { id: 'pont-marengo', libelle: 'Pont Marengo', position: { x: 548, y: 386 } },
    { id: 'quai-adour', libelle: 'Quai de l’Adour', position: { x: 850, y: 148 } },
  ],

  positionsMoyens: {
    /* Dispositifs et LAT (non dessinés sur la carte) */
    'dps-alpha': { x: 330, y: 270 },
    'dps-bravo': { x: 690, y: 250 },
    'dps-charlie': { x: 120, y: 148 },
    lat: { x: 915, y: 216 },

    /* Alpha */
    'ps-mairie': { x: 370, y: 350 },
    'ps-cathedrale': { x: 220, y: 405 },
    'eq-a1': { x: 300, y: 270 },
    'eq-a2': { x: 110, y: 345 },
    'vpsp-a': { x: 230, y: 345 },

    /* Bravo */
    'ps-petit-bayonne': { x: 600, y: 350 },
    'ps-ruelles': { x: 905, y: 365 },
    'eq-b1': { x: 690, y: 340 },
    'eq-b2': { x: 575, y: 480 },
    'vpsp-b': { x: 760, y: 360 },

    /* Charlie */
    'ps-quai': { x: 90, y: 148 },
    'ps-nautique': { x: 480, y: 148 },
    'eq-c1': { x: 300, y: 148 },
    'eq-nautique': { x: 545, y: 104 },
    'vpsp-c': { x: 380, y: 148 },

    /* Commun */
    reserve: { x: 915, y: 275 },
  },

  positionsVictimes: {
    v1: { x: 780, y: 92 },
    v2: { x: 900, y: 480 },
    v3: { x: 370, y: 285 },
    v4: { x: 290, y: 405 },
  },

  pointEvacuation: { x: 960, y: 18 },

  hopital: { libelle: 'CH Bayonne', position: { x: 960, y: 24 } },

  /* ---------- Intervenants extérieurs animés ---------- */
  figurants: [
    { id: 'foule', libelle: 'FOULE', nom: 'Foule de la cérémonie d’ouverture', type: 'autre' },
    { id: 'sp-nautique', libelle: 'SP NAUTIQUE', nom: 'Embarcation des sapeurs-pompiers', type: 'vsav' },
    { id: 'vsav', libelle: 'VSAV', nom: 'VSAV des sapeurs-pompiers', type: 'vsav' },
    { id: 'police-rixe', libelle: 'POLICE', nom: 'Police nationale (rixe)', type: 'police' },
    { id: 'smur', libelle: 'SMUR', nom: 'SMUR', type: 'smur' },
    { id: 'colis', libelle: 'COLIS', nom: 'Colis suspect', type: 'autre' },
    { id: 'police-colis', libelle: 'POLICE', nom: 'Police nationale (périmètre du colis)', type: 'police' },
    { id: 'deminage', libelle: 'DÉMINAGE', nom: 'Équipe de déminage', type: 'police' },
  ],

  /* ---------- Déroulé des animations ---------- */
  etapes: [
    {
      id: 'c01',
      libelle: 'La foule envahit la place de la Liberté avant l’ouverture',
      declencheur: { injection: 'i04', decalageSecondes: -120 },
      action: {
        type: 'arriver',
        figurant: 'foule',
        depuis: { position: { x: 200, y: 590 } },
        vers: { position: { x: 290, y: 312 } },
        dureeSecondes: 90,
      },
    },
    {
      id: 'c02',
      libelle: 'L’embarcation des sapeurs-pompiers rejoint la victime dans l’Adour',
      declencheur: { injection: 'i03', decalageSecondes: 90 },
      action: {
        type: 'arriver',
        figurant: 'sp-nautique',
        depuis: { position: { x: 1000, y: 84 } },
        vers: { victime: 'v1', decalage: { x: 120, y: 0 } },
        dureeSecondes: 30,
      },
    },
    {
      id: 'c03',
      libelle: 'Un VSAV se place sur le quai de l’Adour',
      declencheur: { injection: 'i03', decalageSecondes: 240 },
      action: {
        type: 'arriver',
        figurant: 'vsav',
        depuis: { position: { x: 1000, y: 148 } },
        vers: { position: { x: 740, y: 148 } },
        dureeSecondes: 25,
      },
    },
    {
      id: 'c04',
      libelle: 'La police sécurise la ruelle de la rixe',
      declencheur: { injection: 'i06', decalageSecondes: 45 },
      action: {
        type: 'arriver',
        figurant: 'police-rixe',
        depuis: { position: { x: 1000, y: 330 } },
        vers: { victime: 'v2', decalage: { x: 0, y: 56 } },
        dureeSecondes: 25,
      },
    },
    {
      id: 'c05',
      libelle: 'Le SMUR arrive auprès du blessé de la rixe',
      declencheur: { injection: 'i06', decalageSecondes: 150 },
      action: {
        type: 'arriver',
        figurant: 'smur',
        depuis: { position: { x: 1000, y: 330 } },
        vers: { victime: 'v2', decalage: { x: 0, y: 92 } },
        dureeSecondes: 30,
      },
    },
    {
      id: 'c06',
      libelle: 'Le VSAV évacue la victime de l’Adour vers l’hôpital',
      declencheur: { injection: 'i08', decalageSecondes: -60 },
      action: { type: 'partir', figurant: 'vsav', vers: { position: { x: 960, y: 18 } }, dureeSecondes: 30 },
    },
    {
      id: 'c07',
      libelle: 'L’embarcation des sapeurs-pompiers repart',
      declencheur: { injection: 'i08', decalageSecondes: -60 },
      action: { type: 'partir', figurant: 'sp-nautique', vers: { position: { x: 1000, y: 84 } }, dureeSecondes: 30 },
    },
    {
      id: 'c08',
      libelle: 'Le colis suspect est découvert contre la cathédrale',
      declencheur: { injection: 'i09', decalageSecondes: -15 },
      action: {
        type: 'arriver',
        figurant: 'colis',
        depuis: { position: { x: 150, y: 436 } },
        vers: { position: { x: 150, y: 436 } },
        dureeSecondes: 1,
      },
    },
    {
      id: 'c09',
      libelle: 'Le SMUR évacue le blessé de la rixe vers l’hôpital',
      declencheur: { injection: 'i09', decalageSecondes: -60 },
      action: { type: 'partir', figurant: 'smur', vers: { position: { x: 960, y: 18 } }, dureeSecondes: 35 },
    },
    {
      id: 'c10',
      libelle: 'La police établit le périmètre autour du colis',
      declencheur: { injection: 'i09', decalageSecondes: 30 },
      action: {
        type: 'arriver',
        figurant: 'police-colis',
        depuis: { position: { x: 0, y: 148 } },
        vers: { position: { x: 60, y: 405 } },
        dureeSecondes: 25,
      },
    },
    {
      id: 'c11',
      libelle: 'L’équipe de déminage arrive',
      declencheur: { injection: 'i09', decalageSecondes: 240 },
      action: {
        type: 'arriver',
        figurant: 'deminage',
        depuis: { position: { x: 0, y: 148 } },
        vers: { position: { x: 220, y: 545 } },
        dureeSecondes: 30,
      },
    },
  ],
};
