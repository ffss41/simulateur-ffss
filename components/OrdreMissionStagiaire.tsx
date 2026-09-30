'use client';

import { calculerDimensionnement, LIBELLES_NIVEAU, LIBELLES_TYPE_DPS } from '../lib/dimensionnement';
import { LIBELLES_TYPE_MOYEN, type Scenario } from '../lib/scenario';

/**
 * Ordre de mission tel que le stagiaire le reçoit.
 * On n'y montre QUE ce qu'un responsable connaît avant la mission :
 * pas de titre du scénario, pas de victimes, pas de chronologie, pas d'attendus.
 */
export default function OrdreMissionStagiaire({ scenario }: { scenario: Scenario }) {
  const om = scenario.ordreMission;
  const d = om.dimensionnement;
  const r = calculerDimensionnement(d);

  return (
    <details open className="rounded-lg bg-white shadow-sm">
      <summary className="cursor-pointer select-none p-4 text-lg font-bold">Ordre de mission</summary>

      <div className="space-y-4 border-t border-[#e3e8ee] p-4 text-sm">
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
          <h3 className="font-semibold">Dimensionnement du dispositif</h3>
          <ul className="mt-2 space-y-1">
            <li>Public attendu : {d.effectifPublic.toLocaleString('fr-FR')} personnes</li>
            <li>Comportement du public : {LIBELLES_NIVEAU[d.comportementPublic]}</li>
            <li>Environnement : {LIBELLES_NIVEAU[d.environnement]}</li>
            <li>Délai des secours publics : {LIBELLES_NIVEAU[d.delaiSecoursPublics]}</li>
          </ul>
          <p className="mt-2 font-semibold">
            {LIBELLES_TYPE_DPS[r.typeDps]} : {r.effectifIntervenants} intervenants secouristes
          </p>
        </div>

        <div>
          <h3 className="font-semibold">Tes moyens</h3>
          <ul className="mt-2 space-y-2">
            {scenario.moyens.map((m) => {
              const parent = scenario.moyens.find((p) => p.id === m.rattachement);
              return (
                <li key={m.id} className={`rounded-md border border-[#e3e8ee] p-3 ${parent ? 'ml-4' : ''}`}>
                  <p className="font-semibold">
                    {m.indicatif}{' '}
                    <span className="font-normal text-[#5b6b7c]">({LIBELLES_TYPE_MOYEN[m.type]})</span>
                  </p>
                  {m.description && <p>{m.description}</p>}
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <h3 className="font-semibold">Consignes</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {om.consignes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>

        <p className="text-[#5b6b7c]">
          Tu peux replier cet ordre de mission en cliquant sur son titre. Il reste disponible pendant tout
          l’exercice.
        </p>
      </div>
    </details>
  );
}