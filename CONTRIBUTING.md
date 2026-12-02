# Contributing

## Report a bug or propose a change

Search open and closed issues for an existing report. For a new bug, include the affected package and version, your platform and runtime, the smallest example that reproduces it, and what you expected to happen. For highlighting bugs, include the language and exact source snippet. [Comfit issues](https://github.com/pinanek/comfit/issues)

For a new feature or a change to a public API, open an issue to discuss the scope before implementing it. Small fixes such as typos and broken links can go straight to a pull request.

## Open a pull request

1. Create a branch from `main`. If you use a fork, target `pinanek/comfit:main` when opening the pull request.
2. Keep the change focused and use Conventional Commits, such as `fix: handle empty input` or `feat: add a language`. Release Please uses commit messages to decide which packages to release.
3. Run the checks for the packages you changed. In the pull request, link any relevant issue and describe the change, the behavior reviewers should verify, and the checks you ran.

## Setup

Run commands from the repository root. Use `just` to list available recipes.

For the full workspace, install Rust with Cargo, C/C++ build tools, Git, `patch`, `just`, Node.js, pnpm, Python, and uv. Formatting and linting also require dprint and Tombi. CI uses Node.js 26 and Python 3.15. Use the pnpm version pinned in the root manifest. [CI workflow](.github/workflows/ci.yml) · [Root manifest](package.json)

Use the full setup below for changes that span packages. Follow the build instructions for an individual package or the documentation setup if your change is narrower. [Build from source](https://comfit.pinanek.me/docs/development/build-from-source) · [Documentation setup](#documentation)

```sh
just init
cargo grammars update
just build
uv sync --package comfit-hl --locked
```

`just init` installs build tools, workspace dependencies, and Git hooks. Use `just install` to refresh dependencies. The final `uv sync` command builds and installs the Python extension locally for interactive use. `just test-python` builds the extension as part of its test run.

The npm packages and docs share `pnpm-workspace.yaml` and the root `pnpm-lock.yaml`. Use `--save-catalog` with `pnpm add` for shared dependency versions. Keep workspace links and peer compatibility ranges explicit in package manifests.

### Builds

Use `just build-native` for native npm packages or `just build-wasm` for browser packages. The Python install above uses the development profile.

Rerun `cargo grammars update` after changing queries or the language registry. It prepares uncompressed inputs that consumer builds compile as needed. Use `cargo grammars build` for a grammar-only build.

## Checks

Rebuild affected npm packages before running checks. To run the full suite, install Chromium after building the packages.

```sh
pnpm exec playwright install chromium
just check
```

On Linux, use `pnpm exec playwright install --with-deps chromium`.

| Command              | Purpose                                                           |
| -------------------- | ----------------------------------------------------------------- |
| `just fmt`           | Format source files                                               |
| `just fmt-check`     | Check formatting without modifying files                          |
| `just lint`          | Lint source and check package notices                             |
| `just lint-fast`     | Lint TOML, JavaScript, and TypeScript without compiling           |
| `just typecheck`     | Check npm package and documentation types                         |
| `just test`          | Run Rust, Node, Python, and browser WASM tests                    |
| `just test-packages` | Test packed npm packages and a Python wheel in clean environments |

Use `just` to list focused checks such as `test-rust`, `test-node`, `test-python`, `test-wasm`, and `test-grammar-features`. The Rust, Node.js, Python, and WASM tests share fixtures for highlighting behavior. [Test guide](tests/README.md)

GitHub runs CI and security checks on pull requests and pushes to `main`. Use a manual workflow run to check a branch before opening a pull request.

`just check` runs independent checks concurrently and serializes Cargo checks with Python extension builds to reuse build outputs. Clippy uses `COMFIT_CHECK_ONLY=1` to generate grammar bindings without compiling native parsers. Builds and tests compile the parsers. Use `just --jobs 1 check` to run sequentially.

### Package validation

Run `cargo notices build` before packaging to refresh licenses and third-party notices. Use `cargo notices check` to verify them.

To build a Python release wheel:

```sh
uv build --package comfit-hl --wheel --out-dir dist -C 'maturin.build-args=--profile release'
```

Pass the wheel's path to `just test-packages-python` or `just test-packages` to test it without rebuilding.

## Documentation

For guide or site changes, install the locked npm dependencies and start the docs server. The site uses published Comfit packages. Install Rust with Cargo, Node.js, pnpm, and `just` for this workflow.

```sh
pnpm install --frozen-lockfile
just docs-dev
```

Edit guides in `docs/content`. For API documentation changes, update the package sources or Python stubs, then regenerate the reference pages.

```sh
just docs-api         # Generate and format API references
cargo docs manifest   # Refresh metadata from existing references
just docs-build       # Build the site and search index
just docs-start       # Serve the built site
```

Check search on the built site, which includes the generated index. [Documentation source layout and conventions](./docs/README.md)

## Git hooks

`just init` installs pre-commit and pre-push hooks. Pre-commit checks formatting and fast lint on staged files. Pre-push runs affected typechecks and package notice checks. Run `just check` for full workspace validation.

```sh
just hooks       # Reinstall hooks
prek uninstall   # Remove hooks
```

## Releases

See the [maintainer guide](.github/MAINTAINERS.md) for package releases, publishing credentials, and documentation deployment.
