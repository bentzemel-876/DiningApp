import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Hallpass",
    short_name: "Hallpass",
    description: "Track calories and protein at Michigan dining halls.",
    start_url: "/",
    display: "standalone",
    background_color: "#F3F5F8",
    theme_color: "#00274C",
    icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }],
  };
}
