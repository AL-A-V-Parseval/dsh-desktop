# Contributing

Thank you for wanting to contribute to **DSH Desktop for Linux**. This repository is a community fork of [anywhere-labs/deepseek-harness-desktop](https://github.com/anywhere-labs/deepseek-harness-desktop) focused on making DSH Desktop run reliably on Linux. Whether you are a regular user, a plugin author, or a developer, there is a way to contribute that fits you.

> Pull requests unrelated to essential desktop functionality, and plugin-listing PRs, may not be accepted. This fork mainly accepts **Linux adaptation and fixes**.

## Regular users: use, report, and spread the word

- Report problems in a [fork issue](https://github.com/AL-A-V-Parseval/dsh-desktop/issues): include your distribution, app version, installation format and reproduction steps.
- Feature ideas and improvement suggestions are welcome as issues too.
- Write tutorials or experience posts, or help improve and translate the documentation.

> This fork has no separate community space; please discuss in this repository's issues. For upstream Windows / macOS issues, use the [upstream repository](https://github.com/anywhere-labs/deepseek-harness-desktop/issues).

## Plugin authors: extend the ecosystem

DSH is built around plugins. If you write plugins, start with:

- [Plugin development](docs/plugin-development.en.md): how to write ordinary DSH plugins and Desktop plugins.
- [DSH plugin ecosystem manifesto](docs/plugin-ecosystem.en.md): our vision of an open, composable, sustainable ecosystem, and the three principles — composition first, declare clearly, compatibility first.
- [DSH Community Fabric Draft](dsh-community-fabric/README.md): join the public discussion of manifests, capabilities, Host Descriptors, and event contracts.
- [Community Market design](dsh-community-market/docs/market-shell.md): how the future market will discover plugins and why listing is not a security review.

Plugins that follow the manifesto coexist better with other plugins and will be easier to discover and trust in the marketplace when it ships.

## Developers: contribute code

### Development environment

```sh
git submodule update --init --recursive
corepack yarn install --immutable
corepack yarn check   # full headless gate: build, typecheck, tests, and smokes
corepack yarn dev     # launch the application when a graphical session is available (or corepack yarn fast:dev for faster local iteration)
```

Build the unpacked Linux application:

```sh
corepack yarn aa:prepare-release  # Prepare official AA main; commit generated dependencies and provenance
corepack yarn package:dir         # output: dsh-desktop-next/dist/linux-unpacked/
```

`corepack yarn dist:linux` uses the shared packaging scripts and electron-builder to generate AppImage and deb artifacts; packaging verification is not publication. Releases additionally require a signed tag, an internal deb signature, a portable archive and checksums, and verified GitHub immutable publication. Published assets cannot be overwritten. Current release and validation coverage is Linux x64.

On Windows, `yarn check`, `yarn build`, and packaging require Visual Studio C++ Build Tools (MSVC + Windows SDK) to compile the native Office preview shared-texture addons for Beta/Next, and Windows packaging also requires the .NET 10 SDK. Local `yarn dev` and `yarn fast:dev` runs warn and continue with fallbacks when those toolchains are not installed.

### Repository boundaries (please read before starting)

- `deepseek-harness/` is the pinned upstream submodule. **Desktop development never edits files inside it**; upstream updates land through separate pin commits.
- Linux Stable lives in `dsh-desktop-next/`; develop shared changes in `dsh-plugin-desktop-beta/` and synchronize through the mirror checks. `dsh-plugin-desktop/` remains for upstream merges and regression checks, not new Linux releases. `dsh-community-market/` is a loadable market integration; `dsh-community-fabric/` remains a documentation scaffold. Owned packages share the outer Yarn workspace; `linux-release-policy.json` defines release boundaries.
- Upstream third-party runtimes are patched through `patches/` and `.yarn/patches/`; when changing those patches, also update the root `package.json` `resolutions` and `yarn.lock`.
- Builds, typechecks, unit tests, and smoke checks must stay headless-safe.

### Per-channel runtimes and Linux Stable

The `stable` / `next` / `beta` names in `upstream.json` describe upstream source families, not this fork's release stability. Linux Stable uses the `next` workspace; the old `stable` workspace remains for regression checks. Next and Beta now both use DSH `0.2.2-rc.1` and pi-ai `1.4.0`, so their shared implementation must mirror fully. The legacy runtime retains its own SDK and patches; do not apply cross-version global overrides.

Mirror shared changes; if runtime versions diverge again, keep channel API differences behind the declared `upstream-family` boundaries. Check all three vendored channels and retain each runtime's OAuth settings mount and model-catalog patch. See the [current merge record](docs/upstream-sync-2026-11-09.md) and [catalog maintenance](docs/model-catalog-refresh.md).

### Commits and pull requests

- Use conventional commit messages (for example `fix(linux): ...`, `docs: ...`).
- Run `yarn check` and keep it green before committing; when touching packaging, also run `package:dir` once to confirm the smoke passes.
- After changing production dependencies, run `yarn workspace dsh-plugin-desktop verify:notices` to refresh the third-party notices and commit the updated `dsh-plugin-desktop/THIRD_PARTY_NOTICES.md`.
- Documentation changes should stay bilingual; after editing the README, update the `README.i18n.yaml` hash record (validated by `node scripts/verify-bilingual-docs.mjs`).
- Describe the change, its motivation, and how it was verified in the PR; merge after CI passes.

## Code of conduct

Be kind and respectful, and stick to the topic. We want a community that welcomes newcomers. The [Contributor Covenant](CODE_OF_CONDUCT.en.md) applies to all project spaces.
