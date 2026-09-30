'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { seConnecter, seDeconnecter, useConnexion } from '../../lib/auth';

const champ =
  'w-full rounded-md border border-[#c9d2dc] bg-white px-3 py-2 text-[#1b2733] focus:outline-none focus:ring-2 focus:ring-[#1d3a5f]';

export default function PageConnexion() {
  const router = useRouter();
  const connexion = useConnexion();

  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function valider(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim() || !motDePasse) {
      setErreur('Indique ton adresse e-mail et ton mot de passe.');
      return;
    }
    setEnCours(true);
    setErreur(null);
    const probleme = await seConnecter(email, motDePasse);
    if (probleme) {
      setErreur(probleme);
      setEnCours(false);
      return;
    }
    router.push('/');
  }

  return (
    <main className="min-h-screen bg-[#eef1f4] px-4 py-10 text-[#1b2733]">
      <div className="mx-auto max-w-md">
        <Link href="/" className="text-sm text-[#5b6b7c] underline">
          ← Retour à l’accueil
        </Link>
        <h1 className="mt-4 text-3xl font-bold">Connexion formateur</h1>
        <p className="mt-2 text-[#5b6b7c]">
          Utilise le même compte que pour le logiciel de gestion des formations. Les stagiaires n’ont pas besoin de se
          connecter.
        </p>

        {connexion.chargement ? (
          <p className="mt-8 text-[#5b6b7c]">Vérification de la connexion…</p>
        ) : connexion.utilisateur && connexion.estAnimateur ? (
          <div className="mt-8 space-y-4 rounded-lg bg-white p-6 shadow-sm">
            <p>
              Tu es connecté en tant que <span className="font-semibold">{connexion.utilisateur.email}</span>.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/" className="rounded-md bg-[#1d3a5f] px-4 py-2 font-semibold text-white">
                Aller à l’accueil
              </Link>
              <button
                type="button"
                onClick={() => seDeconnecter()}
                className="rounded-md border border-[#1d3a5f] px-4 py-2 font-semibold text-[#1d3a5f]"
              >
                Se déconnecter
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={valider} className="mt-8 space-y-4 rounded-lg bg-white p-6 shadow-sm">
            {erreur && (
              <p role="alert" className="rounded-md border border-[#d9480f] bg-[#fff4ec] px-3 py-2 text-sm">
                {erreur}
              </p>
            )}
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Adresse e-mail</span>
              <input
                type="email"
                className={champ}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Mot de passe</span>
              <input
                type="password"
                className={champ}
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                autoComplete="current-password"
              />
            </label>
            <button
              type="submit"
              disabled={enCours}
              className="w-full rounded-md bg-[#1d3a5f] px-4 py-2.5 font-semibold text-white disabled:opacity-50"
            >
              {enCours ? 'Connexion…' : 'Se connecter'}
            </button>
            <p className="text-sm text-[#5b6b7c]">
              Mot de passe oublié ? Réinitialise-le depuis le logiciel de gestion des formations.
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
