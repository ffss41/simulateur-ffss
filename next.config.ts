import type { NextConfig } from "next";

// Le simulateur a déménagé dans le logiciel de la FFSS 41 :
// toutes les anciennes adresses renvoient vers la même page du nouveau site.
const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/:chemin*",
        destination: "https://ffss41.vercel.app/simulateur/:chemin*",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
