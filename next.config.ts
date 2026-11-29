import type { NextConfig } from "next";

// Le simulateur a déménagé dans le logiciel des formations :
// toutes les anciennes adresses renvoient vers la même page du nouveau site.
const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/:chemin*",
        destination: "https://gestion-formations-one.vercel.app/simulateur/:chemin*",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
