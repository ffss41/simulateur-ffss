'use client';

import { formaterDuree, tempsEcoule, trouverDebut, trouverFin, useMaintenant } from '../lib/deroule';
import type { Evenement } from '../lib/types';

/** Affiche l'état de l'exercice et le chronomètre T+, identique pour tout le monde. */
export default function Chrono({ evenements }: { evenements: Evenement[] }) {
  const debut = trouverDebut(evenements);
  const fin = trouverFin(evenements);
  const maintenant = useMaintenant(Boolean(debut) && !fin);
  const ecoule = tempsEcoule(evenements, maintenant);

  if (!debut || ecoule === null) {
    return (
      <div className="rounded-lg border-2 border-dashed border-[#c9d2dc] bg-white px-4 py-2 text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#5b6b7c]">Exercice</p>
        <p className="font-semibold text-[#5b6b7c]">En attente du démarrage</p>
      </div>
    );
  }

  return (
    <div
      className={`rounded-lg px-4 py-2 text-center ${fin ? 'bg-[#5b6b7c] text-white' : 'bg-[#2f9e44] text-white'}`}
      role="timer"
      aria-live="off"
    >
      <p className="text-xs font-semibold uppercase tracking-wide opacity-90">
        {fin ? 'Exercice terminé' : 'Exercice en cours'}
      </p>
      <p className="font-mono text-3xl font-bold tabular-nums">T+{formaterDuree(ecoule)}</p>
    </div>
  );
}