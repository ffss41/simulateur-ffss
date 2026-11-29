import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Page de connexion : la première page du logiciel. Après connexion, on arrive sur le portail.
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string }>;
}) {
  const { erreur } = await searchParams;

  async function seConnecter(formData: FormData) {
    "use server";
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: String(formData.get("email")).trim(),
      password: String(formData.get("password")),
    });
    if (error) redirect("/login?erreur=1");
    redirect("/");
  }

  const champ =
    "mt-1.5 h-12 w-full rounded-[10px] border border-[#ccd4e1] bg-white px-3.5 text-base font-normal";

  return (
    <div className="flex min-h-screen flex-wrap bg-[#f4f6fa]">
      {/* ----- Panneau de gauche : identité ----- */}
      <section className="flex flex-[1_1_480px] flex-col justify-between gap-10 bg-[#1a2e5c] px-8 py-12 text-white lg:px-16 lg:py-14">
        <div className="flex items-center gap-3.5">
          <span className="flex h-[52px] w-[52px] items-center justify-center rounded-xl bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="" width={38} height={38} />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-titre text-[22px] font-bold">FFSS 41</span>
            <span className="text-sm text-[#9fb0d0]">Fédération Française de Sauvetage et de Secourisme</span>
          </span>
        </div>

        <div>
          <h1 className="mb-4 font-titre text-[44px] font-bold leading-[1.1] text-white">
            Le logiciel de
            <br />
            l'association
          </h1>
          <p className="max-w-[440px] text-[17px] leading-relaxed text-[#c9d3e8]">
            Planning des postes de secours, formations, géolocalisation des ambulances et simulateur de
            commandement, au même endroit.
          </p>
          <div className="mt-7 flex gap-2" aria-hidden="true">
            <span className="h-1.5 w-10 rounded-full bg-[#ffca08]" />
            <span className="h-1.5 w-10 rounded-full bg-white" />
            <span className="h-1.5 w-10 rounded-full bg-[#ed1b24]" />
          </div>
        </div>

        <p className="text-[13px] text-[#8597bd]">Loir-et-Cher · Outil interne réservé aux membres</p>
      </section>

      {/* ----- Panneau de droite : formulaire ----- */}
      <main className="m-0 flex flex-[1_1_480px] items-center justify-center rounded-none bg-transparent px-6 py-12 shadow-none">
        <div className="flex w-full max-w-[400px] flex-col gap-[18px]">
          <div>
            <h2 className="mb-1.5 font-titre text-[30px] font-bold text-[#1a2e5c]">Connexion</h2>
            <p className="text-[15px] text-[#5b6576]">Un seul compte pour tous les outils.</p>
          </div>

          {erreur && (
            <p className="rounded-[10px] bg-[#fde4e4] p-3 text-sm text-[#a3161c]">
              E-mail ou mot de passe incorrect.
            </p>
          )}

          <form action={seConnecter} className="flex flex-col gap-[18px]">
            <label className="block text-sm font-semibold">
              Adresse e-mail
              <input name="email" type="email" required autoComplete="email" className={champ} />
            </label>
            <label className="block text-sm font-semibold">
              Mot de passe
              <input name="password" type="password" required autoComplete="current-password" className={champ} />
            </label>
            <button type="submit" className="h-[50px] w-full rounded-[10px] bg-[#243e79] text-base font-bold text-white">
              Se connecter
            </button>
          </form>

          <div className="mt-2 rounded-[10px] border border-[#e3e8f1] bg-white px-4 py-3.5 text-sm text-[#5b6576]">
            Tu es secouriste et tu veux consulter le planning ?{" "}
            <a href="/app" className="font-bold">Ouvrir l'appli des secouristes</a>
          </div>
        </div>
      </main>
    </div>
  );
}
