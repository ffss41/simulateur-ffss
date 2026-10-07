import type { PlanScenario } from '../scenario';

/**
 * Plan schématique du ravitaillement du km 15 des Foulées de la Loire (événement fictif).
 * Le plan mesure 1000 × 640 points. (0, 0) est le coin en haut à gauche.
 */
export const planFouleesLoire: PlanScenario = {
  largeur: 1000,
  hauteur: 640,

  zones: [
    {
      id: 'rue-acces',
      forme: 'rect',
      x: 140,
      y: 0,
      largeur: 70,
      hauteur: 640,
      style: 'route',
    },
    {
      id: 'parcours',
      forme: 'rect',
      x: 0,
      y: 240,
      largeur: 1000,
      hauteur: 110,
      style: 'route',
      libelle: 'Avenue de la Loire · parcours de la course →',
      libelleEn: 'haut',
    },
    {
      id: 'place',
      forme: 'rect',
      x: 300,
      y: 60,
      largeur: 400,
      hauteur: 150,
      style: 'parking',
      libelle: 'Place du Marché',
    },
    {
      id: 'cafe',
      forme: 'rect',
      x: 760,
      y: 70,
      largeur: 190,
      hauteur: 120,
      style: 'batiment',
      libelle: 'Café (terrasse)',
    },
    {
      id: 'ravitaillement',
      forme: 'rect',
      x: 450,
      y: 362,
      largeur: 170,
      hauteur: 44,
      style: 'attraction',
      libelle: 'Ravitaillement km 15',
    },
    {
      id: 'immeubles',
      forme: 'rect',
      x: 230,
      y: 440,
      largeur: 190,
      hauteur: 160,
      style: 'batiment',
      libelle: 'Immeubles',
    },
    {
      id: 'square',
      forme: 'rect',
      x: 450,
      y: 440,
      largeur: 200,
      hauteur: 160,
      style: 'terrain',
      libelle: 'Square ombragé',
    },
    { id: 'mairie', forme: 'rect', x: 690, y: 440, largeur: 270, hauteur: 160, style: 'batiment', libelle: 'Mairie' },
  ],

  reperes: [
    { id: 'acces-secours', libelle: 'Accès secours (rue Denis-Papin)', position: { x: 175, y: 100 } },
    { id: 'carrefour', libelle: 'Carrefour', position: { x: 175, y: 230 } },
  ],

  positionsMoyens: {
    b1: { x: 410, y: 384 },
    sam: { x: 660, y: 384 },
  },

  positionsVictimes: {
    v1: { x: 535, y: 330 },
    v2: { x: 650, y: 312 },
    v3: { x: 820, y: 330 },
  },

  pointEvacuation: { x: 175, y: 30 },

  hopital: { libelle: 'CH de Blois', position: { x: 300, y: 14 } },

  /* ---------- Intervenants extérieurs animés ---------- */
  figurants: [
    { id: 'signaleur', libelle: 'SIGNALEUR', nom: 'Signaleur de la course', type: 'organisateur' },
    { id: 'peloton-a', libelle: 'COUREURS', nom: 'Groupe de coureurs', type: 'autre' },
    { id: 'peloton-b', libelle: 'COUREURS', nom: 'Groupe de coureurs', type: 'autre' },
    { id: 'peloton-c', libelle: 'PELOTON', nom: 'Peloton principal', type: 'autre' },
    { id: 'vpsp', libelle: 'VPSP', nom: 'VPSP du poste de secours', type: 'vsav' },
    { id: 'smur', libelle: 'SMUR', nom: 'SMUR', type: 'smur' },
  ],

  /* ---------- Déroulé des animations ---------- */
  etapes: [
    {
      id: 'c01',
      libelle: 'Le signaleur prend position au carrefour',
      declencheur: { injection: 'i01', decalageSecondes: 0 },
      action: {
        type: 'arriver',
        figurant: 'signaleur',
        depuis: { position: { x: 175, y: 0 } },
        vers: { repere: 'carrefour', decalage: { x: 95, y: -28 } },
        dureeSecondes: 10,
      },
    },
    {
      id: 'c02',
      libelle: 'Un premier groupe de coureurs passe devant le ravitaillement',
      declencheur: { injection: 'i02', decalageSecondes: -60 },
      action: {
        type: 'arriver',
        figurant: 'peloton-a',
        depuis: { position: { x: 0, y: 270 } },
        vers: { position: { x: 960, y: 270 } },
        dureeSecondes: 40,
      },
    },
    {
      id: 'c03',
      libelle: 'Le premier groupe sort du plan',
      declencheur: { injection: 'i02', decalageSecondes: -20 },
      action: { type: 'partir', figurant: 'peloton-a', vers: { position: { x: 1000, y: 270 } }, dureeSecondes: 2 },
    },
    {
      id: 'c04',
      libelle: 'Un second groupe de coureurs arrive au moment de la chute',
      declencheur: { injection: 'i04', decalageSecondes: -30 },
      action: {
        type: 'arriver',
        figurant: 'peloton-b',
        depuis: { position: { x: 0, y: 320 } },
        vers: { position: { x: 960, y: 320 } },
        dureeSecondes: 40,
      },
    },
    {
      id: 'c05',
      libelle: 'Le second groupe sort du plan',
      declencheur: { injection: 'i04', decalageSecondes: 10 },
      action: { type: 'partir', figurant: 'peloton-b', vers: { position: { x: 1000, y: 320 } }, dureeSecondes: 2 },
    },
    {
      id: 'c06',
      libelle: 'Le VPSP arrive par la rue Denis-Papin et s’arrête avant le carrefour',
      declencheur: { injection: 'i09', decalageSecondes: 30 },
      action: {
        type: 'arriver',
        figurant: 'vpsp',
        depuis: { position: { x: 175, y: 0 } },
        vers: { position: { x: 175, y: 178 } },
        dureeSecondes: 20,
      },
    },
    {
      id: 'c07',
      libelle: 'Le SMUR arrive derrière le VPSP',
      declencheur: { injection: 'i09', decalageSecondes: 45 },
      action: {
        type: 'arriver',
        figurant: 'smur',
        depuis: { position: { x: 175, y: 0 } },
        vers: { position: { x: 175, y: 140 } },
        dureeSecondes: 20,
      },
    },
    {
      id: 'c08',
      libelle: 'Le peloton principal bloque le carrefour',
      declencheur: { injection: 'i10', decalageSecondes: -40 },
      action: {
        type: 'arriver',
        figurant: 'peloton-c',
        depuis: { position: { x: 0, y: 295 } },
        vers: { position: { x: 175, y: 295 } },
        dureeSecondes: 20,
      },
    },
    {
      id: 'c09',
      libelle: 'Le peloton dégage le carrefour (couloir ouvert)',
      declencheur: { injection: 'i10', decalageSecondes: 50 },
      action: { type: 'partir', figurant: 'peloton-c', vers: { position: { x: 1000, y: 295 } }, dureeSecondes: 30 },
    },
    {
      id: 'c10',
      libelle: 'Le VPSP rejoint le coureur en coup de chaleur',
      declencheur: { injection: 'i10', decalageSecondes: 60 },
      action: {
        type: 'aller',
        figurant: 'vpsp',
        vers: { victime: 'v3', decalage: { x: -70, y: -45 } },
        dureeSecondes: 25,
      },
    },
    {
      id: 'c11',
      libelle: 'Le SMUR rejoint le coureur en coup de chaleur',
      declencheur: { injection: 'i10', decalageSecondes: 65 },
      action: {
        type: 'aller',
        figurant: 'smur',
        vers: { victime: 'v3', decalage: { x: 70, y: -45 } },
        dureeSecondes: 25,
      },
    },
  ],
};
