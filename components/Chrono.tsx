'use client';

import { formaterDuree, tempsEcoule, trouverDebut, trouverFin, useMaintenant } from '../lib/deroule';
import type { Evenement } from '../lib/types';

type Props = {
  evenements: Evenement[];
  /** « sombre » dans la barre de commandement, « clair » sur fond blanc */
  variante?: 'sombre' | 'clair';
};

/** Affiche l'état de l'exercice et le chronomètre T+, identique pour tout le monde. */
export default function Chrono({ evenements, variante = 'clair' }: Props) {
  const debut = trouverDebut(evenements);
  const fin = trouverFin(evenements);
  const maintenant = useMaintenant(Boolean(debut) && !fin);
  const ecoule = tempsEcoule(evenements, maintenant);

  const libelle = !debut ? 'Exercice' : fin ? 'Exercice terminé' : 'Exercice en cours';
  const voyant = !debut ? 'bg-[#868e96]' : fin ? 'bg-[#adb5bd]' : 'bg-[#40c057]';

  if (variante === 'sombre') {
    return (
      <div className="flex items-center gap-3 rounded-xl bg-marine px-5 py-2 text-white" role="timer" aria-live="off">
        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${voyant}`} aria-hidden="true" />
        <div className="flex flex-col">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brume">{libelle}</span>
          {debut && ecoule !== null ? (
            <span className="font-mono text-3xl leading-tight font-semibold">T+{formaterDuree(ecoule)}</span>
          ) : (
            <span className="text-lg leading-tight font-semibold">En attente du démarrage</span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-3 rounded-xl border border-trait bg-white px-4 py-2 text-encre"
      role="timer"
      aria-live="off"
    >
      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${voyant}`} aria-hidden="true" />
      <div className="flex flex-col">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-doux">{libelle}</span>
        {debut && ecoule !== null ? (
          <span className="font-mono text-2xl leading-tight font-semibold">T+{formaterDuree(ecoule)}</span>
        ) : (
          <span className="font-semibold">En attente du démarrage</span>
        )}
      </div>
    </div>
  );
}
