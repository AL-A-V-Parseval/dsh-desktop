# Desktop model catalog

`pi-model-catalog.json` records the public npm catalog snapshot bundled with Desktop.
The catalog refresh changes only `dist/providers/data/*.json` (including its manifest)
inside `patches/pi-ai@<version>.patch`. The current Linux Stable (Next) and Beta
source uses DSH `0.2.3-alpha.4` and the published pi-ai `1.8.0` catalog, with
the upstream Desktop Gemini tool-call signature patch. The published catalog
already includes GPT‑6.2 Astra and Sol, so neither entry needs a backport for
this runtime. `pi-model-catalog-1.3.0.json` records the catalog override used by
earlier Linux releases, including `v2.0.24-next-linux.3`, built with pi-ai
`1.3.0`. The older `v2.0.23-next-linux.1` carries
pi-ai `1.4.0`, whose patch and
`pi-model-catalog-1.4.0.json` receipt describe that immutable release, not the
current source selection. The retained legacy workspace still uses pi-ai
`1.1.0`, its active `patches/pi-ai@1.1.0.patch` and `pi-model-catalog.json` receipt.
These are not historical-only files and must remain until that dependency retires.
Protocol/OAuth code stays on each runtime's pinned SDK, including its streaming
JSON compatibility fix. Preserve the retained legacy family's separate dependency
graph rather than introducing one global SDK override.

## Retired patches

The November 10, 2026 cleanup removes 15 patches left behind by runtime upgrades:
settings-models `0.2.0-rc.2`, `0.2.1-alpha.1/.2/.3`, `0.2.1-rc.2/.4/.5`,
`0.2.2-alpha.2/.3`; fs-local `0.1.7-rc.2`, `0.2.0-rc.2`,
`0.2.1-alpha.1/.2/.3`; and pi-ai `1.0.4`.
None had a root resolution, lockfile entry or other tracked reference outside the
patch directory. This is removal of unused version-specific copies, not removal
of active fixes: current settings-models OAuth integration, fs-local compatibility,
pi-ai `1.1.0`/`1.4.0`, Linux and Office adaptations remain in place.

## Refresh procedure

To reproduce the committed refresh, download the base runtime tarball and the
versioned catalog metadata/tarball from npm, then run:

```sh
python3 scripts/refresh-pi-model-catalog.py base.tgz catalog.tgz catalog-metadata.json
corepack yarn install
corepack yarn check
```

The generator verifies npm integrity, provider-file identity, catalog schema,
generated-loader identity, manifest hashes and existing protocol support. A gate
failure requires review rather than silently accepting a newer runtime schema.
Commit the patch, provenance and lockfile together. It does not modify user
provider settings, custom models, credentials, defaults or saved conversations.
Account-specific remote discovery remains separate and may depend on entitlement.

Published npm data may predate a model release. The `1.3.0` refresh backports are
recorded in `pi-model-catalog-additions-1.3.0.json`; the earlier SDKs use
`pi-model-catalog-additions.json`. In the published `1.8.0` catalog GPT‑6.2 Astra
and Sol list 272,000 context tokens on `openai`, and 272,000 and 500,000
respectively on `openai-codex`. Both list 128,000 output tokens.
The refresh generator applies the additions reproducibly, rebuilds the
manifest hashes, records both snapshot dates, and fails if a published catalog
already contains the addition (so the temporary backport can be reviewed/retired).
An npm version bump alone is not evidence that its embedded model list is current.

Office uses a single Host-owned composition. `DSH_PRIMARY_RUNTIME` redirects that
composition to a directory containing `runtime.json` and the expected interpreter
tree; its sibling `office-skills` directory supplies assets. An empty string
disables Office. The old `DSH_BUNDLED_PRIMARY_RUNTIME` publisher and duplicate
Loader insertions have been retired; the shell selects the architecture-specific
bundled payload by default.
