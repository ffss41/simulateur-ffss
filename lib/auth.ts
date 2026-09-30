import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from './supabase';

/**
 * Connexion des animateurs avec leur compte du logiciel formations.
 * Seuls les comptes dont le profil a le rôle « administrateur » ou « formateur »
 * peuvent animer (la règle exacte est dans la fonction SQL sim_est_animateur).
 * Les stagiaires, eux, n'ont pas besoin de compte.
 */

export type EtatConnexion = {
  utilisateur: User | null;
  estAnimateur: boolean;
  chargement: boolean;
};

async function verifierAnimateur(): Promise<boolean> {
  const { data, error } = await supabase.rpc('sim_est_animateur');
  if (error) {
    console.error(error);
    return false;
  }
  return data === true;
}

/** Qui est connecté, et a-t-il le droit d'animer ? Se met à jour à chaque connexion ou déconnexion. */
export function useConnexion(): EtatConnexion {
  const [etat, setEtat] = useState<EtatConnexion>({ utilisateur: null, estAnimateur: false, chargement: true });

  useEffect(() => {
    let annule = false;

    async function mettreAJour(utilisateur: User | null) {
      const estAnimateur = utilisateur ? await verifierAnimateur() : false;
      if (!annule) setEtat({ utilisateur, estAnimateur, chargement: false });
    }

    // Appelé tout de suite avec la session en mémoire, puis à chaque changement
    const { data: abonnement } = supabase.auth.onAuthStateChange((_evenement, session) => {
      // On laisse Supabase terminer avant de l'interroger à nouveau
      setTimeout(() => mettreAJour(session?.user ?? null), 0);
    });

    return () => {
      annule = true;
      abonnement.subscription.unsubscribe();
    };
  }, []);

  return etat;
}

/** Connecte un formateur. Renvoie un message d'erreur, ou null si tout va bien. */
export async function seConnecter(email: string, motDePasse: string): Promise<string | null> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: motDePasse });
  if (error) return 'Adresse e-mail ou mot de passe incorrect.';
  if (!(await verifierAnimateur())) {
    await supabase.auth.signOut();
    return 'Ton compte existe, mais il n’a pas le rôle de formateur ou d’administrateur dans le logiciel formations.';
  }
  return null;
}

export async function seDeconnecter() {
  await supabase.auth.signOut();
}
