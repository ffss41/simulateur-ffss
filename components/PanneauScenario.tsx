'use client';

import { useState } from 'react';
import ListeAssociations from './ListeAssociations';
import AnimationsCarte from './AnimationsCarte';
import GrilleDebriefing from './GrilleDebriefing';
import { lireEvaluations } from '../lib/debriefing';
import { formaterDuree, tempsEcoule, trouverDebut, trouverFin, useMaintenant } from '../lib/deroule';
import { calculerDimensionnement, LIBELLES_NIVEAU, LIBELLES_TYPE_DPS } from '../lib/dimensionnement';
import {
  destinataireAutomatique,
  envoyerInjection,
  heuresEnvoi,
  relancesEchues,
  situationInjection,
} from '../lib/injections';
import { titulaireActeur, titulairesPrincipal } from '../lib/roles';
import {
  LIBELLES_DIFFICULTE,
  LIBELLES_TYPE_ACTEUR,
  LIBELLES_TYPE_MOYEN,
  type CouleurReperage,
  type Injection,
  type Scenario,
} from '../lib/scenario';
import { verifierScenario } from '../lib/scenarios';
import { decrireParticipant, libelleFonction, libelleType } from '../lib/types';
import type { Evenement, Participant } from '../lib/types';

type Props = {
  code: string;
  scenario: Scenario;
  sessionId: string;
  moiId: string;
  participants: Participant[];
  stagiaires: Participant[];
  evenements: Evenement[];
};

type Onglet = 'chronologie' | 'mission' | 'victimes' | 'carte' | 'debriefing';

const STYLE_GRAVITE: Record<CouleurReperage, { fond: string; texte: string; libelle: string }> = {
  vert: { fond: 'bg-[#2b8a3e]', texte: 'text-white', libelle: 'Vert' },
  jaune: { fond: 'bg-[#f2c94c]', texte: 'text-encre', libelle: 'Jaune' },
  rouge: { fond: 'bg-[#c92a2a]', texte: 'text-white', libelle: 'Rouge' },
  noir: { fond: 'bg-[#1b1b1b]', texte: 'text-white', libelle: 'Noir' },
};

