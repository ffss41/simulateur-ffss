import type { Scenario } from '../lib/scenario';

/** Vrai si la couleur est claire (il faut alors écrire en foncé dessus) */
function couleurClaire(couleur: string): boolean {
  const r = parseInt(couleur.slice(1, 3), 16);
  const v = parseInt(couleur.slice(3, 5), 16);
  const b = parseInt(couleur.slice(5, 7), 16);
  return 0.299 * r + 0.587 * v + 0.114 * b > 150;
}

/**
 * Associations (ou zones de coordination) d'un scénario, affichées dans l'ordre de mission.
 * N'affiche rien si le scénario n'en déclare pas.
 */
export default function ListeAssociations({ scenario, titre }: { scenario: Scenario; titre: string }) {
  const associations = scenario.associations ?? [];
  if (associations.length === 0) return null;

  return (
    <div>
      <h3 className={titre}>{scenario.titreAssociations ?? 'Associations engagées'}</h3>
      <ul className="mt-2 flex flex-col gap-2">
        {associations.map((a) => (
          <li
            key={a.id}
            className="flex gap-3 rounded-lg border border-trait p-3"
            style={{ borderLeft: `5px solid ${a.couleur}` }}
          >
            <span
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold"
              style={{ backgroundColor: a.couleur, color: couleurClaire(a.couleur) ? '#14202e' : '#ffffff' }}
            >
              {a.lettre}
            </span>
            <div className="min-w-0">
              <p className="font-semibold">{a.nom}</p>
              <p>{a.zone}</p>
              <p className="text-doux">
                {a.responsable}
                {a.effectif ? ` · ${a.effectif}` : ''}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
