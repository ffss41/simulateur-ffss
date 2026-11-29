"use client";

import { usePathname } from "next/navigation";

// Pages affichées en plein écran, sans le menu latéral :
// connexion, appli des secouristes, exercices en cours du simulateur
const PLEIN_ECRAN = ["/login", "/app", "/simulateur/animateur", "/simulateur/stagiaire"];

export default function MasquerSurPlanning({ children }: { children: React.ReactNode }) {
  const chemin = usePathname() || "";
  const pleinEcran = PLEIN_ECRAN.some((p) => chemin === p || chemin.startsWith(p + "/"));
  if (pleinEcran) return null;
  return <>{children}</>;
}
