'use client';

import ListeAssociations from './ListeAssociations';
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
  const titre = 'text-[13px] font-bold tracking-[0.08em] text-marine uppercase';

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-trait bg-white p-4 text-sm">
      <h2 className="text-base font-bold">Ordre de mission</h2>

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
        <h3 className={titre}>Dimensionnement du dispositif</h3>
        <ul className="mt-2 flex flex-col gap-1">
          <li>Public attendu : {d.effectifPublic.toLocaleString('fr-FR')} personnes</li>
          <li>Comportement du public : {LIBELLES_NIVEAU[d.comportementPublic]}</li>
          <li>Environnement : {LIBELLES_NIVEAU[d.environnement]}</li>
          <li>Délai des secours publics : {LIBELLES_NIVEAU[d.delaiSecoursPublics]}</li>
        </ul>
        <p className="mt-2 font-semibold">
          {LIBELLES_TYPE_DPS[r.typeDps]} : {r.effectifIntervenants} intervenants secouristes
        </p>
      </div>

      <ListeAssociations scenario={scenario} titre={titre} />

      <div>
        <h3 className={titre}>Tes moyens</h3>
        <ul className="mt-2 flex flex-col gap-2">
          {scenario.moyens.map((m) => {
            const parent = scenario.moyens.find((p) => p.id === m.rattachement);
            const association = scenario.associations?.find((a) => a.id === m.association);
            return (
              <li
                key={m.id}
                className={`rounded-lg border border-trait p-3 ${parent ? 'ml-4' : ''}`}
                style={association ? { borderLeft: `4px solid ${association.couleur}` } : undefined}
              >
                <p className="font-semibold">
                  {m.indicatif}{' '}
                  <span className="font-normal text-doux">
                    ({LIBELLES_TYPE_MOYEN[m.type]}
                    {association ? ` · ${association.nom}` : ''})
                  </span>
                </p>
                {m.description && <p>{m.description}</p>}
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
    </section>
  );
}
