# Maintainer guide

For local development and pull requests, see the [contributor guide](../CONTRIBUTING.md).

## Releases

Each public package has its own version, changelog, and tag, such as `comfit-core-v0.1.0`, `node-v0.1.0`, or `comfit-hl-v0.1.0`. Release Please groups affected public packages in one PR to keep dependency updates and lockfiles consistent.

The release script determines affected packages from Cargo and npm dependencies, generated assets, and shared inputs. A Python-only fix releases `comfit-hl`. A core engine change can also release its bindings and consumers. [Release script](scripts/release-please.mjs)

Review the release PR and wait for CI before merging. Merging creates component tags and GitHub releases, which trigger registry publishing.

When adding a public package:

- Register its path in `release-please-config.json` and add an unpublished entry to `.release-please-manifest.json`.
- Use `extra-files` for companion manifests and shared dependency ranges.
- Add generated inputs that package managers cannot describe to the release script.

Before packaging the Rust grammar crate locally, run `cargo grammars build --release` to compress prebuilt inputs at zstd level 12 and build optimized grammars.

### Automation setup

Add a fine-grained personal access token as the `RELEASE_PLEASE_TOKEN` repository secret. Grant it read and write access to Contents, Issues, and Pull requests so Release Please can update its pull request and trigger downstream workflows.

Before publishing, confirm ownership of the Rust crate names, the `@comfit` npm scope, and `comfit-hl` on PyPI. Create the GitHub environments below with required reviewers and deployment rules that allow component release tags.

| Workflow             | Environment      | Artifacts                                                              |
| -------------------- | ---------------- | ---------------------------------------------------------------------- |
| `publish-rust.yml`   | `crates-io`      | The matching Rust crate, verified with `cargo publish --dry-run`       |
| `publish-cli.yml`    | `github-release` | Eight CLI archives and a `SHA256SUMS` file attached to the CLI release |
| `publish-npm.yml`    | `npm`            | The matching npm package, plus eight native platform packages for Node |
| `publish-python.yml` | `pypi`           | One `comfit-hl` sdist and seven ABI3 wheels                            |
| `deploy-pages.yml`   | `pages`          | Documentation site deployed to Cloudflare Pages project `comfit`       |

Configure trusted publishers with this repository, the exact workflow filename, and its environment:

- **crates.io:** Configure `publish-rust.yml` with environment `crates-io`. If the first publication requires a token, add `CARGO_REGISTRY_TOKEN` as an environment secret and remove it after configuring trusted publishing.
- **npm:** Configure `publish-npm.yml` with environment `npm` for every public npm package, including the eight Node platform packages. Packages must exist before trusted publishing can be configured. Use an environment secret named `NPM_TOKEN` with a short-lived granular token for first publications, then remove it. Later publications use OIDC and provenance.
- **PyPI:** Add a pending trusted publisher for `comfit-hl`, workflow `publish-python.yml`, and environment `pypi`. No PyPI token is needed.

### Publishing

Merging the release PR triggers publishing automatically. Each workflow validates the component tag and publishes only after its builds and checks pass. Approve the deployment if its environment requires review.

- **CLI:** Uploads eight platform archives, bundled licenses and notices, and `SHA256SUMS` to the GitHub release.
- **npm:** Publishes the selected package. Node releases also publish eight native platform packages with the same version.
- **Python:** Publishes one sdist and seven ABI3 wheels, built from that sdist and tested on Python 3.15. Wheels support CPython 3.11 or later.

To retry, open the matching workflow in GitHub Actions, choose **Run workflow**, and enter the component `tag`, such as `node-v0.1.0`. Fix failed dependencies first. Rust waits up to 20 minutes for them to appear in the registry. npm waits until they appear or the publishing job times out.

Publishers skip existing versions or files. npm and Python skip builds only when the entire release is already published, so partial uploads remain retryable.

### Documentation deployment

Create the Cloudflare Pages project `comfit` and add `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` as secrets in the GitHub `pages` environment. The API token needs permission to deploy to that Pages project. Allow component release tags and `main` in the environment's deployment rules.

`deploy-pages.yml` builds the docs from each published stable release tag, attaches `comfit-docs.tgz` to that release, and deploys the archive to the Cloudflare Pages project's `main` branch.

To deploy manually, open **Actions → Deploy Pages → Run workflow** on `main`. Leave `tag` blank to build and deploy `main`, or enter a published stable component tag with a `comfit-docs.tgz` asset to redeploy its archived build.

The site build uses published npm packages and the committed API references. Run `just docs-api` and include any generated changes before releasing when the API changes.
