import { defineDocs } from "@pinanek/docskit";
import { apiSections, sections } from "./navigation.ts";
import { site } from "./src/site.ts";

export default defineDocs({
  name: site.name,
  title: site.title,
  description: site.description,
  url: process.env.DOCS_SITE_URL ?? site.url,
  basePath: process.env.DOCS_BASE_PATH ?? "/",
  repository: "https://github.com/pinanek/comfit",
  copyright: "© 2026 Comfit contributors",
  logo: {
    light: "/logos/comfit-logo-light.svg",
    dark: "/logos/comfit-logo-dark.svg",
  },
  favicon: {
    light: "/logos/comfit-icon-light.svg",
    dark: "/logos/comfit-icon-dark.svg",
  },
  imageAlt: site.imageAlt,
  og: {
    title: "Code has structure.",
    highlight: "Make it visible.",
    description: site.description,
    footer: "Rust · JavaScript · Python",
  },
  editLink: {
    pattern: "https://github.com/pinanek/comfit/edit/main/docs/content/:path",
  },
  homepage: "./src/features/home/home.tsx",
  styles: ["./src/styles/code-tabs.css"],
  pages: {
    "/playground/": "./src/components/playground.tsx",
    "/logos/": "./src/components/logos.tsx",
  },
  navigation: sections,
  apiNavigation: apiSections,
  links: [
    { label: "Documentation", href: "/docs/" },
    { label: "API references", href: "/api-references/" },
    { label: "Playground", href: "/playground/" },
  ],
  footerLinks: [
    { label: "Logos", href: "/logos/", icon: "Images" },
    { label: "MIT License", href: "https://github.com/pinanek/comfit/blob/main/LICENSE", icon: "Scale" },
    { label: "GitHub", href: "https://github.com/pinanek/comfit", icon: "github" },
  ],
});
