"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type LienMenu = { href: string; libelle: string; icone: string };
export type SectionMenu = { titre: string; liens: LienMenu[] };

// Liens du menu latéral : la rubrique ouverte est surlignée en blanc
export default function LiensMenu({ sections }: { sections: SectionMenu[] }) {
  const chemin = usePathname() || "/";

  // Le lien actif est celui dont l'adresse correspond le mieux à la page ouverte
  const tous = sections.flatMap((s) => s.liens);
  const actif = tous
    .filter((l) => (l.href === "/" ? chemin === "/" : chemin === l.href || chemin.startsWith(l.href + "/")))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <div className="flex flex-col gap-3.5">
      {sections.map((section) => (
        <div key={section.titre}>
          <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#8597bd]">
            {section.titre}
          </div>
          {section.liens.map((lien) => {
            const estActif = lien.href === actif;
            return (
              <Link
                key={lien.href}
                href={lien.href}
                aria-current={estActif ? "page" : undefined}
                className={`flex h-10 items-center gap-3 rounded-lg px-2.5 text-sm no-underline transition-colors ${
                  estActif
                    ? "bg-white font-bold text-[#1a2e5c] hover:text-[#1a2e5c]"
                    : "font-medium text-[#dbe3f2] hover:bg-white/10 hover:text-white"
                }`}
              >
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={lien.icone} />
                </svg>
                <span>{lien.libelle}</span>
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );
}
