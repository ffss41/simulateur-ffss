'use client';

import { useState } from 'react';
import CarteSituation from './CarteSituation';
import {
  cloturerIntervention,
  enregistrerMouvement,
  infosStatut,
  ISSUES_INTERVENTION,
  lireSituation,
  moyensEngageables,
  STATUTS_MOYEN,
  STATUTS_SUR_INTERVENTION,
} from '../lib/situation';
import type { EtatIntervention } from '../lib/situation';
import type { CouleurReperage, Moyen, Scenario } from '../lib/scenario';
import type { Evenement, StatutMoyen } from '../lib/types';

type Props = {
  scenario: Scenario;
  sessionId: string;
  moiId: string;
  evenements: Evenement[];
  /** L'animateur voit en plus la gravité réelle des victimes */
  vue: 'animateur' | 'stagiaire';
  /** Exercice terminé : plus de modification possible */
  desactive: boolean;
  /** Ce qu'il faut afficher : tout, seulement la carte, ou seulement les listes (onglets du téléphone) */
  parties?: 'tout' | 'carte' | 'listes';
};

const COULEUR_GRAVITE: Record<CouleurReperage, string> = {
  vert: '#2f9e44',
  jaune: '#f2c94c',
  rouge: '#c92a2a',
  noir: '#1b1b1b',
};

const champ =
  'h-10 w-full rounded-lg border border-[#c3ccd6] bg-white px-2 text-sm text-encre focus:ring-2 focus:ring-marine focus:outline-none';

/** Couleurs des pastilles de statut, assez foncées pour un texte blanc lisible */
const FOND_PASTILLE: Record<StatutMoyen, string> = {
  disponible: '#2b8a3e',
  en_route: '#c2410c',
  sur_place: '#c92a2a',
  evacuation: '#6741d9',
  indisponible: '#5b6b7c',
};

/** Vrai si la couleur est claire (il faut alors écrire en foncé dessus) */
function texteClair(couleur: string): boolean {
  const r = parseInt(couleur.slice(1, 3), 16);
  const v = parseInt(couleur.slice(3, 5), 16);
  const b = parseInt(couleur.slice(5, 7), 16);
  return 0.299 * r + 0.587 * v + 0.114 * b > 150;
}

function heure(iso: string | null): string {
  return iso ? new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
}

function Pastille({ statut, suffixe }: { statut: StatutMoyen; suffixe?: string }) {
  return (
    <span
      className="inline-block shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap text-white"
      style={{ backgroundColor: FOND_PASTILLE[statut] }}
    >
      {infosStatut(statut).libelle}
      {suffixe}
    </span>
  );
}

