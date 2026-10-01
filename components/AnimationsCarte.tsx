'use client';

import { useState } from 'react';
import { calculerScenographie, declencherEtape } from '../lib/carte';
import type { EtatEtape } from '../lib/carte';
import { trouverFin, useMaintenant } from '../lib/deroule';
import type { Scenario } from '../lib/scenario';
import type { Evenement } from '../lib/types';

type Props = {
  scenario: Scenario;
  sessionId: string;
  moiId: string;
  evenements: Evenement[];
  desactive: boolean;
};

/** « 2 min après l'envoi de T+14 », « 10 s avant T+34 (chronomètre) »… */
function decrireDeclencheur(etape: EtatEtape['etape'], scenario: Scenario): string {
  const minute = scenario.chronologie.find((i) => i.id === etape.declencheur.injection)?.minute;
  const repere = minute === undefined ? etape.declencheur.injection : `T+${minute}`;
  const secondes = Math.abs(etape.declencheur.decalageSecondes);
  const duree =
    secondes < 60
      ? `${secondes} s`
      : secondes % 60 === 0
        ? `${secondes / 60} min`
        : `${Math.floor(secondes / 60)} min ${secondes % 60} s`;
  if (etape.declencheur.decalageSecondes === 0) return `À l’envoi de ${repere}`;
  if (etape.declencheur.decalageSecondes > 0) return `${duree} après l’envoi de ${repere}`;
  return `${duree} avant ${repere} (chronomètre)`;
}

/** Liste des animations prévues sur la carte, avec leur état et un bouton pour les déclencher à la main. */
export default function AnimationsCarte({ scenario, sessionId, moiId, evenements, desactive }: Props) {
  const fin = trouverFin(evenements);
  const horloge = useMaintenant(!fin);
  const maintenant = fin ? new Date(fin.cree_le).getTime() : horloge;
  const [declenchement, setDeclenchement] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  if (!scenario.plan || (scenario.plan.etapes ?? []).length === 0) {
    return <p className="text-sm text-doux">Ce scénario ne prévoit pas d’animation sur la carte.</p>;
  }

  const etapes = calculerScenographie(scenario, scenario.plan, evenements, maintenant).etapes;
  const jouees = etapes.filter((e) => e.jouee).length;

  async function declencher(etat: EtatEtape) {
    setDeclenchement(etat.etape.id);
    setErreur(null);
    const probleme = await declencherEtape(sessionId, moiId, etat.etape);
    if (probleme) setErreur(probleme);
    setDeclenchement(null);
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-doux">
        {jouees} / {etapes.length} animations jouées. Elles se déclenchent seules au rythme des messages ; le bouton
        permet de les lancer tout de suite, pour tester ou pour improviser.
      </p>
      {erreur && <p className="text-sm text-intervention">{erreur}</p>}
      <ul className="flex flex-col divide-y divide-voile">
        {etapes.map((e) => (
          <li key={e.etape.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-medium ${e.jouee ? 'text-doux' : ''}`}>{e.etape.libelle}</p>
              <p className="text-xs text-doux">
                {decrireDeclencheur(e.etape, scenario)} ·{' '}
                {e.jouee && e.heure !== null
                  ? `jouée à ${new Date(e.heure).toLocaleTimeString('fr-FR')}${e.manuelle ? ' (à la main)' : ''}`
                  : e.heure !== null
                    ? `prévue à ${new Date(e.heure).toLocaleTimeString('fr-FR')}`
                    : 'en attente du message'}
              </p>
            </div>
            {!e.jouee && !desactive && (
              <button
                type="button"
                disabled={declenchement !== null}
                onClick={() => declencher(e)}
                className="h-9 rounded-lg border border-signal px-3 text-xs font-semibold text-signal disabled:opacity-50"
              >
                {declenchement === e.etape.id ? 'Déclenchement…' : 'Déclencher'}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
