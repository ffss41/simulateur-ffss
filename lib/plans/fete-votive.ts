import type { PlanScenario } from '../scenario';

/**
 * Plan schématique de la fête votive de Saint-Martin-des-Prés (commune fictive).
 * Le plan mesure 1000 × 640 points. (0, 0) est le coin en haut à gauche.
 */
export const planFeteVotive: PlanScenario = {
  largeur: 1000,
  hauteur: 640,

  zones: [
    { id: 'route', forme: 'rect', x: 0, y: 0, largeur: 1000, hauteur: 44, style: 'route', libelle: 'Route de Blois' },
    { id: 'parking', forme: 'rect', x: 20, y: 70, largeur: 220, hauteur: 170, style: 'parking', libelle: 'Parking' },
    {
      id: 'stade',
      forme: 'rect',
      x: 290,
      y: 92,
      largeur: 400,
      hauteur: 228,
      style: 'terrain',
      libelle: 'Stade municipal',
    },
    {
      id: 'vestiaires',
      forme: 'rect',
      x: 720,
      y: 80,
      largeur: 110,
      hauteur: 60,
      style: 'batiment',
      libelle: 'Vestiaires',
    },
    { id: 'buvette', forme: 'rect', x: 190, y: 370, largeur: 140, hauteur: 60, style: 'batiment', libelle: 'Buvette' },
    {
      id: 'fete-foraine',
      forme: 'rect',
      x: 370,
      y: 355,
      largeur: 360,
      hauteur: 180,
      style: 'attraction',
      libelle: 'Fête foraine',
      libelleEn: 'haut',
    },
    { id: 'grande-roue', forme: 'cercle', x: 450, y: 465, rayon: 45, style: 'attraction', libelle: 'Grande roue' },
    {
      id: 'autos',
      forme: 'rect',
      x: 555,
      y: 415,
      largeur: 150,
      hauteur: 65,
      style: 'attraction',
      libelle: 'Autos-tamponneuses',
    },
    { id: 'scene', forme: 'rect', x: 770, y: 355, largeur: 190, hauteur: 110, style: 'scene', libelle: 'Scène du bal' },
    {
      id: 'tir',
      forme: 'rect',
      x: 620,
      y: 565,
      largeur: 350,
      hauteur: 55,
      style: 'danger',
      libelle: 'Zone de tir du feu d’artifice',
    },
  ],

  reperes: [
    { id: 'entree-nord', libelle: 'Entrée nord', position: { x: 500, y: 62 } },
    { id: 'acces-sud', libelle: 'Accès piétons sud', position: { x: 110, y: 612 } },
  ],

  positionsMoyens: {
    ps: { x: 775, y: 190 },
    eq1: { x: 745, y: 238 },
    eq2: { x: 805, y: 238 },
    vpsp: { x: 440, y: 66 },
  },

  positionsVictimes: {
    v1: { x: 230, y: 458 },
    v2: { x: 352, y: 392 },
    v3: { x: 630, y: 508 },
    v4: { x: 632, y: 66 },
  },

  pointEvacuation: { x: 500, y: 22 },
};
