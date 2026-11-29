import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { calculerSituations, type Formation } from "@/lib/echeances";

// Tracés des icônes (style trait, 24 × 24)
const ICONES = {
  planning: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  formations: "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5",
  geoloc: "M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11zM12 12a2 2 0 100-4 2 2 0 000 4z",
  simulateur: "M12 21a9 9 0 100-18 9 9 0 000 18zM15.5 8.5l-2 5-5 2 2-5z",
};

const STATUTS: Record<string, { libelle: string; classe: string }> = {
  CONFIRME: { libelle: "Confirmé", classe: "bg-[#e3f4e8] text-[#1d6b35]" },
  EN_ATTENTE: { libelle: "En attente", classe: "bg-[#fff4d1] text-[#7a5a00]" },
  REPORTE: { libelle: "Reporté", classe: "bg-[#e8edf7] text-[#243e79]" },
  ANNULE: { libelle: "Annulé", classe: "bg-[#fde8e9] text-[#a3121a]" },
};

const MOIS_COURTS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

function Icone({ trace, couleur }: { trace: string; couleur: string }) {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={couleur}
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={trace} />
    </svg>
  );
}

// Portail : la page d'arrivée après la connexion
export default async function Portail() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: role }, { data: accesPlanning }, { data: animateur }] = await Promise.all([
    supabase.rpc("mon_role"),
    supabase.rpc("planning_est_responsable"),
    supabase.rpc("sim_est_animateur"),
  ]);
  const planning = accesPlanning === true;
  const gestionnaire = role === "administrateur" || role === "responsable";

  const { data: profil } = await supabase
    .from("profils")
    .select("personnes(prenom)")
    .eq("user_id", user.id)
    .maybeSingle();
  const prenom = (profil as any)?.personnes?.prenom as string | undefined;

  const aujourdhui = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });
  const dateDuJour = new Date().toLocaleDateString("fr-FR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris",
  });

  // ----- Planning : prochains événements et convocations à envoyer -----
  let evenements: any[] = [];
  let convocations = 0;
  let enAttente = 0;
  if (planning) {
    const [{ data }, conv, att] = await Promise.all([
      supabase
        .from("planning_evenements")
        .select("id, titre, lieu, date_debut, statut")
        .gte("date_debut", aujourdhui)
        .neq("statut", "ANNULE")
        .order("date_debut")
        .limit(5),
      supabase
        .from("planning_evenements")
        .select("*", { count: "exact", head: true })
        .gte("date_debut", aujourdhui)
        .eq("statut", "CONFIRME")
        .eq("convocation_envoyee", false),
      supabase
        .from("planning_evenements")
        .select("*", { count: "exact", head: true })
        .gte("date_debut", aujourdhui)
        .eq("statut", "EN_ATTENTE"),
    ]);
    evenements = data ?? [];
    convocations = conv.count ?? 0;
    enAttente = att.count ?? 0;
  }

  // ----- Formations : sessions à venir et formations continues à traiter -----
  let sessionsAVenir = 0;
  let continuesATraiter = 0;
  if (role) {
    const { count } = await supabase
      .from("sessions")
      .select("*", { count: "exact", head: true })
      .gt("date_debut", aujourdhui)
      .neq("statut", "annulee");
    sessionsAVenir = count ?? 0;

    const { data: formationsData } = await supabase
      .from("types_formation")
      .select("id, code, libelle, renouvelle_id, frequence_fc_mois");
    const formations = new Map<string, Formation>((formationsData ?? []).map((f: any) => [f.id, f]));
    const { data: diplomes } = await supabase
      .from("diplomes")
      .select("personne_id, type_formation_id, date_obtention, date_echeance");
    const parPersonne = new Map<string, any[]>();
    for (const d of diplomes ?? []) {
      parPersonne.set(d.personne_id, [...(parPersonne.get(d.personne_id) ?? []), d]);
    }
    continuesATraiter = [...parPersonne.values()]
      .flatMap((liste) => calculerSituations(liste, formations))
      .filter((s) => s.etat !== "a_jour").length;
  }

  // ----- Tuiles des outils -----
  const outils = [
    planning && { href: "/admin/planning", titre: "Planning DPS", texte: "Postes de secours, inscriptions et équipes", icone: ICONES.planning, fond: "bg-[#e8edf7]", trait: "#243e79" },
    role && { href: "/sessions", titre: "Formations", texte: "Sessions, stagiaires, documents", icone: ICONES.formations, fond: "bg-[#fff6d6]", trait: "#8a6a00" },
    planning && { href: "/admin/geoloc", titre: "Géolocalisation", texte: "Ambulances en direct sur la carte", icone: ICONES.geoloc, fond: "bg-[#fde8e9]", trait: "#c8141c" },
    animateur === true && { href: "/simulateur", titre: "Simulateur", texte: "Entraînement au commandement", icone: ICONES.simulateur, fond: "bg-[#e6f2ec]", trait: "#1f7a4d" },
  ].filter(Boolean) as { href: string; titre: string; texte: string; icone: string; fond: string; trait: string }[];

  // ----- À faire -----
  const aFaire = [
    planning && convocations > 0 && { texte: `${convocations} convocation${convocations > 1 ? "s" : ""} à envoyer`, href: "/admin/planning" },
    planning && enAttente > 0 && { texte: `${enAttente} événement${enAttente > 1 ? "s" : ""} en attente de confirmation`, href: "/admin/planning" },
    role && continuesATraiter > 0 && { texte: `${continuesATraiter} formation${continuesATraiter > 1 ? "s" : ""} continue${continuesATraiter > 1 ? "s" : ""} à traiter`, href: "/echeances" },
    role && { texte: `${sessionsAVenir} session${sessionsAVenir > 1 ? "s" : ""} de formation à venir`, href: "/sessions" },
  ].filter(Boolean) as { texte: string; href: string }[];

  // ----- Raccourcis -----
  const raccourcis = [
    ...(planning ? [{ href: "/admin/membres", texte: "Membres" }, { href: "/admin/vehicules", texte: "Véhicules" }] : []),
    ...(role ? [{ href: "/echeances", texte: "Formations continues" }, { href: "/personnes", texte: "Personnes" }] : []),
    ...(animateur === true ? [{ href: "/simulateur", texte: "Lancer un exercice" }] : []),
    { href: "/compte", texte: "Mon compte" },
  ];

  const carte = "rounded-[14px] border border-[#e3e8f1] bg-white";

  return (
    <main className="m-0 flex flex-col gap-7 rounded-none bg-transparent px-6 py-8 shadow-none lg:px-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-sm text-[#5b6576]">{dateDuJour.charAt(0).toUpperCase() + dateDuJour.slice(1)}</p>
          <h1 className="font-titre text-[34px] font-bold leading-tight text-[#1a2e5c]">
            Bonjour{prenom ? ` ${prenom}` : ""}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {planning && (
            <Link href="/admin/planning" className="inline-flex h-11 items-center rounded-[10px] bg-[#ffca08] px-[18px] text-[15px] font-bold text-[#1a2e5c] no-underline hover:text-[#1a2e5c]">
              + Nouvel événement
            </Link>
          )}
          {gestionnaire && (
            <Link href="/sessions/nouvelle" className="inline-flex h-11 items-center rounded-[10px] border border-[#d6dde9] bg-white px-[18px] text-[15px] font-semibold text-[#243e79] no-underline">
              + Nouvelle session
            </Link>
          )}
        </div>
      </header>

      {outils.length === 0 ? (
        <section className={`${carte} p-6`}>
          <h2 className="mb-2 font-titre text-xl text-[#1a2e5c]">Bienvenue</h2>
          <p className="text-sm text-[#5b6576]">
            Ton compte n'a encore accès à aucun outil. Demande à un administrateur de t'attribuer un rôle.
          </p>
        </section>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {outils.map((o) => (
            <Link key={o.href} href={o.href} className={`${carte} flex flex-col gap-2.5 p-5 text-[#1e293b] no-underline transition-shadow hover:text-[#1e293b] hover:shadow-md`}>
              <span className={`flex h-10 w-10 items-center justify-center rounded-[10px] ${o.fond}`}>
                <Icone trace={o.icone} couleur={o.trait} />
              </span>
              <strong className="font-titre text-[19px] text-[#1a2e5c]">{o.titre}</strong>
              <span className="text-sm text-[#5b6576]">{o.texte}</span>
            </Link>
          ))}
        </section>
      )}

      <section className="flex flex-wrap items-start gap-5">
        {planning && (
          <div className={`${carte} min-w-0 flex-[3_1_520px] px-6 py-5`}>
            <div className="mb-3.5 flex items-center justify-between">
              <h2 className="font-titre text-[21px] text-[#1a2e5c]">Prochains événements</h2>
              <Link href="/admin/planning" className="text-sm font-semibold">Tout le planning</Link>
            </div>
            {evenements.length === 0 && (
              <p className="border-t border-[#eef1f6] py-4 text-sm text-[#5b6576]">Aucun événement à venir.</p>
            )}
            {evenements.map((ev) => {
              const [, m, j] = ev.date_debut.split("-");
              const statut = STATUTS[ev.statut] ?? STATUTS.EN_ATTENTE;
              return (
                <div key={ev.id} className="flex items-center gap-4 border-t border-[#eef1f6] py-3">
                  <div className="w-14 shrink-0 rounded-[10px] bg-[#f1f4fa] py-1.5 text-center">
                    <div className="font-titre text-[22px] font-bold leading-none text-[#1a2e5c]">{Number(j)}</div>
                    <div className="text-xs uppercase text-[#5b6576]">{MOIS_COURTS[Number(m) - 1]}</div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[15px] font-semibold">{ev.titre}</div>
                    <div className="truncate text-[13px] text-[#5b6576]">{(ev.lieu ?? "").replace(/\n/g, " · ")}</div>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statut.classe}`}>{statut.libelle}</span>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex min-w-0 flex-[2_1_320px] flex-col gap-5">
          {aFaire.length > 0 && (
            <div className="rounded-[14px] bg-[#1a2e5c] px-6 py-5 text-white">
              <h2 className="mb-1.5 font-titre text-[21px] text-white">À faire</h2>
              <p className="mb-3.5 text-sm text-[#c9d3e8]">Ce qui attend une action</p>
              <div className="flex flex-col gap-2.5 text-sm">
                {aFaire.map((a) => (
                  <Link key={a.texte} href={a.href} className="flex items-baseline gap-2.5 text-white no-underline hover:text-[#ffca08]">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#ffca08]" />
                    {a.texte}
                  </Link>
                ))}
              </div>
            </div>
          )}
          <div className={`${carte} px-6 py-5`}>
            <h2 className="mb-3 font-titre text-[21px] text-[#1a2e5c]">Raccourcis</h2>
            <div className="flex flex-wrap gap-2">
              {raccourcis.map((r) => (
                <Link key={r.href + r.texte} href={r.href} className="rounded-lg bg-[#f1f4fa] px-3 py-2 text-sm font-semibold no-underline">
                  {r.texte}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
