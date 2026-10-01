'use client';

import { useState } from 'react';
import { formaterDuree, tempsEcoule, trouverDebut, trouverFin, useMaintenant } from '../lib/deroule';
import {
  destinataireAutomatique,
  envoyerInjection,
  heuresEnvoi,
  relancesEchues,
  situationInjection,
} from '../lib/injections';
import { titulaireActeur } from '../lib/roles';
import type { Scenario } from '../lib/scenario';
import type { Evenement, Participant } from '../lib/types';

type Props = {
  scenario: Scenario | undefined;
  sessionId: string;
  moiId: string;
  stagiaires: Participant[];
  evenements: Evenement[];
  /** Démarrage de l'exercice (géré par la page) */
  onDemarrer: () => void;
  demarrageEnCours: boolean;
};

/**
 * Bandeau toujours visible sous la barre de commandement :
 * il indique LA prochaine chose à faire (démarrer, envoyer le prochain message…).
 */
export default function ProchaineAction({
  scenario,
  sessionId,
  moiId,
  stagiaires,
  evenements,
  onDemarrer,
  demarrageEnCours,
}: Props) {
  const debut = trouverDebut(evenements);
  const fin = trouverFin(evenements);
  const maintenant = useMaintenant(Boolean(debut) && !fin);
  const ecoule = tempsEcoule(evenements, maintenant);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const conteneur = 'flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-7';

  /* ---------- Exercice terminé ---------- */
  if (fin && debut) {
    return (
      <div className={`${conteneur} border-b border-trait bg-voile`}>
        <span className="font-semibold">
          Exercice terminé à {new Date(fin.cree_le).toLocaleTimeString('fr-FR')}
          {ecoule !== null ? ` · durée ${formaterDuree(ecoule)}` : ''}
        </span>
        <span className="text-doux">
          Place au débriefing : la main courante et la fiche de débriefing se téléchargent en PDF ci-dessous.
        </span>
      </div>
    );
  }

  /* ---------- Pas encore démarré ---------- */
  if (!debut) {
    return (
      <div className={`${conteneur} border-b border-trait bg-white`}>
        <button
          type="button"
          onClick={onDemarrer}
          disabled={demarrageEnCours}
          className="h-11 rounded-lg bg-dispo px-5 font-bold text-white disabled:opacity-50"
        >
          ▶ Démarrer l’exercice
        </button>
        <span className="text-doux">
          {stagiaires.length === 0
            ? 'Aucun stagiaire connecté pour l’instant : communique-leur le code.'
            : `${stagiaires.length} stagiaire${stagiaires.length > 1 ? 's' : ''} connecté${
                stagiaires.length > 1 ? 's' : ''
              }. Attends que chacun ait lu son ordre de mission.`}
        </span>
      </div>
    );
  }

  /* ---------- En cours, sans scénario ---------- */
  if (!scenario) {
    return (
      <div className={`${conteneur} border-b border-trait bg-white`}>
        <span className="text-doux">Exercice libre en cours : envoie tes messages depuis la radio.</span>
      </div>
    );
  }

  /* ---------- En cours, avec scénario ---------- */
  const envois = heuresEnvoi(evenements);
  const prochain = scenario.chronologie.find((inj) => !envois.has(inj.id));
  const relances = relancesEchues(scenario, envois, maintenant);
  const avisRelance =
    relances.length > 0 ? (
      <span className="text-sm font-semibold text-signal">
        ⏱ {relances.length} relance{relances.length > 1 ? 's' : ''} possible{relances.length > 1 ? 's' : ''} : voir la
        chronologie
      </span>
    ) : null;

  if (!prochain) {
    return (
      <div className={`${conteneur} border-b border-trait bg-white`}>
        <span className="font-semibold">Tous les messages du scénario ont été envoyés.</span>
        <span className="text-doux">Termine l’exercice quand tu le souhaites.</span>
        {avisRelance}
      </div>
    );
  }

  const etat = situationInjection(prochain, envois, ecoule);
  const role = scenario.acteurs.find((a) => a.id === prochain.emetteur);
  const titulaire = titulaireActeur(prochain.emetteur, stagiaires);
  const fond =
    etat === 'maintenant'
      ? 'border-b-2 border-signal bg-signal-clair'
      : etat === 'retard'
        ? 'border-b-2 border-intervention bg-[#fff5f5]'
        : 'border-b border-trait bg-white';
  const titre =
    etat === 'maintenant'
      ? 'À envoyer maintenant'
      : etat === 'retard' && ecoule !== null
        ? `En retard de ${Math.floor(ecoule / 60000 - prochain.minute)} min`
        : ecoule !== null
          ? `Prochain message dans ${formaterDuree(prochain.minute * 60000 - ecoule)}`
          : 'Prochain message';
  const couleurPastille = etat === 'retard' ? 'bg-intervention' : etat === 'maintenant' ? 'bg-signal' : 'bg-marine';

  async function envoyer() {
    if (!scenario || !prochain) return;
    setEnvoi(true);
    setErreur(null);
    const probleme = await envoyerInjection({
      sessionId,
      animateurId: moiId,
      scenario,
      injection: prochain,
      idEnvoi: prochain.id,
      texte: prochain.message,
      stagiaires,
      destinataireId: destinataireAutomatique(stagiaires),
    });
    if (probleme) setErreur(probleme);
    setEnvoi(false);
  }

  return (
    <div className={`${conteneur} ${fond}`}>
      <span className={`rounded-md px-2.5 py-1 font-mono font-semibold text-white ${couleurPastille}`}>
        T+{prochain.minute}
      </span>
      <span className="font-semibold">{titre}</span>
      <span className="min-w-[240px] flex-1 text-[#5a3a1e]">
        <span className="font-semibold">{role?.nom ?? prochain.emetteur}</span>
        {titulaire ? <span className="font-semibold text-[#5f3dc4]"> (rôle tenu par {titulaire.pseudo})</span> : null}
        {' : '}
        <span className="line-clamp-2">« {prochain.message} »</span>
      </span>
      <div className="flex flex-col items-end gap-1">
        <button
          type="button"
          onClick={envoyer}
          disabled={envoi}
          className="h-11 rounded-lg bg-signal px-5 font-bold text-white disabled:opacity-50"
        >
          {envoi ? 'Envoi…' : titulaire ? `Envoyer à ${titulaire.pseudo} (consigne)` : 'Envoyer'}
        </button>
        {avisRelance}
        {erreur && <span className="text-sm text-intervention">{erreur}</span>}
      </div>
    </div>
  );
}