export default function TableauSituation({
  scenario,
  sessionId,
  moiId,
  evenements,
  vue,
  desactive,
  parties = 'tout',
}: Props) {
  const avecCarte = parties !== 'listes';
  const avecListes = parties !== 'carte';
  const situation = lireSituation(scenario, evenements);
  const moyens = moyensEngageables(scenario);
  const ouvertes = situation.interventions.filter((i) => !i.cloturee);
  const terminees = situation.interventions.filter((i) => i.cloturee);
  const disponibles = moyens.filter((m) => situation.moyens.get(m.id)?.statut === 'disponible');

  // Scénarios inter-associatifs : les moyens sont regroupés par association, puis les moyens communs
  const associations = scenario.associations ?? [];
  const groupes: {
    id: string;
    titre: string | null;
    couleur: string | null;
    lettre: string | null;
    moyens: Moyen[];
  }[] =
    associations.length > 0
      ? [
          ...associations.map((a) => ({
            id: a.id,
            titre: a.nom,
            couleur: a.couleur,
            lettre: a.lettre,
            moyens: moyens.filter((m) => m.association === a.id),
          })),
          {
            id: '_commun',
            titre: 'Moyens communs',
            couleur: null,
            lettre: null,
            moyens: moyens.filter((m) => !associations.some((a) => a.id === m.association)),
          },
        ].filter((g) => g.moyens.length > 0)
      : [{ id: '_tous', titre: null, couleur: null, lettre: null, moyens }];

  // Formulaire de modification d'un moyen
  const [moyenEnEdition, setMoyenEnEdition] = useState<string | null>(null);
  const [nouveauStatut, setNouveauStatut] = useState<StatutMoyen>('en_route');
  const [nouvelleIntervention, setNouvelleIntervention] = useState('');

  // Formulaire de clôture d'une intervention
  const [interventionACloturer, setInterventionACloturer] = useState<string | null>(null);
  const [issue, setIssue] = useState<string>(ISSUES_INTERVENTION[0]);

  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  function ouvrirEdition(idMoyen: string) {
    const etat = situation.moyens.get(idMoyen);
    setMoyenEnEdition(idMoyen);
    setInterventionACloturer(null);
    // Proposition par défaut : un moyen disponible part « en route » sur la première intervention sans moyen
    if (etat?.statut === 'disponible') {
      setNouveauStatut('en_route');
      setNouvelleIntervention(ouvertes.find((i) => i.moyensIds.length === 0)?.id ?? ouvertes[0]?.id ?? '');
    } else {
      setNouveauStatut(etat?.statut ?? 'disponible');
      setNouvelleIntervention(etat?.interventionId ?? '');
    }
  }

  const besoinIntervention = STATUTS_SUR_INTERVENTION.includes(nouveauStatut);

  async function validerMouvement() {
    const moyen = moyens.find((m) => m.id === moyenEnEdition);
    if (!moyen) return;
    const intervention = besoinIntervention ? (ouvertes.find((i) => i.id === nouvelleIntervention) ?? null) : null;
    if (besoinIntervention && !intervention) {
      setErreur('Choisis l’intervention concernée.');
      return;
    }
    setEnCours(true);
    setErreur(null);
    const probleme = await enregistrerMouvement(sessionId, moiId, moyen, nouveauStatut, intervention);
    if (probleme) setErreur(probleme);
    else setMoyenEnEdition(null);
    setEnCours(false);
  }

  async function validerCloture(intervention: EtatIntervention) {
    setEnCours(true);
    setErreur(null);
    const probleme = await cloturerIntervention(sessionId, moiId, intervention, issue);
    if (probleme) setErreur(probleme);
    else setInterventionACloturer(null);
    setEnCours(false);
  }

  const indicatif = (id: string) => moyens.find((m) => m.id === id)?.indicatif ?? id;
  // Numéro de chaque intervention, dans l'ordre d'ouverture (le même que sur la carte)
  const numero = (id: string) => situation.interventions.findIndex((i) => i.id === id) + 1;

  const boutonSecondaire =
    'h-9 shrink-0 rounded-lg border border-marine px-3 text-sm font-semibold text-marine disabled:opacity-50';
  const boutonPrincipal = 'h-10 rounded-lg bg-marine px-4 text-sm font-semibold text-white disabled:opacity-50';
  const titreCadre = 'text-[13px] font-bold tracking-[0.08em] text-marine uppercase';

  /** Une ligne de la liste des moyens : nom, statut, heure, et formulaire de modification */
  const ligneMoyen = (m: Moyen) => {
    const etat = situation.moyens.get(m.id);
    if (!etat) return null;
    const enEdition = moyenEnEdition === m.id;
    const surIntervention =
      etat.interventionId && STATUTS_SUR_INTERVENTION.includes(etat.statut) ? etat.interventionId : null;

    return (
      <li key={m.id} className="flex flex-col gap-2 py-2.5 first:pt-0 last:pb-0">
        {/* Nom, statut et heure les uns sous les autres : rien ne se chevauche, même en colonne étroite */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col items-start gap-1">
            <span className="font-semibold">{m.indicatif}</span>
            <Pastille statut={etat.statut} suffixe={surIntervention ? ` · n°${numero(surIntervention)}` : ''} />
            {etat.depuis && <span className="text-xs text-doux">depuis {heure(etat.depuis)}</span>}
          </div>
          {!desactive && !enEdition && (
            <button type="button" onClick={() => ouvrirEdition(m.id)} className={boutonSecondaire}>
              {etat.statut === 'disponible' ? 'Engager' : 'Modifier'}
            </button>
          )}
        </div>

        {enEdition && (
          <div className="flex flex-col gap-2 rounded-lg bg-voile p-3">
            <label className="flex flex-col gap-1 text-xs font-semibold text-doux">
              Nouveau statut
              <select
                className={champ}
                value={nouveauStatut}
                onChange={(e) => setNouveauStatut(e.target.value as StatutMoyen)}
              >
                {STATUTS_MOYEN.map((st) => (
                  <option key={st.valeur} value={st.valeur}>
                    {st.libelle}
                  </option>
                ))}
              </select>
            </label>
            {besoinIntervention && (
              <label className="flex flex-col gap-1 text-xs font-semibold text-doux">
                Intervention
                <select
                  className={champ}
                  value={nouvelleIntervention}
                  onChange={(e) => setNouvelleIntervention(e.target.value)}
                >
                  <option value="">— Choisir —</option>
                  {ouvertes.map((i) => (
                    <option key={i.id} value={i.id}>
                      n°{numero(i.id)} · {i.libelle}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {besoinIntervention && ouvertes.length === 0 && (
              <p className="text-xs text-doux">Aucune intervention en cours pour l’instant.</p>
            )}
            <div className="flex gap-2">
              <button type="button" onClick={validerMouvement} disabled={enCours} className={boutonPrincipal}>
                Valider
              </button>
              <button
                type="button"
                onClick={() => setMoyenEnEdition(null)}
                className="h-10 px-3 text-sm font-semibold text-doux"
              >
                Annuler
              </button>
            </div>
          </div>
        )}
      </li>
    );
  };

  const blocMoyens = (
    <div className="flex flex-col gap-3 rounded-xl border border-trait bg-white p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className={titreCadre}>Moyens</h3>
        {!scenario.plan && (
          <span className="text-sm text-doux">
            {disponibles.length} / {moyens.length} disponible{disponibles.length > 1 ? 's' : ''}
          </span>
        )}
      </div>
      {groupes.map((g) => {
        const dispo = g.moyens.filter((m) => situation.moyens.get(m.id)?.statut === 'disponible').length;
        return (
          <div key={g.id} className="flex flex-col gap-2">
            {g.titre && (
              <div className="flex items-center justify-between gap-2 border-b border-voile pb-1.5">
                <span className="inline-flex items-center gap-2 text-sm font-bold">
                  <span
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold"
                    style={{
                      backgroundColor: g.couleur ?? '#5b6b7c',
                      color: g.couleur && texteClair(g.couleur) ? '#14202e' : '#ffffff',
                    }}
                  >
                    {g.lettre ?? '•'}
                  </span>
                  {g.titre}
                </span>
                <span className="text-xs text-doux">
                  {dispo} / {g.moyens.length} dispo.
                </span>
              </div>
            )}
            <ul className="flex flex-col divide-y divide-voile">{g.moyens.map(ligneMoyen)}</ul>
          </div>
        );
      })}
    </div>
  );

  const blocInterventions = (
    <div className="flex flex-col gap-3 rounded-xl border border-trait bg-white p-4">
      <h3 className={titreCadre}>Interventions ({ouvertes.length})</h3>
      {ouvertes.length === 0 ? (
        <p className="text-sm text-doux">Aucune intervention en cours.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-voile">
          {ouvertes.map((i) => (
            <li key={i.id} className="flex flex-col gap-1.5 py-2.5 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-baseline gap-2">
                  {vue === 'animateur' && (
                    <span
                      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: COULEUR_GRAVITE[i.victime.gravite] }}
                      title={`Gravité réelle : ${i.victime.gravite}`}
                    />
                  )}
                  <span className="font-mono font-semibold">n°{numero(i.id)}</span>
                  <span className="text-sm">{i.libelle}</span>
                </div>
                {!desactive && interventionACloturer !== i.id && (
                  <button
                    type="button"
                    onClick={() => {
                      setInterventionACloturer(i.id);
                      setMoyenEnEdition(null);
                      setIssue(ISSUES_INTERVENTION[0]);
                    }}
                    className="h-9 shrink-0 rounded-lg border border-[#8a99a8] px-3 text-sm font-semibold text-doux"
                  >
                    Clôturer
                  </button>
                )}
              </div>
              <p className="text-xs text-doux">
                depuis {heure(i.ouverteLe)} ·{' '}
                {i.moyensIds.length > 0 ? (
                  <span>{i.moyensIds.map(indicatif).join(', ')}</span>
                ) : (
                  <span className="font-bold text-intervention">aucun moyen engagé</span>
                )}
              </p>

              {interventionACloturer === i.id && (
                <div className="flex flex-col gap-2 rounded-lg bg-voile p-3">
                  <label className="flex flex-col gap-1 text-xs font-semibold text-doux">
                    Issue de l’intervention
                    <select className={champ} value={issue} onChange={(e) => setIssue(e.target.value)}>
                      {ISSUES_INTERVENTION.map((texte) => (
                        <option key={texte} value={texte}>
                          {texte}
                        </option>
                      ))}
                    </select>
                  </label>
                  {i.moyensIds.length > 0 && (
                    <p className="text-xs text-doux">
                      Pense ensuite à remettre {i.moyensIds.map(indicatif).join(', ')} en « Disponible ».
                    </p>
                  )}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => validerCloture(i)}
                      disabled={enCours}
                      className={boutonPrincipal}
                    >
                      Clôturer
                    </button>
                    <button
                      type="button"
                      onClick={() => setInterventionACloturer(null)}
                      className="h-10 px-3 text-sm font-semibold text-doux"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {terminees.length > 0 && (
        <details className="border-t border-voile pt-2">
          <summary className="cursor-pointer text-xs font-bold tracking-[0.08em] text-doux uppercase">
            Terminées ({terminees.length})
          </summary>
          <ul className="mt-2 flex flex-col gap-1 text-sm">
            {terminees.map((i) => (
              <li key={i.id}>
                <span className="font-mono font-semibold">n°{numero(i.id)}</span> {i.libelle}
                <span className="text-doux">
                  {' '}
                  · {i.issue} · {heure(i.clotureLe)}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      {avecListes && disponibles.length === 0 && (
        <p
          role="alert"
          className="rounded-xl border-2 border-intervention bg-[#fff5f5] px-4 py-3 text-sm font-bold text-intervention"
        >
          ⚠ Plus aucun moyen disponible : la continuité du dispositif n’est plus assurée.
        </p>
      )}

      {erreur && <p className="text-sm text-intervention">{erreur}</p>}

      {avecCarte && !scenario.plan && parties === 'carte' && (
        <p className="rounded-xl border border-trait bg-white p-4 text-sm text-doux">Ce scénario n’a pas de plan.</p>
      )}

      {avecCarte && scenario.plan && (
        <section className="overflow-hidden rounded-xl border border-trait bg-white">
          <div className="flex items-center justify-between gap-2 px-4 py-3">
            <h2 className="text-base font-bold">Plan du dispositif</h2>
            <span className="text-sm text-doux">
              {disponibles.length} / {moyens.length} moyen{moyens.length > 1 ? 's' : ''} disponible
              {disponibles.length > 1 ? 's' : ''}
            </span>
          </div>
          <CarteSituation
            scenario={scenario}
            plan={scenario.plan}
            situation={situation}
            evenements={evenements}
            sessionId={sessionId}
            moiId={moiId}
            vue={vue}
            desactive={desactive}
          />
        </section>
      )}

      {avecListes && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
          {blocMoyens}
          {blocInterventions}
        </div>
      )}
    </div>
  );
}
