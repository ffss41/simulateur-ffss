import type { Cible, Scenario } from '../scenario';
import { planFetesBayonne } from '../plans/fetes-bayonne';
import { planFeteVotive } from '../plans/fete-votive';
import { planFestivalRives } from '../plans/festival-rives';
import { planFouleesLoire } from '../plans/foulees-loire';
import { planQuatorzeJuillet } from '../plans/quatorze-juillet';
import { planVingtQuatreHeures } from '../plans/vingt-quatre-heures';
import { fetesBayonneCoordinateur } from './fetes-bayonne-coordinateur';
import { feteVotiveChefPoste } from './fete-votive-chef-poste';
import { festivalRivesChefSecteur } from './festival-rives-chef-secteur';
import { fouleesLoireChefEquipe } from './foulees-loire-chef-equipe';
import { quatorzeJuilletChefDispositif } from './quatorze-juillet-chef-dispositif';
import { vingtQuatreHeuresDds } from './vingt-quatre-heures-dds';

/**
 * Catalogue de tous les scénarios disponibles.
 * Pour ajouter un scénario : créer son fichier dans ce dossier,
 * l'importer ci-dessus, puis l'ajouter dans la liste ci-dessous.
 * Si le scénario a un plan (dossier lib/plans), on l'associe ici.
 */
export const SCENARIOS: Scenario[] = [
  { ...fouleesLoireChefEquipe, plan: planFouleesLoire },
  { ...feteVotiveChefPoste, plan: planFeteVotive },
  { ...festivalRivesChefSecteur, plan: planFestivalRives },
  { ...quatorzeJuilletChefDispositif, plan: planQuatorzeJuillet },
  { ...fetesBayonneCoordinateur, plan: planFetesBayonne },
  { ...vingtQuatreHeuresDds, plan: planVingtQuatreHeures },
];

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

  // Associations (scénarios inter-associatifs) : identifiants uniques, couleurs valides, et moyens rattachés à une association connue
  const associations = s.associations ?? [];
  doublons(
    associations.map((a) => a.id),
    'Associations',
  );
  const idsAssociations = new Set(associations.map((a) => a.id));
  for (const a of associations) {
    if (!/^#[0-9a-fA-F]{6}$/.test(a.couleur)) {
      problemes.push(`Association « ${a.nom} » : la couleur « ${a.couleur} » doit être au format #rrggbb.`);
    }
  }
  for (const m of s.moyens) {
    if (m.association && !idsAssociations.has(m.association)) {
      problemes.push(`Moyen « ${m.indicatif} » : l’association « ${m.association} » n’existe pas.`);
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

    // Animations de la carte : messages, intervenants, lieux et zones doivent exister
    const plan = s.plan;
    const idsInjections = new Set(s.chronologie.map((i) => i.id));
    const idsFigurants = new Set((plan.figurants ?? []).map((f) => f.id));
    const idsZones = new Set(plan.zones.map((z) => z.id));
    const idsReperes = new Set(plan.reperes.map((r) => r.id));
    doublons(
      (plan.etapes ?? []).map((e) => e.id),
      'Carte',
    );
    const verifierCible = (etape: string, cible: Cible) => {
      if ('repere' in cible && !idsReperes.has(cible.repere)) {
        problemes.push(`Carte « ${etape} » : le repère « ${cible.repere} » n’existe pas.`);
      }
      if ('victime' in cible && !plan.positionsVictimes[cible.victime]) {
        problemes.push(`Carte « ${etape} » : la victime « ${cible.victime} » n’a pas de position.`);
      }
      if ('moyen' in cible && !plan.positionsMoyens[cible.moyen]) {
        problemes.push(`Carte « ${etape} » : le moyen « ${cible.moyen} » n’a pas de position.`);
      }
    };
    for (const e of plan.etapes ?? []) {
      if (!idsInjections.has(e.declencheur.injection)) {
        problemes.push(`Carte « ${e.id} » : le message « ${e.declencheur.injection} » n’existe pas.`);
      }
      if (e.action.type === 'feu_artifice') {
        if (!idsZones.has(e.action.zone))
          problemes.push(`Carte « ${e.id} » : la zone « ${e.action.zone} » n’existe pas.`);
        continue;
      }
      if (!idsFigurants.has(e.action.figurant)) {
        problemes.push(`Carte « ${e.id} » : l’intervenant « ${e.action.figurant} » n’existe pas.`);
      }
      verifierCible(e.id, e.action.vers);
      if (e.action.type === 'arriver') verifierCible(e.id, e.action.depuis);
    }
  }

  return problemes;
}
