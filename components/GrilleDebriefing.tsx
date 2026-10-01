'use client';

import { useState } from 'react';
import {
  enregistrerEvaluation,
  LIBELLES_NIVEAU_CRITERE,
  lireEvaluations,
  SYNTHESE_AXES,
  SYNTHESE_POINTS_FORTS,
} from '../lib/debriefing';
import { exporterDebriefing } from '../lib/export';
import { trouverFin } from '../lib/deroule';
import type { Scenario } from '../lib/scenario';
import type { Evenement, NiveauCritere, Participant } from '../lib/types';

type Props = {
  code: string;
  scenario: Scenario;
  sessionId: string;
  moiId: string;
  evenements: Evenement[];
  participants: Participant[];
};

const NIVEAUX: { valeur: NiveauCritere; actif: string }[] = [
  { valeur: 'acquis', actif: 'bg-[#2f9e44] text-white border-[#2f9e44]' },
  { valeur: 'partiel', actif: 'bg-[#f2c94c] text-[#1b2733] border-[#f2c94c]' },
  { valeur: 'non_acquis', actif: 'bg-[#c92a2a] text-white border-[#c92a2a]' },
];

const champ =
  'w-full rounded-lg border border-[#c3ccd6] bg-white px-3 py-2 text-sm text-encre focus:ring-2 focus:ring-marine focus:outline-none';

export default function GrilleDebriefing({ code, scenario, sessionId, moiId, evenements, participants }: Props) {
  const evaluations = lireEvaluations(evenements);
  const termine = Boolean(trouverFin(evenements));

  // Textes en cours de saisie (pas encore enregistrés), par critère
  const [brouillons, setBrouillons] = useState<Record<string, string>>({});
  const [enCours, setEnCours] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const texteAffiche = (id: string) => brouillons[id] ?? evaluations.get(id)?.commentaire ?? '';

  async function enregistrer(id: string, niveau: NiveauCritere | null, commentaire: string) {
    setEnCours(id);
    setErreur(null);
    const probleme = await enregistrerEvaluation(sessionId, moiId, id, niveau, commentaire);
    if (probleme) {
      setErreur(probleme);
    } else {
      setBrouillons((prec) => {
        const suite = { ...prec };
        delete suite[id];
        return suite;
      });
    }
    setEnCours(null);
  }

  function choisirNiveau(id: string, niveau: NiveauCritere) {
    const actuel = evaluations.get(id)?.niveau ?? null;
    // Cliquer à nouveau sur le niveau déjà choisi l'annule
    enregistrer(id, actuel === niveau ? null : niveau, texteAffiche(id));
  }

  function quitterCommentaire(id: string) {
    const brouillon = brouillons[id];
    if (brouillon === undefined || brouillon === (evaluations.get(id)?.commentaire ?? '')) return;
    enregistrer(id, evaluations.get(id)?.niveau ?? null, brouillon.trim());
  }

  const compter = (niveau: NiveauCritere) =>
    scenario.criteres.filter((c) => evaluations.get(c.id)?.niveau === niveau).length;
  const nonEvalues = scenario.criteres.length - compter('acquis') - compter('partiel') - compter('non_acquis');

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
          <span className="rounded-full bg-dispo px-2.5 py-1 text-white">{compter('acquis')} acquis</span>
          <span className="rounded-full bg-[#f2c94c] px-2.5 py-1 text-encre">{compter('partiel')} partiels</span>
          <span className="rounded-full bg-intervention px-2.5 py-1 text-white">
            {compter('non_acquis')} non acquis
          </span>
          <span className="rounded-full bg-voile px-2.5 py-1 text-doux">{nonEvalues} non évalués</span>
        </div>
        <button
          type="button"
          onClick={() => exporterDebriefing(code, scenario, evenements, participants, brouillons)}
          className="h-9 rounded-lg bg-marine px-3 text-sm font-semibold text-white"
        >
          Fiche de débriefing PDF
        </button>
      </div>

      <div className="flex flex-col gap-4">
        <p className="text-sm text-doux">
          {termine ? 'L’exercice est terminé : complète la grille avant de la relire avec le stagiaire. ' : ''}Tout est
          enregistré automatiquement et reste invisible pour les stagiaires. Clique une deuxième fois sur un niveau pour
          l’annuler.
        </p>

        {erreur && <p className="text-sm text-intervention">{erreur}</p>}

        <ol className="flex flex-col gap-3">
          {scenario.criteres.map((c) => {
            const niveauActuel = evaluations.get(c.id)?.niveau ?? null;
            return (
              <li key={c.id} className="rounded-lg border border-trait p-3">
                <p className="font-medium">
                  {c.libelle}
                  {c.delaiMinutes !== undefined && (
                    <span className="ml-1 text-sm font-normal text-[#5b6b7c]">
                      (délai attendu : {c.delaiMinutes} min)
                    </span>
                  )}
                </p>

                <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={`Niveau pour : ${c.libelle}`}>
                  {NIVEAUX.map((n) => (
                    <button
                      key={n.valeur}
                      type="button"
                      onClick={() => choisirNiveau(c.id, n.valeur)}
                      disabled={enCours !== null}
                      aria-pressed={niveauActuel === n.valeur}
                      className={`rounded-md border px-3 py-1 text-sm font-semibold disabled:opacity-60 ${
                        niveauActuel === n.valeur ? n.actif : 'border-[#c9d2dc] bg-white text-[#1b2733]'
                      }`}
                    >
                      {LIBELLES_NIVEAU_CRITERE[n.valeur]}
                    </button>
                  ))}
                </div>

                <textarea
                  className={`${champ} mt-2 min-h-12`}
                  value={texteAffiche(c.id)}
                  onChange={(e) => setBrouillons((prec) => ({ ...prec, [c.id]: e.target.value }))}
                  onBlur={() => quitterCommentaire(c.id)}
                  placeholder="Observation (facultatif) : ce qui a été fait, oublié, en combien de temps…"
                  aria-label={`Observation pour : ${c.libelle}`}
                />
                {brouillons[c.id] !== undefined && (
                  <p className="mt-1 text-xs text-[#5b6b7c]">
                    {enCours === c.id ? 'Enregistrement…' : 'Sera enregistré quand tu quitteras le champ.'}
                  </p>
                )}
              </li>
            );
          })}
        </ol>

        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { id: SYNTHESE_POINTS_FORTS, titre: 'Points forts', aide: 'Ce que le stagiaire a bien fait…' },
            { id: SYNTHESE_AXES, titre: 'Axes de progression', aide: 'Ce qu’il doit retravailler…' },
          ].map((bloc) => (
            <label key={bloc.id} className="block">
              <span className="mb-1 block font-semibold">{bloc.titre}</span>
              <textarea
                className={`${champ} min-h-24`}
                value={texteAffiche(bloc.id)}
                onChange={(e) => setBrouillons((prec) => ({ ...prec, [bloc.id]: e.target.value }))}
                onBlur={() => quitterCommentaire(bloc.id)}
                placeholder={bloc.aide}
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
