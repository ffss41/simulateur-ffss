import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LiensMenu, { type SectionMenu } from "@/components/LiensMenu";

const ROLES: Record<string, string> = {
  administrateur: "Administrateur",
  responsable: "Responsable formation",
  formateur: "Formateur",
  consultation: "Consultation",
};

// Tracés des icônes (style trait, 24 × 24)
const I = {
  portail: "M3 11l9-8 9 8M5 10v10h14V10",
  planning: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  membres: "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 11a3 3 0 100-6M22 21c0-3-2-5-5-5.5",
  vehicules: "M2 7h12v10H2zM14 10h4l3 3v4h-7M6 20a2 2 0 100-4 2 2 0 000 4zM17 20a2 2 0 100-4 2 2 0 000 4z",
  geoloc: "M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11zM12 12a2 2 0 100-4 2 2 0 000 4z",
  sessions: "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5",
  continues: "M20 12a8 8 0 11-3-6.2M20 4v5h-5",
  personnes: "M3 5h18v14H3zM8 12a2 2 0 100-4 2 2 0 000 4zM5 16c1-2 5-2 6 0M14 9h4M14 13h4",
  catalogue: "M4 4h6a2 2 0 012 2v14a2 2 0 00-2-2H4zM20 4h-6a2 2 0 00-2 2v14a2 2 0 012-2h6z",
  salles: "M4 21V4h12v17M16 8h4v13M9 12h.01M2 21h20",
  simulateur: "M12 21a9 9 0 100-18 9 9 0 000 18zM15.5 8.5l-2 5-5 2 2-5z",
  utilisateurs: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  reglages: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M14 4v4M8 10v4M16 16v4",
};

// Menu latéral commun à tout le logiciel (rien si personne n'est connecté)
export default async function MenuLateral() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: role }, { data: accesPlanning }, { data: animateur }] = await Promise.all([
    supabase.rpc("mon_role"),
    supabase.rpc("planning_est_responsable"),
    supabase.rpc("sim_est_animateur"),
  ]);
  const gestionnaire = role === "administrateur" || role === "responsable";
  const planning = accesPlanning === true;

  async function seDeconnecter() {
    "use server";
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/login");
  }

  const sections: SectionMenu[] = [
    { titre: "Accueil", liens: [{ href: "/", libelle: "Portail", icone: I.portail }] },
  ];

  if (planning) {
    sections.push({
      titre: "Opérationnel",
      liens: [
        { href: "/admin/planning", libelle: "Planning DPS", icone: I.planning },
        { href: "/admin/membres", libelle: "Membres", icone: I.membres },
        { href: "/admin/vehicules", libelle: "Véhicules", icone: I.vehicules },
        { href: "/admin/geoloc", libelle: "Géolocalisation", icone: I.geoloc },
      ],
    });
  }

  if (role) {
    sections.push({
      titre: "Formations",
      liens: [
        { href: "/sessions", libelle: "Sessions", icone: I.sessions },
        { href: "/echeances", libelle: "Formations continues", icone: I.continues },
        { href: "/personnes", libelle: "Personnes", icone: I.personnes },
        { href: "/catalogue", libelle: "Catalogue", icone: I.catalogue },
        ...(gestionnaire ? [{ href: "/salles", libelle: "Salles", icone: I.salles }] : []),
      ],
    });
  }

  if (animateur === true) {
    sections.push({
      titre: "Entraînement",
      liens: [{ href: "/simulateur", libelle: "Simulateur", icone: I.simulateur }],
    });
  }

  const administration = [
    ...(role === "administrateur" ? [{ href: "/utilisateurs", libelle: "Utilisateurs", icone: I.utilisateurs }] : []),
    ...(planning ? [{ href: "/admin/reglages", libelle: "Réglages du planning", icone: I.reglages }] : []),
  ];
  if (administration.length > 0) sections.push({ titre: "Administration", liens: administration });

  const email = user.email ?? "";
  const libelleRole = role ? ROLES[role] : planning ? "Responsable planning" : "Sans rôle";

  return (
    <div className="flex w-full lg:w-[264px] lg:flex-[0_0_264px] print:hidden">
    <nav
      aria-label="Menu principal"
      className="flex w-full flex-col bg-[#1a2e5c] px-4 py-5 text-[#dbe3f2] lg:min-h-screen"
    >
      <a href="/" className="mb-3.5 flex items-center gap-3 border-b border-white/10 px-2 pb-5 no-underline hover:text-white">
        <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="" width={32} height={32} />
        </span>
        <span className="flex flex-col leading-tight">
          <span className="font-titre text-lg font-bold text-white">FFSS 41</span>
          <span className="text-xs text-[#9fb0d0]">Sauvetage et Secourisme</span>
        </span>
      </a>

      <LiensMenu sections={sections} />

      <div className="mt-auto flex flex-col gap-2.5 border-t border-white/10 px-2.5 pt-3.5">
        <a href="/compte" className="flex items-center gap-2.5 text-[#dbe3f2] no-underline hover:text-white">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#ffca08] text-sm font-bold uppercase text-[#1a2e5c]">
            {email.charAt(0)}
          </span>
          <span className="flex min-w-0 flex-col text-[13px] leading-tight">
            <span className="truncate font-semibold text-white">{email}</span>
            <span className="text-[#9fb0d0]">{libelleRole}</span>
          </span>
        </a>
        <form action={seDeconnecter}>
          <button className="flex h-10 w-full items-center justify-center rounded-lg border border-white/30 text-sm font-semibold text-[#dbe3f2] hover:bg-white/10">
            Déconnexion
          </button>
        </form>
      </div>
    </nav>
    </div>
  );
}
