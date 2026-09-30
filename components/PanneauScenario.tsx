'use client';

import { useState } from 'react';
import { envoyerEvenement } from '../lib/useExercice';
import { formaterDuree, tempsEcoule, trouverDebut, trouverFin, useMaintenant } from '../lib/deroule';
import { calculerDimensionnement, LIBELLES_NIVEAU, LIBELLES_TYPE_DPS } from '../lib/dimensionnement';
import {
  LIBELLES_DIFFICULTE,
  LIBELLES_TYPE_ACTEUR,
  LIBELLES_TYPE_MOYEN,
  type CouleurReperage,
  type Injection,
  type Scenario,
} from '../lib/scenario';
import { verifierScenario } from '../lib/scenarios';
import { titulaireActeur, titulairesPrincipal } from '../lib/roles';
import { decrireParticipant, libelleFonction, libelleType } from '../lib/types';
import type { Evenement, Participant } from '../lib/types';

type Props = {
  scenario: Scenario;
  sessionId: string;
  moiId: string;
  stagiaires: Participant[];
  evenements: Evenement[];
};

type Onglet = 'chronologie' | 'mission' | 'moyens' | 'victimes';

const ONGLETS: { valeur: Onglet; libelle: string }[] = [
  { valeur: 'chronologie', libelle: 'Chronologie' },
  { valeur: 'mission', libelle: 'Ordre de mission' },
  { valeur: 'moyens', libelle: 'Moyens' },
  { valeur: 'victimes', libelle: 'Victimes' },
];

const STYLE_GRAVITE: Record<CouleurReperage, { fond: string; texte: string; libelle: string }> = {
  vert: { fond: 'bg-[#2f9e44]', texte: 'text-white', libelle: 'Vert' },
  jaune: { fond: 'bg-[#f2c94c]', texte: 'text-[#1b2733]', libelle: 'Jaune' },
  rouge: { fond: 'bg-[#c92a2a]', texte: 'text-white', libelle: 'Rouge' },
  noir: { fond: 'bg-[#1b1b1b]', texte: 'text-white', libelle: 'Noir' },
};

function heure(iso: string): string {
  return new Date(iso).toLocaleTimeString('fr-FR');
}

