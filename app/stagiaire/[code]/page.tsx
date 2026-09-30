'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Journal from '../../../components/Journal';
import OrdreMissionStagiaire from '../../../components/OrdreMissionStagiaire';
import { trouverScenario } from '../../../lib/scenarios';
import { envoyerEvenement, useExercice, useMoiId } from '../../../lib/useExercice';
import { TYPES_STAGIAIRE, libelleFonction } from '../../../lib/types';

const champ =
  'w-full rounded-md border border-[#c9d2dc] bg-white px-3 py-2 text-[#1b2733] focus:outline-none focus:ring-2 focus:ring-[#1d3a5f]';

export default function PageStagiaire() {
  const params = useParams<{ code: string }>();
  const code = (params?.code ?? '').toUpperCase();

  const { session, participants, evenements, erreur, chargement } = useExercice(code);
  const moiId = useMoiId(code);

  const [type, setType] = useState<string>(TYPES_STAGIAIRE[0].valeur);
  const [texte, setTexte] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);

  const moi = participants.find((p) => p.id === moiId);
  const animateur = participants.find((p) => p.role === 'animateur');
  const scenario = trouverScenario(session?.scenario_id);

  // Le stagiaire voit : les messages pour tous, ceux qui lui sont adressés, et les siens
  const visibles = evenements.filter(
    (ev) =>
      ev.contenu.destinataire_id === null ||
      ev.contenu.destinataire_id === moiId ||
      ev.auteur_id === moiId
  );

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!session || !moi || !texte.trim()) return;
    setEnvoi(true);
    setErreurEnvoi(null);
    const probleme = await envoyerEvenement(session.id, moi.id, type, {
      texte: texte.trim(),
      destinataire_id: animateur?.id ?? null,
    });
    if (probleme) setErreurEnvoi(probleme);
    else setTexte('');
    setEnvoi(false);
  }

  if (chargement) {
    return <main className="min-h-screen bg-[#eef1f4] p-8 text-[#5b6b7c]">Connexion à l’exercice…</main>;
  }

  if (erreur && !session) {
    return (
      <main className="min-h-screen bg-[#eef1f4] p-8 text-[#1b2733]">
        <p>{erreur}</p>
        <Link href="/" className="mt-4 inline-block underline">
          Retour à l’accueil
        </Link>
      </main>
    );
  }

  if (!moi) {
    return (
      <main className="min-h-screen bg-[#eef1f4] p-8 text-[#1b2733]">
        <p>Tu n’as pas encore rejoint cet exercice depuis ce navigateur.</p>
        <Link href="/" className="mt-4 inline-block underline">
          Rejoindre avec le code {code}
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#eef1f4] px-4 py-6 text-[#1b2733]">
      <div className="mx-auto max-w-3xl">
        <header className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-sm text-[#5b6b7c]">
              Exercice {code}
              {scenario ? ` · ${scenario.ordreMission.evenement}` : ''}
            </p>
            <h1 className="text-2xl font-bold">{libelleFonction(moi.fonction)}</h1>
          </div>
          <p className="text-[#5b6b7c]">{moi.pseudo}</p>
        </header>

        {erreur && <p className="mt-4 text-[#d9480f]">{erreur}</p>}

        <div className="mt-6 space-y-4">
          {scenario && <OrdreMissionStagiaire scenario={scenario} />}

          <Journal
            evenements={visibles}
            participants={participants}
            moiId={moiId}
            messageVide="En attente du début de l’exercice. Les messages de l’animateur s’afficheront ici."
          />

          <form onSubmit={envoyer} className="space-y-3 rounded-lg bg-white p-4 shadow-sm">
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Type</span>
              <select className={champ} value={type} onChange={(e) => setType(e.target.value)}>
                {TYPES_STAGIAIRE.map((t) => (
                  <option key={t.valeur} value={t.valeur}>
                    {t.libelle}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Message</span>
              <textarea
                className={`${champ} min-h-24`}
                value={texte}
                onChange={(e) => setTexte(e.target.value)}
                placeholder="Ex. : Bien reçu, j’engage l’équipe B sur la buvette nord."
              />
            </label>
            {erreurEnvoi && <p className="text-sm text-[#d9480f]">{erreurEnvoi}</p>}
            <button
              type="submit"
              disabled={envoi || !texte.trim()}
              className="rounded-md bg-[#1d3a5f] px-5 py-2.5 font-semibold text-white disabled:opacity-50"
            >
              Envoyer
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}