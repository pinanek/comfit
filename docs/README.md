# Documentation site

The site uses [Docskit](https://github.com/pinanek/docskit). Its CLI owns routing, the documentation layout, Markdown processing, search, fonts, themes, and social images. The configuration follows Docskit’s own documentation site and custom-page examples.

## Source layout

```text
docskit.config.ts          Site identity, branding, navigation, and custom routes
navigation.ts              Guide groups and generated API navigation
content/                   Guides and generated API references
public/                    Static assets, including Comfit logos
src/
  components/              Standalone playground and logos pages, shared controls
  features/home/           Homepage and interactive examples
  features/playground/     Editor, WASM worker, language samples, and themes
  lib/                     Helpers for custom interactions
  mdx/                     Code panels used by the homepage and playground
  styles/                  Media queries for custom pages
.docskit/                  Generated application; ignored by Git
```

Docskit supplies the shared navbar, footer, documentation sidebar, table of contents, and search. Keep project-specific React pages in `src/` and register them through `homepage` or `pages` in `docskit.config.ts`. Internal links use `@pinanek/docskit/link`; page metadata uses `@pinanek/docskit/metadata`.

The playground runs highlighting in a worker. It retains documents by language and skips superseded requests once grammar loading completes.

## Development

Run commands from the repository root. The site shares the root pnpm workspace, catalog, and lockfile.

```sh
pnpm install --frozen-lockfile
just docs-dev
pnpm --dir docs run check
pnpm exec oxlint -c docs/oxlint.config.ts docs
just docs-build
just docs-start
```

The site uses published Comfit packages from npm. Development and builds refresh third-party notices first. `docskit build` generates static pages, Pagefind search, social images, sitemap, and Markdown exports in `docs/dist/`. Deploy that directory. Search requires a production build; inspect it with `just docs-start`.

Set `DOCS_SITE_URL` and `DOCS_BASE_PATH` at build time to override the public origin or deployment path.

`patches/@pinanek__docskit@0.2.0.patch` marks Docskit's page-navigation component as a client component so Waku includes its stylesheet in static builds. Recheck this patch when upgrading Docskit.

## Content and generated files

Write guides in `content/` with YAML frontmatter containing `title` and `description`. Docskit resolves relative Markdown links and renders `content/api-references/` under `/api-references/`, alongside guides under `/docs/`.

- Run `just docs-api` to generate and format JavaScript and Python API references.
- Run `cargo docs manifest` to refresh API navigation and frontmatter from existing references without rebuilding packages.
- Edit API descriptions in package sources and Python stubs, not generated references.
- `content/api-references/rust.md` is authored content linking to docs.rs and is preserved during generation.
- Do not edit `.docskit/` or `dist/`; the CLI regenerates them.

Keep existing content paths and public URLs stable. Use `just fmt` and `just lint` for workspace formatting and checks.