export default function PanneauScenario({ scenario, sessionId, moiId, stagiaires, evenements }: Props) {
  const [onglet, setOnglet] = useState<Onglet>('chronologie');
  // « auto » : le stagiaire qui tient le rôle principal (ou tout le monde s'il n'y en a pas)
  const [destinataire, setDestinataire] = useState('auto');
  const [envoiEnCours, setEnvoiEnCours] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  // Chronomètre : temps écoulé depuis le démarrage (null si pas démarré)
  const debut = trouverDebut(evenements);
  const fin = trouverFin(evenements);
  const maintenant = useMaintenant(Boolean(debut) && !fin);
  const ecoule = tempsEcoule(evenements, maintenant);

  const problemes = verifierScenario(scenario);
  const acteur = (id: string) => scenario.acteurs.find((a) => a.id === id);
  const victime = (id: string | undefined) => scenario.victimes.find((v) => v.id === id);

  // Heure d'envoi de chaque message du scénario déjà envoyé
  const envoisParInjection = new Map<string, string>();
  for (const ev of evenements) {
    const idInj = ev.contenu.injection_id;
    if (idInj && !envoisParInjection.has(idInj)) envoisParInjection.set(idInj, ev.cree_le);
  }

  // Prochain message du scénario pas encore envoyé
  const prochain = scenario.chronologie.find((inj) => !envoisParInjection.has(inj.id));

  // Relances devenues nécessaires : message envoyé depuis plus longtemps que le délai prévu
  const relancesEchues = scenario.chronologie.filter((inj) => {
    const envoyeLe = envoisParInjection.get(inj.id);
    if (!debut || !inj.siPasDeReaction || !envoyeLe || envoisParInjection.has(`${inj.id}-relance`) || fin) return false;
    return maintenant - new Date(envoyeLe).getTime() >= inj.siPasDeReaction.delaiMinutes * 60000;
  });

  /** Situation d'un message par rapport au chronomètre */
  function situation(inj: Injection): 'envoye' | 'maintenant' | 'retard' | 'a_venir' | 'hors_chrono' {
    if (envoisParInjection.has(inj.id)) return 'envoye';
    if (ecoule === null) return 'hors_chrono';
    const minutes = ecoule / 60000;
    if (minutes < inj.minute) return 'a_venir';
    if (minutes < inj.minute + 2) return 'maintenant';
    return 'retard';
  }

  const principal = titulairesPrincipal(stagiaires)[0];
  const destinataireEffectif =
    destinataire === 'auto' ? (principal?.id ?? null) : destinataire === 'tous' ? null : destinataire;

  async function envoyer(idEnvoi: string, injection: Injection, texte: string) {
    setEnvoiEnCours(idEnvoi);
    setErreur(null);
    const role = acteur(injection.emetteur);
    const titulaire = titulaireActeur(injection.emetteur, stagiaires);
    const probleme = titulaire
      ? // Rôle tenu par un stagiaire : on lui envoie la situation comme consigne de jeu, à transmettre lui-même
        await envoyerEvenement(sessionId, moiId, 'information', {
          texte: `Consigne de jeu (tu tiens le rôle « ${role?.nom ?? injection.emetteur} ») : voici ce que tu constates ou dois transmettre. Fais-le avec tes propres mots.\n« ${texte} »`,
          destinataire_id: titulaire.id,
          emetteur_nom: 'Direction de l’exercice',
          injection_id: idEnvoi,
        })
      : await envoyerEvenement(sessionId, moiId, injection.type, {
          texte,
          destinataire_id: destinataireEffectif,
          emetteur_nom: role?.nom,
          injection_id: idEnvoi,
        });
    if (probleme) setErreur(probleme);
    setEnvoiEnCours(null);
  }

  return (
    <section className="rounded-lg bg-white shadow-sm">
      <header className="border-b border-[#e3e8ee] p-4">
        <p className="text-sm text-[#5b6b7c]">
          Scénario · {libelleFonction(scenario.fonction)} · {LIBELLES_DIFFICULTE[scenario.difficulte]} ·{' '}
          {scenario.dureeMinutes} min
        </p>
        <h2 className="text-lg font-bold">{scenario.titre}</h2>

        {problemes.length > 0 && (
          <div className="mt-3 rounded-md border border-[#c92a2a] bg-[#fff5f5] p-3 text-sm">
            <p className="font-semibold">Ce scénario contient des erreurs :</p>
            <ul className="mt-1 list-disc pl-5">
              {problemes.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        )}

        <nav className="mt-4 flex flex-wrap gap-2" aria-label="Parties du scénario">
          {ONGLETS.map((o) => (
            <button
              key={o.valeur}
              type="button"
              onClick={() => setOnglet(o.valeur)}
              aria-pressed={onglet === o.valeur}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                onglet === o.valeur ? 'bg-[#1d3a5f] text-white' : 'bg-[#eef1f4] text-[#1b2733]'
              }`}
            >
              {o.libelle}
            </button>
          ))}
        </nav>
      </header>

      <div className="max-h-[75vh] overflow-y-auto p-4">
        {/* ---------- Chronologie ---------- */}
        {onglet === 'chronologie' && (
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Envoyer les messages du scénario à</span>
              <select
                className="w-full rounded-md border border-[#c9d2dc] bg-white px-3 py-2"
                value={destinataire}
                onChange={(e) => setDestinataire(e.target.value)}
              >
                <option value="auto">
                  {principal ? `Automatique : ${decrireParticipant(principal)}` : 'Automatique : tous les stagiaires'}
                </option>
                <option value="tous">Tous les stagiaires</option>
                {stagiaires.map((s) => (
                  <option key={s.id} value={s.id}>
                    {decrireParticipant(s)}
                  </option>
                ))}
              </select>
              <span className="mt-1 block text-xs text-[#5b6b7c]">
                Les messages d’un rôle tenu par un stagiaire lui sont envoyés comme consigne de jeu.
              </span>
            </label>

            {erreur && <p className="text-sm text-[#c92a2a]">{erreur}</p>}

            {ecoule === null && (
              <p className="rounded-md bg-[#eef1f4] px-3 py-2 text-sm text-[#5b6b7c]">
                Démarre l’exercice pour que la chronologie te guide au fil du chronomètre. Tu peux quand même envoyer
                les messages à la main.
              </p>
            )}

            {ecoule !== null && !fin && (
              <div className="rounded-md bg-[#eef1f4] px-3 py-2 text-sm">
                {prochain ? (
                  <p>
                    <span className="font-semibold">Prochain message : </span>T+{prochain.minute} ·{' '}
                    {acteur(prochain.emetteur)?.nom ?? prochain.emetteur}
                    {situation(prochain) === 'a_venir'
                      ? ` · dans ${formaterDuree(prochain.minute * 60000 - ecoule)}`
                      : ' · à envoyer maintenant'}
                  </p>
                ) : (
                  <p className="font-semibold">Tous les messages du scénario ont été envoyés.</p>
                )}
                {relancesEchues.length > 0 && (
                  <p className="mt-1 font-semibold text-[#d9480f]">
                    {relancesEchues.length === 1
                      ? '1 relance est possible : vérifie si le stagiaire a réagi.'
                      : `${relancesEchues.length} relances sont possibles : vérifie si le stagiaire a réagi.`}
                  </p>
                )}
              </div>
            )}

            <ol className="space-y-3">
              {scenario.chronologie.map((inj) => {
                const envoyeLe = envoisParInjection.get(inj.id);
                const idRelance = `${inj.id}-relance`;
                const relanceLe = envoisParInjection.get(idRelance);
                const v = victime(inj.victime);
                const relance = inj.siPasDeReaction;
                const titulaire = titulaireActeur(inj.emetteur, stagiaires);
                const etat = situation(inj);
                const relanceEchue = relancesEchues.some((r) => r.id === inj.id);
                const styleCarte =
                  etat === 'envoye'
                    ? 'border-[#c9d2dc] bg-[#f6f8fa]'
                    : etat === 'maintenant'
                      ? 'border-2 border-[#d9480f] bg-[#fff4ec]'
                      : etat === 'retard'
                        ? 'border-2 border-[#c92a2a] bg-[#fff5f5]'
                        : 'border-[#1d3a5f]';

                return (
                  <li key={inj.id} className={`rounded-lg border p-3 ${styleCarte}`}>
                    {etat === 'maintenant' && (
                      <p className="mb-2 text-sm font-bold uppercase tracking-wide text-[#d9480f]">
                        ▶ À envoyer maintenant
                      </p>
                    )}
                    {etat === 'retard' && ecoule !== null && (
                      <p className="mb-2 text-sm font-bold uppercase tracking-wide text-[#c92a2a]">
                        En retard de {Math.floor(ecoule / 60000 - inj.minute)} min
                      </p>
                    )}
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-semibold">
                        <span className="mr-2 rounded bg-[#1d3a5f] px-2 py-0.5 font-mono text-sm text-white">
                          T+{inj.minute}
                        </span>
                        {acteur(inj.emetteur)?.nom ?? inj.emetteur}
                        {titulaire && (
                          <span className="ml-2 rounded bg-[#e5d9f2] px-2 py-0.5 text-xs font-semibold text-[#5f3dc4]">
                            Rôle tenu par {titulaire.pseudo}
                          </span>
                        )}
                      </p>
                      <span className="text-xs text-[#5b6b7c]">
                        {libelleType(inj.type)}
                        {v ? ` · ${v.libelle}` : ''}
                      </span>
                    </div>

                    <p className="mt-2 whitespace-pre-wrap">{inj.message}</p>

                    {inj.reactionAttendue && (
                      <p className="mt-2 rounded-md bg-[#fff4ec] px-3 py-2 text-sm">
                        <span className="font-semibold">Attendu : </span>
                        {inj.reactionAttendue}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      {envoyeLe ? (
                        <span className="text-sm font-medium text-[#2f9e44]">
                          ✓ Envoyé à {heure(envoyeLe)}
                          {debut && new Date(envoyeLe) >= new Date(debut.cree_le)
                            ? ` (T+${formaterDuree(new Date(envoyeLe).getTime() - new Date(debut.cree_le).getTime())})`
                            : ''}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => envoyer(inj.id, inj, inj.message)}
                          disabled={envoiEnCours !== null}
                          className="rounded-md bg-[#d9480f] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                        >
                          {envoiEnCours === inj.id
                            ? 'Envoi…'
                            : titulaire
                              ? `Envoyer à ${titulaire.pseudo} (consigne)`
                              : 'Envoyer'}
                        </button>
                      )}
                      {etat === 'a_venir' && ecoule !== null && (
                        <span className="text-sm text-[#5b6b7c]">
                          Prévu dans {formaterDuree(inj.minute * 60000 - ecoule)}
                        </span>
                      )}
                    </div>

                    {relance && (
                      <div
                        className={`mt-3 border-t border-dashed pt-3 text-sm ${
                          relanceEchue ? 'border-[#d9480f]' : 'border-[#c9d2dc]'
                        }`}
                      >
                        {relanceEchue && (
                          <p className="mb-1 font-bold text-[#d9480f]">
                            ⏱ Délai dépassé : le stagiaire a-t-il réagi ? Sinon, envoie la relance.
                          </p>
                        )}
                        <p>
                          <span className="font-semibold">
                            Relance si pas de réaction sous {relance.delaiMinutes} min :{' '}
                          </span>
                          {relance.message}
                        </p>
                        <div className="mt-2">
                          {relanceLe ? (
                            <span className="font-medium text-[#2f9e44]">✓ Relance envoyée à {heure(relanceLe)}</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => envoyer(idRelance, inj, relance.message)}
                              disabled={envoiEnCours !== null || !envoyeLe}
                              className="rounded-md border border-[#d9480f] px-3 py-1.5 font-semibold text-[#d9480f] disabled:opacity-40"
                            >
                              {envoiEnCours === idRelance ? 'Envoi…' : 'Envoyer la relance'}
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {/* ---------- Ordre de mission ---------- */}
        {onglet === 'mission' && <OrdreDeMission scenario={scenario} />}

        {/* ---------- Moyens ---------- */}
        {onglet === 'moyens' && (
          <div className="space-y-4">
            <ul className="space-y-2">
              {scenario.moyens.map((m) => {
                const parent = scenario.moyens.find((p) => p.id === m.rattachement);
                return (
                  <li key={m.id} className={`rounded-md border border-[#e3e8ee] p-3 ${parent ? 'ml-6' : ''}`}>
                    <p className="font-semibold">
                      {m.indicatif}{' '}
                      <span className="text-sm font-normal text-[#5b6b7c]">({LIBELLES_TYPE_MOYEN[m.type]})</span>
                    </p>
                    {m.description && <p className="text-sm">{m.description}</p>}
                    {parent && <p className="text-xs text-[#5b6b7c]">Rattaché à : {parent.indicatif}</p>}
                  </li>
                );
              })}
            </ul>

            <div>
              <h3 className="font-semibold">Rôles que tu joues</h3>
              <ul className="mt-2 space-y-1 text-sm">
                {scenario.acteurs.map((a) => (
                  <li key={a.id}>
                    <span className="font-medium">{a.nom}</span>{' '}
                    <span className="text-[#5b6b7c]">({LIBELLES_TYPE_ACTEUR[a.type]})</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* ---------- Victimes ---------- */}
        {onglet === 'victimes' && (
          <ul className="space-y-4">
            {scenario.victimes.map((v) => {
              const style = STYLE_GRAVITE[v.gravite];
              const infos = [
                v.sexe === 'homme' ? 'Homme' : v.sexe === 'femme' ? 'Femme' : null,
                v.age ? `${v.age} ans` : null,
              ]
                .filter(Boolean)
                .join(', ');
              return (
                <li key={v.id} className="rounded-lg border border-[#e3e8ee] p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded px-2 py-0.5 text-xs font-bold ${style.fond} ${style.texte}`}>
                      {style.libelle}
                    </span>
                    <p className="font-semibold">{v.libelle}</p>
                  </div>
                  {infos && <p className="text-sm text-[#5b6b7c]">{infos}</p>}

                  <p className="mt-2 text-sm">
                    <span className="font-semibold">Bilan : </span>
                    {v.bilan}
                  </p>

                  {v.evolution.length > 0 && (
                    <div className="mt-2 text-sm">
                      <p className="font-semibold">Évolution :</p>
                      <ul className="mt-1 list-disc space-y-1 pl-5">
                        {v.evolution.map((ev, index) => (
                          <li key={index}>
                            Après {ev.apresMinutes} min : {ev.description}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <p className="mt-2 rounded-md bg-[#fff4ec] px-3 py-2 text-sm">
                    <span className="font-semibold">Conduite attendue : </span>
                    {v.conduiteAttendue}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

function OrdreDeMission({ scenario }: { scenario: Scenario }) {
  const om = scenario.ordreMission;
  const d = om.dimensionnement;
  const r = calculerDimensionnement(d);

  return (
    <div className="space-y-4 text-sm">
      <dl className="space-y-2">
        <div>
          <dt className="font-semibold">Événement</dt>
          <dd>{om.evenement}</dd>
        </div>
        <div>
          <dt className="font-semibold">Lieu</dt>
          <dd>{om.lieu}</dd>
        </div>
        <div>
          <dt className="font-semibold">Horaires</dt>
          <dd>{om.horaires}</dd>
        </div>
      </dl>

      <div className="rounded-md bg-[#eef1f4] p-3">
        <h3 className="font-semibold">Dimensionnement (grille RNMSC-DPS)</h3>
        <ul className="mt-2 space-y-1">
          <li>Public (P1) : {d.effectifPublic.toLocaleString('fr-FR')} personnes</li>
          <li>Comportement du public (P2) : {LIBELLES_NIVEAU[d.comportementPublic]}</li>
          <li>Environnement (E1) : {LIBELLES_NIVEAU[d.environnement]}</li>
          <li>Délai des secours publics (E2) : {LIBELLES_NIVEAU[d.delaiSecoursPublics]}</li>
          <li>
            Indice de risque : {r.indiceRisque.toLocaleString('fr-FR')} · RIS : {r.ris.toLocaleString('fr-FR')}
          </li>
        </ul>
        <p className="mt-2 font-semibold">
          {LIBELLES_TYPE_DPS[r.typeDps]} : {r.effectifIntervenants} intervenants secouristes
        </p>
      </div>

      <div>
        <h3 className="font-semibold">Consignes</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          {om.consignes.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="font-semibold">Objectifs pédagogiques</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          {scenario.objectifs.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
