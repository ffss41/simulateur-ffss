'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { seConnecter, seDeconnecter, useConnexion } from '../../lib/auth';

const champ =
  'h-12 w-full rounded-lg border border-[#c3ccd6] bg-white px-3.5 text-base text-encre focus:ring-2 focus:ring-marine focus:outline-none';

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
    <main className="flex min-h-screen flex-col bg-fond text-encre">
      <header className="bg-nuit px-4 pt-8 pb-20 text-white sm:px-8">
        <div className="mx-auto flex max-w-md flex-col gap-2">
          <Link href="/" className="text-sm text-brume underline-offset-2 hover:underline">
            ← Retour à l’accueil
          </Link>
          <span className="mt-2 text-[13px] tracking-[0.14em] text-brume uppercase">FFSS 41 · Simulateur</span>
          <h1 className="text-3xl font-bold">Connexion formateur</h1>
          <p className="text-[#c3d0dd]">
            Utilise le même compte que pour le logiciel de gestion des formations. Les stagiaires n’ont pas besoin de se
            connecter.
          </p>
        </div>
      </header>

      <div className="flex-1 px-4 pb-12 sm:px-8">
        <div className="mx-auto -mt-11 max-w-md">
          {connexion.chargement ? (
            <div className="rounded-2xl border border-trait bg-white p-7 text-doux">Vérification de la connexion…</div>
          ) : connexion.utilisateur && connexion.estAnimateur ? (
            <div className="flex flex-col gap-4 rounded-2xl border border-trait bg-white p-7">
              <p>
                Tu es connecté en tant que <span className="font-semibold">{connexion.utilisateur.email}</span>.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/" className="flex h-12 items-center rounded-lg bg-marine px-5 font-bold text-white">
                  Aller à l’accueil
                </Link>
                <button
                  type="button"
                  onClick={() => seDeconnecter()}
                  className="h-12 rounded-lg border border-marine px-5 font-semibold text-marine"
                >
                  Se déconnecter
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={valider} className="flex flex-col gap-4 rounded-2xl border border-trait bg-white p-7">
              {erreur && (
                <p role="alert" className="rounded-xl border border-signal bg-signal-clair px-3.5 py-2.5 text-sm">
                  {erreur}
                </p>
              )}
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Adresse e-mail
                <input
                  type="email"
                  className={champ}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Mot de passe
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
                className="h-12 w-full rounded-lg bg-marine px-4 font-bold text-white disabled:opacity-50"
              >
                {enCours ? 'Connexion…' : 'Se connecter'}
              </button>
              <p className="text-sm text-doux">
                Mot de passe oublié ? Réinitialise-le depuis le logiciel de gestion des formations.
              </p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