/** Panneau de droite de l'animateur : le scénario en onglets, du déroulé au débriefing. */
export default function PanneauScenario({
  code,
  scenario,
  sessionId,
  moiId,
  participants,
  stagiaires,
  evenements,
}: Props) {
  // Sans choix de l'animateur : la chronologie pendant l'exercice, le débriefing une fois terminé
  const [ongletChoisi, setOngletChoisi] = useState<Onglet | null>(null);
  // « auto » : le stagiaire qui tient le rôle principal (ou tout le monde s'il n'y en a pas)
  const [destinataire, setDestinataire] = useState('auto');
  const [envoiEnCours, setEnvoiEnCours] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  const debut = trouverDebut(evenements);
  const fin = trouverFin(evenements);
  const maintenant = useMaintenant(Boolean(debut) && !fin);
  const ecoule = tempsEcoule(evenements, maintenant);
  const onglet: Onglet = ongletChoisi ?? (fin ? 'debriefing' : 'chronologie');

  const problemes = verifierScenario(scenario);
  const envois = heuresEnvoi(evenements);
  const relances = debut && !fin ? relancesEchues(scenario, envois, maintenant) : [];
  const principal = titulairesPrincipal(stagiaires)[0];
  const evaluations = lireEvaluations(evenements);
  const evalues = scenario.criteres.filter((c) => evaluations.get(c.id)?.niveau).length;
  const heureDebut = debut ? new Date(debut.cree_le).getTime() : null;

  const acteur = (id: string) => scenario.acteurs.find((a) => a.id === id);

  /** « T+14:05 » si l'exercice a démarré, sinon l'heure */
  function quand(iso: string): string {
    const t = new Date(iso).getTime();
    return heureDebut !== null && t >= heureDebut
      ? `T+${formaterDuree(t - heureDebut)}`
      : new Date(iso).toLocaleTimeString('fr-FR');
  }

  async function envoyer(idEnvoi: string, injection: Injection, texte: string) {
    setEnvoiEnCours(idEnvoi);
    setErreur(null);
    const probleme = await envoyerInjection({
      sessionId,
      animateurId: moiId,
      scenario,
      injection,
      idEnvoi,
      texte,
      stagiaires,
      destinataireId:
        destinataire === 'auto' ? destinataireAutomatique(stagiaires) : destinataire === 'tous' ? null : destinataire,
    });
    if (probleme) setErreur(probleme);
    setEnvoiEnCours(null);
  }

  const onglets: { valeur: Onglet; libelle: string }[] = [
    { valeur: 'chronologie', libelle: relances.length > 0 ? `Chronologie · ${relances.length} ⏱` : 'Chronologie' },
    { valeur: 'mission', libelle: 'Mission' },
    { valeur: 'victimes', libelle: 'Victimes' },
    { valeur: 'carte', libelle: 'Carte' },
    { valeur: 'debriefing', libelle: `Débriefing · ${evalues}/${scenario.criteres.length}` },
  ];

  return (
    <section className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-trait bg-white">
      <div className="border-b border-voile px-4 pt-3">
        <p className="text-xs text-doux">
          {libelleFonction(scenario.fonction)} · {LIBELLES_DIFFICULTE[scenario.difficulte]} · {scenario.dureeMinutes}{' '}
          min
        </p>
        {problemes.length > 0 && (
          <div className="mt-2 rounded-lg border border-intervention bg-[#fff5f5] p-3 text-sm">
            <p className="font-semibold">Ce scénario contient des erreurs :</p>
            <ul className="mt-1 list-disc pl-5">
              {problemes.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        )}
        <nav className="-mx-1 mt-2 flex gap-1 overflow-x-auto pb-2" aria-label="Parties du scénario">
          {onglets.map((o) => (
            <button
              key={o.valeur}
              type="button"
              onClick={() => setOngletChoisi(o.valeur)}
              aria-pressed={onglet === o.valeur}
              className={`h-9 shrink-0 rounded-lg px-3 text-sm font-semibold whitespace-nowrap ${
                onglet === o.valeur ? 'bg-marine text-white' : 'text-encre hover:bg-voile'
              }`}
            >
              {o.libelle}
            </button>
          ))}
        </nav>
      </div>

      <div className="max-h-[78vh] overflow-y-auto p-4">
        {/* ---------- Chronologie : ligne de temps ---------- */}
        {onglet === 'chronologie' && (
          <div className="flex flex-col gap-3">
            <label className="flex flex-col gap-1 text-xs font-semibold text-doux">
              Envoyer les messages du scénario à
              <select
                className="h-10 rounded-lg border border-[#c3ccd6] bg-white px-2 text-sm font-normal text-encre"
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
            </label>
            {erreur && <p className="text-sm text-intervention">{erreur}</p>}

            <ol className="flex flex-col">
              {scenario.chronologie.map((inj) => {
                const etat = situationInjection(inj, envois, ecoule);
                const envoyeLe = envois.get(inj.id);
                const idRelance = `${inj.id}-relance`;
                const relanceLe = envois.get(idRelance);
                const relanceEchue = relances.some((r) => r.id === inj.id);
                const titulaire = titulaireActeur(inj.emetteur, stagiaires);
                const victime = scenario.victimes.find((v) => v.id === inj.victime);
                const couleurTPlus =
                  etat === 'envoye'
                    ? 'text-[#6b7a89]'
                    : etat === 'maintenant'
                      ? 'text-signal'
                      : etat === 'retard'
                        ? 'text-intervention'
                        : 'text-encre';
                const cadre =
                  etat === 'maintenant'
                    ? 'rounded-lg bg-signal-clair p-3'
                    : etat === 'retard'
                      ? 'rounded-lg bg-[#fff5f5] p-3'
                      : '';

                return (
                  <li
                    key={inj.id}
                    className="grid grid-cols-[52px_minmax(0,1fr)] gap-3 border-t border-voile py-3 first:border-t-0"
                  >
                    <span className={`pt-0.5 font-mono font-semibold ${couleurTPlus}`}>T+{inj.minute}</span>
                    <div className={`flex flex-col gap-1.5 ${cadre}`}>
                      {etat === 'maintenant' && (
                        <span className="text-xs font-bold tracking-[0.08em] text-signal uppercase">
                          À envoyer maintenant
                        </span>
                      )}
                      {etat === 'retard' && ecoule !== null && (
                        <span className="text-xs font-bold tracking-[0.08em] text-intervention uppercase">
                          En retard de {Math.floor(ecoule / 60000 - inj.minute)} min
                        </span>
                      )}
                      <span className="text-[13px] text-doux">
                        <span className="font-semibold text-encre">{acteur(inj.emetteur)?.nom ?? inj.emetteur}</span>
                        {titulaire && (
                          <span className="font-semibold text-[#5f3dc4]"> · rôle tenu par {titulaire.pseudo}</span>
                        )}
                        {' · '}
                        {libelleType(inj.type)}
                        {victime ? ` · ${victime.libelle}` : ''}
                        {etat === 'a_venir' && ecoule !== null
                          ? ` · dans ${formaterDuree(inj.minute * 60000 - ecoule)}`
                          : ''}
                      </span>
                      <p className={`text-sm whitespace-pre-wrap ${etat === 'envoye' ? 'text-doux' : ''}`}>
                        {inj.message}
                      </p>
                      {inj.reactionAttendue && etat !== 'envoye' && (
                        <p className="text-[13px] text-[#5a3a1e]">
                          <span className="font-bold">Attendu : </span>
                          {inj.reactionAttendue}
                        </p>
                      )}

                      {envoyeLe ? (
                        <span className="text-[13px] font-semibold text-dispo">✓ Envoyé à {quand(envoyeLe)}</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => envoyer(inj.id, inj, inj.message)}
                          disabled={envoiEnCours !== null}
                          className={`mt-1 h-9 self-start rounded-lg px-3 text-sm font-semibold disabled:opacity-50 ${
                            etat === 'maintenant' || etat === 'retard'
                              ? 'bg-signal text-white'
                              : titulaire
                                ? 'border border-[#5f3dc4] text-[#5f3dc4]'
                                : 'border border-marine text-marine'
                          }`}
                        >
                          {envoiEnCours === inj.id
                            ? 'Envoi…'
                            : titulaire
                              ? `Envoyer à ${titulaire.pseudo} (consigne)`
                              : 'Envoyer'}
                        </button>
                      )}

                      {inj.siPasDeReaction && (
                        <div
                          className={`mt-1 flex flex-col gap-1.5 border-t border-dashed pt-2 text-[13px] ${
                            relanceEchue ? 'border-signal' : 'border-trait'
                          }`}
                        >
                          {relanceEchue && (
                            <span className="font-bold text-signal">
                              ⏱ Délai dépassé : le stagiaire a-t-il réagi ? Sinon, envoie la relance.
                            </span>
                          )}
                          <span className="text-doux">
                            <span className="font-semibold">
                              Relance si pas de réaction sous {inj.siPasDeReaction.delaiMinutes} min :{' '}
                            </span>
                            {inj.siPasDeReaction.message}
                          </span>
                          {relanceLe ? (
                            <span className="font-semibold text-dispo">✓ Relance envoyée à {quand(relanceLe)}</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => envoyer(idRelance, inj, inj.siPasDeReaction?.message ?? '')}
                              disabled={envoiEnCours !== null || !envoyeLe}
                              className="h-9 self-start rounded-lg border border-signal px-3 text-sm font-semibold text-signal disabled:opacity-40"
                            >
                              {envoiEnCours === idRelance ? 'Envoi…' : 'Envoyer la relance'}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {/* ---------- Mission : ordre de mission, moyens et rôles joués ---------- */}
        {onglet === 'mission' && <OrdreDeMission scenario={scenario} />}

        {/* ---------- Victimes ---------- */}
        {onglet === 'victimes' && (
          <ul className="flex flex-col gap-3">
            {scenario.victimes.map((v) => {
              const style = STYLE_GRAVITE[v.gravite];
              const infos = [
                v.sexe === 'homme' ? 'Homme' : v.sexe === 'femme' ? 'Femme' : null,
                v.age ? `${v.age} ans` : null,
              ]
                .filter(Boolean)
                .join(', ');
              return (
                <li key={v.id} className="flex flex-col gap-2 rounded-lg border border-trait p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded px-2 py-0.5 text-xs font-bold ${style.fond} ${style.texte}`}>
                      {style.libelle}
                    </span>
                    <span className="font-semibold">{v.libelle}</span>
                  </div>
                  {infos && <span className="text-doux">{infos}</span>}
                  <p>
                    <span className="font-semibold">Bilan : </span>
                    {v.bilan}
                  </p>
                  {v.evolution.length > 0 && (
                    <div>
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
                  <p className="rounded-lg bg-signal-clair px-3 py-2">
                    <span className="font-semibold">Conduite attendue : </span>
                    {v.conduiteAttendue}
                  </p>
                </li>
              );
            })}
          </ul>
        )}

        {/* ---------- Carte : animations prévues ---------- */}
        {onglet === 'carte' && (
          <AnimationsCarte
            scenario={scenario}
            sessionId={sessionId}
            moiId={moiId}
            evenements={evenements}
            desactive={Boolean(fin)}
          />
        )}

        {/* ---------- Débriefing ---------- */}
        {onglet === 'debriefing' && (
          <GrilleDebriefing
            code={code}
            scenario={scenario}
            sessionId={sessionId}
            moiId={moiId}
            evenements={evenements}
            participants={participants}
          />
        )}
      </div>
    </section>
  );
}

function OrdreDeMission({ scenario }: { scenario: Scenario }) {
  const om = scenario.ordreMission;
  const d = om.dimensionnement;
  const r = calculerDimensionnement(d);
  const titre = 'text-[13px] font-bold tracking-[0.08em] text-marine uppercase';

  return (
    <div className="flex flex-col gap-4 text-sm">
      <dl className="flex flex-col gap-2">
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

      <div className="rounded-lg bg-voile p-3">
        <h3 className={titre}>Dimensionnement (RNMSC-DPS)</h3>
        <ul className="mt-2 flex flex-col gap-1">
          <li>Public (P1) : {d.effectifPublic.toLocaleString('fr-FR')} personnes</li>
          <li>Comportement du public (P2) : {LIBELLES_NIVEAU[d.comportementPublic]}</li>
          <li>Environnement (E1) : {LIBELLES_NIVEAU[d.environnement]}</li>
          <li>Délai des secours publics (E2) : {LIBELLES_NIVEAU[d.delaiSecoursPublics]}</li>
          <li>
            Indice de risque : <span className="font-mono">{r.indiceRisque.toLocaleString('fr-FR')}</span> · RIS :{' '}
            <span className="font-mono">{r.ris.toLocaleString('fr-FR')}</span>
          </li>
        </ul>
        <p className="mt-2 font-semibold">
          {LIBELLES_TYPE_DPS[r.typeDps]} : {r.effectifIntervenants} intervenants secouristes
        </p>
      </div>

      <ListeAssociations scenario={scenario} titre={titre} />

      <div>
        <h3 className={titre}>Moyens</h3>
        <ul className="mt-2 flex flex-col gap-1">
          {scenario.moyens.map((m) => {
            const association = scenario.associations?.find((a) => a.id === m.association);
            return (
              <li key={m.id}>
                <span className="font-semibold">{m.indicatif}</span>{' '}
                <span className="text-doux">
                  ({LIBELLES_TYPE_MOYEN[m.type]}
                  {association ? ` · ${association.nom}` : ''})
                </span>
                {m.description ? ` · ${m.description}` : ''}
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <h3 className={titre}>Consignes</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {om.consignes.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className={titre}>Objectifs pédagogiques</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {scenario.objectifs.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className={titre}>Rôles que tu joues</h3>
        <ul className="mt-2 flex flex-col gap-1">
          {scenario.acteurs.map((a) => (
            <li key={a.id}>
              <span className="font-semibold">{a.nom}</span>{' '}
              <span className="text-doux">({LIBELLES_TYPE_ACTEUR[a.type]})</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
