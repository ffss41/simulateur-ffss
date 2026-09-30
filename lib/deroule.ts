import { useEffect, useState } from 'react';
import type { Evenement } from './types';

/**
 * Le déroulé de l'exercice est lu directement dans le journal :
 * le début et la fin sont deux messages spéciaux. Pas besoin de toucher
 * à la base de données, et tout reste tracé dans la main courante.
 */

export function trouverDebut(evenements: Evenement[]): Evenement | undefined {
  return evenements.find((ev) => ev.type === 'debut_exercice');
}

export function trouverFin(evenements: Evenement[]): Evenement | undefined {
  return evenements.find((ev) => ev.type === 'fin_exercice');
}

/** Renvoie l'heure actuelle (en millisecondes), mise à jour chaque seconde tant que `actif` est vrai. */
export function useMaintenant(actif: boolean): number {
  const [maintenant, setMaintenant] = useState(() => Date.now());

  useEffect(() => {
    if (!actif) return;
    const minuterie = setInterval(() => setMaintenant(Date.now()), 1000);
    return () => clearInterval(minuterie);
  }, [actif]);

  return maintenant;
}

/** Transforme une durée en millisecondes en « 12:05 » (ou « 1:02:05 » au-delà d'une heure). */
export function formaterDuree(ms: number): string {
  const totalSecondes = Math.max(0, Math.floor(ms / 1000));
  const heures = Math.floor(totalSecondes / 3600);
  const minutes = Math.floor((totalSecondes % 3600) / 60);
  const secondes = totalSecondes % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(secondes).padStart(2, '0');
  return heures > 0 ? `${heures}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** Temps écoulé depuis le début de l'exercice, en millisecondes (null s'il n'a pas démarré). */
export function tempsEcoule(evenements: Evenement[], maintenant: number): number | null {
  const debut = trouverDebut(evenements);
  if (!debut) return null;
  const fin = trouverFin(evenements);
  const reference = fin ? new Date(fin.cree_le).getTime() : maintenant;
  return reference - new Date(debut.cree_le).getTime();
}