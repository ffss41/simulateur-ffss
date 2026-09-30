import { useEffect, useState, useSyncExternalStore } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { cleStockage } from './types';
import type { ContenuEvenement, Evenement, Participant, Session } from './types';

// Réunit deux listes en supprimant les doublons (même id)
function fusionner<T extends { id: string | number }>(a: T[], b: T[]): T[] {
  const parId = new Map<string | number, T>();
  for (const x of [...a, ...b]) parId.set(x.id, x);
  return Array.from(parId.values());
}

function trierEvenements(liste: Evenement[]): Evenement[] {
  return [...liste].sort((a, b) => a.id - b.id);
}

function trierParticipants(liste: Participant[]): Participant[] {
  return [...liste].sort((a, b) => a.rejoint_le.localeCompare(b.rejoint_le));
}

/**
 * Charge une session à partir de son code, puis écoute en temps réel
 * les nouveaux participants et les nouveaux événements.
 */
export function useExercice(code: string) {
  const [session, setSession] = useState<Session | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [evenements, setEvenements] = useState<Evenement[]>([]);
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    if (!code) return;
    let annule = false;
    let canal: RealtimeChannel | null = null;

    async function charger() {
      const { data, error } = await supabase
        .from('sim_sessions')
        .select('*')
        .eq('code', code)
        .maybeSingle();

      if (annule) return;
      if (error || !data) {
        setErreur('Aucune session ne correspond à ce code. Vérifie-le et recommence depuis l’accueil.');
        setChargement(false);
        return;
      }

      const s = data as Session;
      setSession(s);

      // On s'abonne AVANT le chargement initial pour ne rien rater
      canal = supabase
        .channel(`sim-${s.id}`)
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'sim_evenements', filter: `session_id=eq.${s.id}` },
          (payload) => {
            const ev = payload.new as Evenement;
            setEvenements((prec) => trierEvenements(fusionner(prec, [ev])));
          }
        )
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'sim_participants', filter: `session_id=eq.${s.id}` },
          (payload) => {
            const p = payload.new as Participant;
            setParticipants((prec) => trierParticipants(fusionner(prec, [p])));
          }
        )
        .subscribe();

      const [rp, re] = await Promise.all([
        supabase.from('sim_participants').select('*').eq('session_id', s.id),
        supabase.from('sim_evenements').select('*').eq('session_id', s.id).order('id'),
      ]);

      if (annule) return;
      if (rp.error || re.error) {
        setErreur('Les données de la session n’ont pas pu être chargées. Recharge la page.');
      }
      setParticipants((prec) => trierParticipants(fusionner((rp.data ?? []) as Participant[], prec)));
      setEvenements((prec) => trierEvenements(fusionner((re.data ?? []) as Evenement[], prec)));
      setChargement(false);
    }

    charger();

    return () => {
      annule = true;
      if (canal) supabase.removeChannel(canal);
    };
  }, [code]);

  return { session, participants, evenements, erreur, chargement };
}

/** Renvoie l'identifiant du participant retenu par ce navigateur pour cette session. */
export function useMoiId(code: string): string | null {
  return useSyncExternalStore(
    () => () => {},
    () => (code ? localStorage.getItem(cleStockage(code)) : null),
    () => null
  );
}

/** Ajoute une ligne au journal. Renvoie un message d'erreur, ou null si tout va bien. */
export async function envoyerEvenement(
  sessionId: string,
  auteurId: string,
  type: string,
  contenu: ContenuEvenement
): Promise<string | null> {
  const { error } = await supabase.from('sim_evenements').insert({
    session_id: sessionId,
    auteur_id: auteurId,
    type,
    contenu,
  });
  if (error) {
    console.error(error);
    return 'Le message n’est pas parti. Vérifie ta connexion et renvoie-le.';
  }
  return null;
}