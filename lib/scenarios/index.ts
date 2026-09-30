import type { Scenario } from '../scenario';
import { planFeteVotive } from '../plans/fete-votive';
import { feteVotiveChefPoste } from './fete-votive-chef-poste';

/**
 * Catalogue de tous les scénarios disponibles.
 * Pour ajouter un scénario : créer son fichier dans ce dossier,
 * l'importer ci-dessus, puis l'ajouter dans la liste ci-dessous.
 * Si le scénario a un plan (dossier lib/plans), on l'associe ici.
 */
export const SCENARIOS: Scenario[] = [{ ...feteVotiveChefPoste, plan: planFeteVotive }];

export function trouverScenario(id: string | null | undefined): Scenario | undefined {
  if (!id) return undefined;
  return SCENARIOS.find((s) => s.id === id);
}

/**
 * Vérifie qu'un scénario est cohérent (identifiants uniques, références existantes…).
 * Renvoie la liste des problèmes trouvés ; une liste vide veut dire que tout va bien.
 */
export function verifierScenario(s: Scenario): string[] {
  const problemes: string[] = [];

  const doublons = (ids: string[], quoi: string) => {
    const vus = new Set<string>();
    for (const id of ids) {
      if (vus.has(id)) problemes.push(`${quoi} : l’identifiant « ${id} » est utilisé deux fois.`);
      vus.add(id);
    }
  };

  doublons(
    s.moyens.map((m) => m.id),
    'Moyens',
  );
  doublons(
    s.acteurs.map((a) => a.id),
    'Acteurs',
  );
  doublons(
    s.victimes.map((v) => v.id),
    'Victimes',
  );
  doublons(
    s.chronologie.map((i) => i.id),
    'Chronologie',
  );
  doublons(
    s.criteres.map((c) => c.id),
    'Critères',
  );

  const idsMoyens = new Set(s.moyens.map((m) => m.id));
  const idsActeurs = new Set(s.acteurs.map((a) => a.id));
  const idsVictimes = new Set(s.victimes.map((v) => v.id));

  for (const m of s.moyens) {
    if (m.rattachement && !idsMoyens.has(m.rattachement)) {
      problemes.push(`Moyen « ${m.indicatif} » : rattaché à « ${m.rattachement} », qui n’existe pas.`);
    }
  }

  for (const i of s.chronologie) {
    if (!idsActeurs.has(i.emetteur)) {
      problemes.push(`Chronologie « ${i.id} » : l’émetteur « ${i.emetteur} » n’existe pas dans les acteurs.`);
    }
    if (i.victime && !idsVictimes.has(i.victime)) {
      problemes.push(`Chronologie « ${i.id} » : la victime « ${i.victime} » n’existe pas.`);
    }
    if (i.minute < 0 || i.minute > s.dureeMinutes) {
      problemes.push(`Chronologie « ${i.id} » : la minute ${i.minute} sort de la durée de l’exercice.`);
    }
  }

  // Plan : chaque moyen et chaque victime doit avoir une position, et rien d'inconnu
  if (s.plan) {
    for (const m of s.moyens) {
      if (!s.plan.positionsMoyens[m.id]) problemes.push(`Plan : le moyen « ${m.indicatif} » n’a pas de position.`);
    }
    for (const v of s.victimes) {
      if (!s.plan.positionsVictimes[v.id]) problemes.push(`Plan : la victime « ${v.id} » n’a pas de position.`);
    }
    for (const id of Object.keys(s.plan.positionsMoyens)) {
      if (!idsMoyens.has(id)) problemes.push(`Plan : position donnée pour un moyen inconnu « ${id} ».`);
    }
    for (const id of Object.keys(s.plan.positionsVictimes)) {
      if (!idsVictimes.has(id)) problemes.push(`Plan : position donnée pour une victime inconnue « ${id} ».`);
    }
  }

  return problemes;
}
