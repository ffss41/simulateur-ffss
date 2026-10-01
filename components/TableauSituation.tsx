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
import type { CouleurReperage, Scenario } from '../lib/scenario';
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
};

const COULEUR_GRAVITE: Record<CouleurReperage, string> = {
  vert: '#2f9e44',
  jaune: '#f2c94c',
  rouge: '#c92a2a',
  noir: '#1b1b1b',
};

const champ = 'w-full rounded-md border border-[#c9d2dc] bg-white px-2 py-1.5 text-sm text-[#1b2733]';

function heure(iso: string | null): string {
  return iso ? new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
}

function Pastille({ statut }: { statut: StatutMoyen }) {
  const infos = infosStatut(statut);
  return (
    <span
      className="inline-block rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
      style={{ backgroundColor: infos.couleur }}
    >
      {infos.libelle}
    </span>
  );
}

export default function TableauSituation({ scenario, sessionId, moiId, evenements, vue, desactive }: Props) {
  const situation = lireSituation(scenario, evenements);
  const moyens = moyensEngageables(scenario);
  const ouvertes = situation.interventions.filter((i) => !i.cloturee);
  const terminees = situation.interventions.filter((i) => i.cloturee);
  const disponibles = moyens.filter((m) => situation.moyens.get(m.id)?.statut === 'disponible');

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
  const libelleIntervention = (id: string | null) => situation.interventions.find((i) => i.id === id)?.libelle;

  return (
    <section className="rounded-lg bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3e8ee] p-4">
        <h2 className="text-lg font-bold">Tableau de situation</h2>
        <p className="text-sm text-[#5b6b7c]">
          {disponibles.length} / {moyens.length} moyen{moyens.length > 1 ? 's' : ''} disponible
          {disponibles.length > 1 ? 's' : ''}
        </p>
      </header>

      <div className="space-y-5 p-4">
        {disponibles.length === 0 && (
          <p className="rounded-md border-2 border-[#c92a2a] bg-[#fff5f5] px-3 py-2 text-sm font-bold text-[#c92a2a]">
            ⚠ Plus aucun moyen disponible : la continuité du dispositif n’est plus assurée.
          </p>
        )}

        {erreur && <p className="text-sm text-[#c92a2a]">{erreur}</p>}

        {/* ---------- Carte (si le scénario a un plan) ---------- */}
        {scenario.plan && (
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
        )}

        {/* ---------- Moyens ---------- */}
        <div>
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-[#1d3a5f]">Moyens</h3>
          <ul className="space-y-2">
            {moyens.map((m) => {
              const etat = situation.moyens.get(m.id);
              if (!etat) return null;
              const enEdition = moyenEnEdition === m.id;
              const surIntervention = libelleIntervention(etat.interventionId);

              return (
                <li key={m.id} className="rounded-md border border-[#e3e8ee] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{m.indicatif}</span>
                      <Pastille statut={etat.statut} />
                      {etat.depuis && <span className="text-xs text-[#5b6b7c]">depuis {heure(etat.depuis)}</span>}
                    </div>
                    {!desactive && !enEdition && (
                      <button
                        type="button"
                        onClick={() => ouvrirEdition(m.id)}
                        className="rounded-md border border-[#1d3a5f] px-3 py-1 text-sm font-semibold text-[#1d3a5f]"
                      >
                        {etat.statut === 'disponible' ? 'Engager' : 'Modifier'}
                      </button>
                    )}
                  </div>

                  {surIntervention && STATUTS_SUR_INTERVENTION.includes(etat.statut) && (
                    <p className="mt-1 text-sm">
                      Sur : n°{numero(etat.interventionId ?? '')} · {surIntervention}
                    </p>
                  )}

                  {enEdition && (
                    <div className="mt-3 space-y-2 rounded-md bg-[#eef1f4] p-3">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <label className="block">
                          <span className="mb-1 block text-xs font-medium">Nouveau statut</span>
                          <select
                            className={champ}
                            value={nouveauStatut}
                            onChange={(e) => setNouveauStatut(e.target.value as StatutMoyen)}
                          >
                            {STATUTS_MOYEN.map((s) => (
                              <option key={s.valeur} value={s.valeur}>
                                {s.libelle}
                              </option>
                            ))}
                          </select>
                        </label>
                        {besoinIntervention && (
                          <label className="block">
                            <span className="mb-1 block text-xs font-medium">Intervention</span>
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
                      </div>
                      {besoinIntervention && ouvertes.length === 0 && (
                        <p className="text-xs text-[#5b6b7c]">Aucune intervention en cours pour l’instant.</p>
                      )}
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={validerMouvement}
                          disabled={enCours}
                          className="rounded-md bg-[#1d3a5f] px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
                        >
                          Valider
                        </button>
                        <button
                          type="button"
                          onClick={() => setMoyenEnEdition(null)}
                          className="rounded-md px-3 py-1.5 text-sm font-semibold text-[#5b6b7c]"
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {/* ---------- Interventions en cours ---------- */}
        <div>
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-[#1d3a5f]">
            Interventions en cours ({ouvertes.length})
          </h3>
          {ouvertes.length === 0 ? (
            <p className="text-sm text-[#5b6b7c]">Aucune intervention en cours.</p>
          ) : (
            <ul className="space-y-2">
              {ouvertes.map((i) => (
                <li key={i.id} className="rounded-md border border-[#e3e8ee] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {vue === 'animateur' && (
                        <span
                          className="inline-block h-3 w-3 rounded-full"
                          style={{ backgroundColor: COULEUR_GRAVITE[i.victime.gravite] }}
                          title={`Gravité : ${i.victime.gravite}`}
                        />
                      )}
                      <span className="font-semibold">
                        n°{numero(i.id)} · {i.libelle}
                      </span>
                      <span className="text-xs text-[#5b6b7c]">depuis {heure(i.ouverteLe)}</span>
                    </div>
                    {!desactive && interventionACloturer !== i.id && (
                      <button
                        type="button"
                        onClick={() => {
                          setInterventionACloturer(i.id);
                          setMoyenEnEdition(null);
                          setIssue(ISSUES_INTERVENTION[0]);
                        }}
                        className="rounded-md border border-[#5b6b7c] px-3 py-1 text-sm font-semibold text-[#5b6b7c]"
                      >
                        Clôturer
                      </button>
                    )}
                  </div>

                  {i.moyensIds.length > 0 ? (
                    <p className="mt-1 text-sm">Engagé(s) : {i.moyensIds.map(indicatif).join(', ')}</p>
                  ) : (
                    <p className="mt-1 text-sm font-semibold text-[#c92a2a]">Aucun moyen engagé</p>
                  )}

                  {interventionACloturer === i.id && (
                    <div className="mt-3 space-y-2 rounded-md bg-[#eef1f4] p-3">
                      <label className="block">
                        <span className="mb-1 block text-xs font-medium">Issue de l’intervention</span>
                        <select className={champ} value={issue} onChange={(e) => setIssue(e.target.value)}>
                          {ISSUES_INTERVENTION.map((texte) => (
                            <option key={texte} value={texte}>
                              {texte}
                            </option>
                          ))}
                        </select>
                      </label>
                      {i.moyensIds.length > 0 && (
                        <p className="text-xs text-[#5b6b7c]">
                          Pense ensuite à remettre {i.moyensIds.map(indicatif).join(', ')} en « Disponible ».
                        </p>
                      )}
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => validerCloture(i)}
                          disabled={enCours}
                          className="rounded-md bg-[#1d3a5f] px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
                        >
                          Clôturer l’intervention
                        </button>
                        <button
                          type="button"
                          onClick={() => setInterventionACloturer(null)}
                          className="rounded-md px-3 py-1.5 text-sm font-semibold text-[#5b6b7c]"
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
        </div>

        {/* ---------- Interventions terminées ---------- */}
        {terminees.length > 0 && (
          <details>
            <summary className="cursor-pointer text-sm font-bold uppercase tracking-wide text-[#5b6b7c]">
              Interventions terminées ({terminees.length})
            </summary>
            <ul className="mt-2 space-y-1 text-sm">
              {terminees.map((i) => (
                <li key={i.id}>
                  <span className="font-medium">
                    n°{numero(i.id)} · {i.libelle}
                  </span>
                  <span className="text-[#5b6b7c]">
                    {' '}
                    · {i.issue} · à {heure(i.clotureLe)}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </section>
  );
}
