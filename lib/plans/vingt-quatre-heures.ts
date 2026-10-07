import type { PlanScenario } from '../scenario';

/**
 * Plan schématique du circuit pour la course de 24 heures (scénario fictif).
 * La piste fait le tour du plan ; le village, les campings et le PC du DDS sont à l'intérieur.
 * Le plan mesure 1000 × 640 points. (0, 0) est le coin en haut à gauche.
 */
export const planVingtQuatreHeures: PlanScenario = {
  largeur: 1000,
  hauteur: 640,

  zones: [
    {
      id: 'acces',
      forme: 'rect',
      x: 0,
      y: 0,
      largeur: 1000,
      hauteur: 30,
      style: 'route',
      libelle: 'Route d’accès des secours',
      libelleX: 300,
    },
    { id: 'stands', forme: 'rect', x: 90, y: 36, largeur: 110, hauteur: 48, style: 'batiment', libelle: 'Stands' },
    { id: 'tribunes', forme: 'rect', x: 220, y: 36, largeur: 540, hauteur: 48, style: 'batiment', libelle: 'Tribunes' },

    /* La piste (réservée au service médical de la course) */
    {
      id: 'piste-haut',
      forme: 'rect',
      x: 60,
      y: 90,
      largeur: 880,
      hauteur: 28,
      style: 'danger',
      libelle: 'Piste · ligne droite des stands',
      libelleX: 800,
    },
    { id: 'piste-droite', forme: 'rect', x: 912, y: 90, largeur: 28, hauteur: 480, style: 'danger' },
    {
      id: 'piste-bas',
      forme: 'rect',
      x: 60,
      y: 542,
      largeur: 880,
      hauteur: 28,
      style: 'danger',
      libelle: 'Piste',
      libelleX: 300,
    },
    { id: 'piste-gauche', forme: 'rect', x: 60, y: 90, largeur: 28, hauteur: 480, style: 'danger' },

    /* Intérieur du circuit */
    {
      id: 'camping-nord',
      forme: 'rect',
      x: 110,
      y: 140,
      largeur: 220,
      hauteur: 160,
      style: 'terrain',
      libelle: 'Camping Nord',
      libelleEn: 'haut',
    },
    {
      id: 'camping-sud',
      forme: 'rect',
      x: 110,
      y: 380,
      largeur: 310,
      hauteur: 140,
      style: 'terrain',
      libelle: 'Camping Sud',
      libelleEn: 'haut',
    },
    {
      id: 'camping-est',
      forme: 'rect',
      x: 700,
      y: 140,
      largeur: 190,
      hauteur: 380,
      style: 'terrain',
      libelle: 'Camping Est',
      libelleEn: 'haut',
    },
    {
      id: 'village',
      forme: 'rect',
      x: 360,
      y: 140,
      largeur: 310,
      hauteur: 190,
      style: 'attraction',
      libelle: 'Village',
      libelleEn: 'haut',
    },
    {
      id: 'ecran',
      forme: 'rect',
      x: 380,
      y: 250,
      largeur: 120,
      hauteur: 60,
      style: 'scene',
      libelle: 'Écran géant',
    },
    {
      id: 'concerts',
      forme: 'rect',
      x: 530,
      y: 250,
      largeur: 120,
      hauteur: 60,
      style: 'scene',
      libelle: 'Concerts',
    },
    {
      id: 'pc',
      forme: 'rect',
      x: 450,
      y: 360,
      largeur: 220,
      hauteur: 50,
      style: 'batiment',
      libelle: 'PC DDS · préfecture',
    },
    {
      id: 'parking',
      forme: 'rect',
      x: 450,
      y: 430,
      largeur: 220,
      hauteur: 90,
      style: 'parking',
      libelle: 'Parking',
      libelleEn: 'haut',
    },

    {
      id: 'rocade',
      forme: 'rect',
      x: 0,
      y: 604,
      largeur: 1000,
      hauteur: 36,
      style: 'route',
      libelle: 'Rocade (accès secours)',
      libelleX: 300,
    },
  ],

  reperes: [{ id: 'grand-virage', libelle: 'Grand virage', position: { x: 700, y: 588 } }],

  positionsMoyens: {
    /* Coordinations et LAT (non dessinées sur la carte) */
    'coord-circuit': { x: 490, y: 62 },
    'coord-village': { x: 515, y: 200 },
    'coord-campings': { x: 220, y: 340 },
    lat: { x: 560, y: 385 },

    /* Zone 1 : Circuit */
    'ps-tribunes': { x: 300, y: 62 },
    'ps-virage': { x: 860, y: 588 },
    'eq-circuit': { x: 680, y: 62 },
    'vpsp-circuit': { x: 820, y: 15 },

    /* Zone 2 : Village */
    'ps-village': { x: 405, y: 182 },
    'ps-concerts': { x: 590, y: 345 },
    'eq-village-a': { x: 500, y: 190 },
    'eq-village-b': { x: 530, y: 232 },
    'vpsp-village': { x: 680, y: 345 },

    /* Zone 3 : Campings */
    'ps-nord': { x: 170, y: 255 },
    'ps-sud': { x: 180, y: 470 },
    'ps-est': { x: 795, y: 330 },
    'eq-nord': { x: 275, y: 255 },
    'eq-sud': { x: 300, y: 470 },
    'eq-est': { x: 795, y: 410 },
    'vpsp-campings': { x: 230, y: 340 },

    /* Moyens propres du DDS */
    eir: { x: 495, y: 468 },
    'vpsp-r1': { x: 495, y: 500 },
    'vpsp-r2': { x: 560, y: 500 },
    liaison: { x: 425, y: 385 },
  },

  positionsVictimes: {
    v1: { x: 360, y: 450 },
    v2: { x: 800, y: 260 },
    v3: { x: 440, y: 285 },
    v4: { x: 610, y: 200 },
    v5: { x: 635, y: 505 },
  },

  pointEvacuation: { x: 960, y: 15 },

  hopital: { libelle: 'CH du Mans', position: { x: 960, y: 24 } },

  /* ---------- Intervenants extérieurs animés ---------- */
  figurants: [
    { id: 'orage', libelle: 'ORAGE', nom: 'Cellule orageuse', type: 'autre' },
    { id: 'feu', libelle: 'FEU', nom: 'Incendie de tente et de véhicule', type: 'vsav' },
    { id: 'fpt', libelle: 'FPT', nom: 'Engin d’incendie des sapeurs-pompiers', type: 'vsav' },
    { id: 'vsav1', libelle: 'VSAV', nom: 'VSAV (camping Est)', type: 'vsav' },
    { id: 'smur', libelle: 'SMUR', nom: 'SMUR', type: 'smur' },
    { id: 'vsav2', libelle: 'VSAV', nom: 'VSAV (village)', type: 'vsav' },
    { id: 'cos', libelle: 'COS', nom: 'Commandant des opérations de secours', type: 'cos' },
    { id: 'pma', libelle: 'PMA', nom: 'Poste médical avancé', type: 'autre' },
    { id: 'presse', libelle: 'PRESSE', nom: 'Journaliste', type: 'organisateur' },
  ],

  /* ---------- Déroulé des animations ---------- */
  etapes: [
    {
      id: 'c01',
      libelle: 'Le feu se déclare au camping Est',
      declencheur: { injection: 'i05', decalageSecondes: -15 },
      action: {
        type: 'arriver',
        figurant: 'feu',
        depuis: { position: { x: 845, y: 215 } },
        vers: { position: { x: 845, y: 215 } },
        dureeSecondes: 1,
      },
    },
    {
      id: 'c02',
      libelle: 'Un engin d’incendie arrive au camping Est',
      declencheur: { injection: 'i05', decalageSecondes: 120 },
      action: {
        type: 'arriver',
        figurant: 'fpt',
        depuis: { position: { x: 1000, y: 15 } },
        vers: { victime: 'v2', decalage: { x: 70, y: 40 } },
        dureeSecondes: 30,
      },
    },
    {
      id: 'c03',
      libelle: 'Un VSAV rejoint les brûlés du camping Est',
      declencheur: { injection: 'i05', decalageSecondes: 200 },
      action: {
        type: 'arriver',
        figurant: 'vsav1',
        depuis: { position: { x: 1000, y: 15 } },
        vers: { victime: 'v2', decalage: { x: -55, y: 35 } },
        dureeSecondes: 30,
      },
    },
    {
      id: 'c04',
      libelle: 'La cellule orageuse arrive sur le village',
      declencheur: { injection: 'i06', decalageSecondes: -240 },
      action: {
        type: 'arriver',
        figurant: 'orage',
        depuis: { position: { x: 120, y: 345 } },
        vers: { position: { x: 470, y: 345 } },
        dureeSecondes: 240,
      },
    },
    {
      id: 'c05',
      libelle: 'Le VSAV évacue le grand brûlé vers l’hôpital',
      declencheur: { injection: 'i07', decalageSecondes: 0 },
      action: { type: 'partir', figurant: 'vsav1', vers: { position: { x: 960, y: 24 } }, dureeSecondes: 30 },
    },
    {
      id: 'c06',
      libelle: 'Le SMUR arrive à l’écran géant',
      declencheur: { injection: 'i07', decalageSecondes: 60 },
      action: {
        type: 'arriver',
        figurant: 'smur',
        depuis: { position: { x: 0, y: 15 } },
        vers: { victime: 'v3', decalage: { x: -105, y: 0 } },
        dureeSecondes: 30,
      },
    },
    {
      id: 'c07',
      libelle: 'Un VSAV arrive à l’écran géant',
      declencheur: { injection: 'i07', decalageSecondes: 120 },
      action: {
        type: 'arriver',
        figurant: 'vsav2',
        depuis: { position: { x: 0, y: 15 } },
        vers: { victime: 'v3', decalage: { x: 0, y: 60 } },
        dureeSecondes: 30,
      },
    },
    {
      id: 'c08',
      libelle: 'Le COS s’installe à l’ouest de l’écran géant',
      declencheur: { injection: 'i08', decalageSecondes: -30 },
      action: {
        type: 'arriver',
        figurant: 'cos',
        depuis: { position: { x: 0, y: 15 } },
        vers: { position: { x: 330, y: 330 } },
        dureeSecondes: 30,
      },
    },
    {
      id: 'c09',
      libelle: 'La cellule orageuse s’éloigne vers l’est',
      declencheur: { injection: 'i08', decalageSecondes: 0 },
      action: { type: 'partir', figurant: 'orage', vers: { position: { x: 960, y: 345 } }, dureeSecondes: 240 },
    },
    {
      id: 'c10',
      libelle: 'Le PMA s’installe sur le parking',
      declencheur: { injection: 'i08', decalageSecondes: 60 },
      action: {
        type: 'arriver',
        figurant: 'pma',
        depuis: { position: { x: 0, y: 622 } },
        vers: { position: { x: 620, y: 470 } },
        dureeSecondes: 40,
      },
    },
    {
      id: 'c11',
      libelle: 'Un journaliste se présente au PC du DDS',
      declencheur: { injection: 'i09', decalageSecondes: -30 },
      action: {
        type: 'arriver',
        figurant: 'presse',
        depuis: { position: { x: 0, y: 622 } },
        vers: { position: { x: 700, y: 385 } },
        dureeSecondes: 30,
      },
    },
    {
      id: 'c12',
      libelle: 'Le feu du camping Est est éteint',
      declencheur: { injection: 'i10', decalageSecondes: 0 },
      action: { type: 'partir', figurant: 'feu', vers: { position: { x: 845, y: 215 } }, dureeSecondes: 1 },
    },
    {
      id: 'c13',
      libelle: 'Le VSAV du village évacue une victime grave vers l’hôpital',
      declencheur: { injection: 'i11', decalageSecondes: -60 },
      action: { type: 'partir', figurant: 'vsav2', vers: { position: { x: 960, y: 24 } }, dureeSecondes: 35 },
    },
    {
      id: 'c14',
      libelle: 'L’engin d’incendie quitte le camping Est',
      declencheur: { injection: 'i11', decalageSecondes: 0 },
      action: { type: 'partir', figurant: 'fpt', vers: { position: { x: 1000, y: 15 } }, dureeSecondes: 30 },
    },
  ],
};
