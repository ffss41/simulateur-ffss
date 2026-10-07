import type { PlanScenario } from '../scenario';

/**
 * Plan schématique du Festival des Rives (événement fictif), sur les bords de Loire.
 * Le plan mesure 1000 × 640 points. (0, 0) est le coin en haut à gauche.
 */
export const planFestivalRives: PlanScenario = {
  largeur: 1000,
  hauteur: 640,

  zones: [
    {
      id: 'route',
      forme: 'rect',
      x: 0,
      y: 0,
      largeur: 1000,
      hauteur: 40,
      style: 'route',
      libelle: 'Route de la Loire',
    },
    { id: 'parking', forme: 'rect', x: 20, y: 60, largeur: 200, hauteur: 150, style: 'parking', libelle: 'Parking' },
    {
      id: 'entree',
      forme: 'rect',
      x: 260,
      y: 60,
      largeur: 170,
      hauteur: 56,
      style: 'batiment',
      libelle: 'Entrée · contrôles',
    },
    {
      id: 'pc-securite',
      forme: 'rect',
      x: 460,
      y: 60,
      largeur: 140,
      hauteur: 56,
      style: 'batiment',
      libelle: 'PC sécurité',
    },
    { id: 'scene', forme: 'rect', x: 700, y: 70, largeur: 270, hauteur: 100, style: 'scene', libelle: 'Grande scène' },
    {
      id: 'fosse',
      forme: 'rect',
      x: 640,
      y: 190,
      largeur: 330,
      hauteur: 180,
      style: 'attraction',
      libelle: 'Fosse',
      libelleEn: 'haut',
    },
    { id: 'regie', forme: 'rect', x: 480, y: 300, largeur: 90, hauteur: 50, style: 'batiment', libelle: 'Régie' },
    {
      id: 'bars',
      forme: 'rect',
      x: 250,
      y: 320,
      largeur: 160,
      hauteur: 70,
      style: 'attraction',
      libelle: 'Bars · restauration',
    },
    { id: 'camping', forme: 'rect', x: 20, y: 420, largeur: 320, hauteur: 150, style: 'terrain', libelle: 'Camping' },
    { id: 'loire', forme: 'rect', x: 0, y: 590, largeur: 1000, hauteur: 50, style: 'eau', libelle: 'La Loire' },
  ],

  reperes: [
    { id: 'acces-secours', libelle: 'Accès secours', position: { x: 240, y: 250 } },
    { id: 'sortie-sud', libelle: 'Sortie sud (quai)', position: { x: 600, y: 560 } },
  ],

  positionsMoyens: {
    ps1: { x: 590, y: 220 },
    ps2: { x: 345, y: 160 },
    ps3: { x: 380, y: 470 },
    'eq-scene': { x: 590, y: 262 },
    'eq-entree': { x: 345, y: 200 },
    'eq-camping': { x: 380, y: 512 },
    reserve: { x: 530, y: 160 },
    vpsp1: { x: 90, y: 160 },
    vpsp2: { x: 150, y: 160 },
    lat: { x: 530, y: 130 },
  },

  positionsVictimes: {
    v1: { x: 760, y: 260 },
    v2: { x: 285, y: 152 },
    v3: { x: 860, y: 320 },
    v4: { x: 110, y: 525 },
  },

  pointEvacuation: { x: 120, y: 22 },

  hopital: { libelle: 'CH de Blois', position: { x: 960, y: 14 } },

  /* ---------- Intervenants extérieurs animés ---------- */
  figurants: [
    { id: 'foule-a', libelle: 'FOULE', nom: 'Foule de festivaliers', type: 'autre' },
    { id: 'foule-b', libelle: 'FOULE', nom: 'Foule de festivaliers', type: 'autre' },
    { id: 'securite', libelle: 'SÉCU', nom: 'Agents de sécurité du festival', type: 'police' },
    { id: 'smur', libelle: 'SMUR', nom: 'SMUR', type: 'smur' },
    { id: 'cos', libelle: 'COS', nom: 'Commandant des opérations de secours', type: 'cos' },
  ],

  /* ---------- Déroulé des animations ---------- */
  etapes: [
    {
      id: 'c01',
      libelle: 'Des agents de sécurité renforcent les contrôles de l’entrée',
      declencheur: { injection: 'i03', decalageSecondes: 60 },
      action: {
        type: 'arriver',
        figurant: 'securite',
        depuis: { repere: 'acces-secours' },
        vers: { position: { x: 400, y: 132 } },
        dureeSecondes: 20,
      },
    },
    {
      id: 'c02',
      libelle: 'La foule de l’entrée se dirige vers la scène',
      declencheur: { injection: 'i04', decalageSecondes: 60 },
      action: {
        type: 'arriver',
        figurant: 'foule-a',
        depuis: { position: { x: 345, y: 250 } },
        vers: { position: { x: 720, y: 330 } },
        dureeSecondes: 60,
      },
    },
    {
      id: 'c03',
      libelle: 'La foule des bars se masse devant la scène',
      declencheur: { injection: 'i04', decalageSecondes: 90 },
      action: {
        type: 'arriver',
        figurant: 'foule-b',
        depuis: { position: { x: 330, y: 410 } },
        vers: { position: { x: 900, y: 230 } },
        dureeSecondes: 60,
      },
    },
    {
      id: 'c04',
      libelle: 'Annonce de l’orage : une partie de la foule part vers la sortie sud',
      declencheur: { injection: 'i08', decalageSecondes: 60 },
      action: {
        type: 'aller',
        figurant: 'foule-a',
        vers: { repere: 'sortie-sud', decalage: { x: 0, y: -30 } },
        dureeSecondes: 60,
      },
    },
    {
      id: 'c05',
      libelle: 'Annonce de l’orage : l’autre partie rejoint le camping',
      declencheur: { injection: 'i08', decalageSecondes: 75 },
      action: { type: 'aller', figurant: 'foule-b', vers: { position: { x: 240, y: 450 } }, dureeSecondes: 60 },
    },
    {
      id: 'c06',
      libelle: 'Le COS arrive au PC sécurité',
      declencheur: { injection: 'i11', decalageSecondes: -30 },
      action: {
        type: 'arriver',
        figurant: 'cos',
        depuis: { position: { x: 0, y: 20 } },
        vers: { position: { x: 530, y: 100 } },
        dureeSecondes: 20,
      },
    },
    {
      id: 'c07',
      libelle: 'Le SMUR arrive enfin, au PS Scène',
      declencheur: { injection: 'i11', decalageSecondes: 240 },
      action: {
        type: 'arriver',
        figurant: 'smur',
        depuis: { position: { x: 0, y: 20 } },
        vers: { moyen: 'ps1', decalage: { x: -10, y: -42 } },
        dureeSecondes: 25,
      },
    },
  ],
};
