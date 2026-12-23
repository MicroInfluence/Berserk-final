import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Berserk Generation",
    short_name: "Berserk Gen",
    description: "Nigerian esports and gaming lifestyle organization.",
    start_url: "/",
    display: "standalone",
    background_color: "#060608",
    theme_color: "#ffc300",
    icons: [
      {
        src: "/images/logo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
