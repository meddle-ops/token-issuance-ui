# Changelog

All notable changes to `@meddleware/token-issuance-ui` are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Fixed

- The image takes the three documented settings it ignored: `VITE_PUBLISH_GAS_BUDGET`, `VITE_ICON_MAX_BYTES` and `VITE_ICON_ALLOWED_TYPES` are Dockerfile build arguments. Without them an image build kept the defaults and said nothing.

### Removed

- The build argument `VITE_NETWORK`: nothing in this app read it. The visitor chooses the network in the page.

### Added

- `tests/env-example.test.ts`: every `VITE_*` setting the code reads is in `.env.example` and can be given to an image build, and the Dockerfile offers none that nothing reads.

## [0.0.63] - 2026-12-25

- Dependencies: @meddleware/walrus-storage-client ^0.0.43 and @meddleware/walrus-storage-kit ^0.1.50 (the current releases; no API change).
- CI: the green-CI read is pinned to the web-foundation commit that refuses a tag on a commit that is not on main, even when the CI fallback would pass (workspace FU-0361).
- Dependencies: an override gives postcss-html (stylelint's HTML/Vue syntax, development only) htmlparser2 ^12, so domutils is 4.1.2 and the high advisories of 2026-12-24 no longer fail the audit.
- Dependencies: axios 1.23.0 (through start-server-and-test, development only) for the high advisories GHSA-6746-99mh-37fc and GHSA-26pv-57r2-4g6r.

## [0.0.62] - 2026-12-20

### Fixed

- The release workflow now builds the image: the merge-and-sign job was skipped when the green-CI read made the fallback CI job skip, so the previous release published to npm without an image. Every job below the fallback has an explicit condition.

## [0.0.61] - 2026-12-20

### Changed

- Platform packages moved to their latest releases (`@meddleware/design-tokens` 0.1.19, `@meddleware/token-issuance-client` 0.0.23, `@meddleware/ui` 0.1.52, `@meddleware/walrus-storage-client` 0.0.42, `@meddleware/walrus-storage-kit` 0.1.49, `@meddleware/web-utils` 0.0.10, `@meddleware/access-gate-client` 0.0.20, `@meddleware/frontend-config` 0.0.24, `@meddleware/wallet-adapter` 0.0.29).
- The browser-test workflow is read from `meddleware-hq/web-foundation` (the foundation packages moved into that one repository).

## [0.0.60] - 2026-12-19

### Changed

- Published from the GitHub organisation `meddleware-hq`: the repository moved, so the release signature, provenance and registry namespace follow. No code change.

## [0.0.59] - 2026-12-18

### Changed

- A failed icon upload through the gated relay reads as a plain sentence and a next step (`uploadFailureMessage` from walrus-storage-client 0.0.39; the kit's widget 0.1.47 does the same); any other error keeps its own message. `tests/relayRefusalWording.test.ts` holds the wiring (FU-0280).

## [0.0.58] - 2026-12-17

### Changed
- The runtime image moves to static-server 0.1.16 (Go 1.26.12): the 0.1.14 base carried five fixable HIGH stdlib advisories (CVE-2026-97044, -97047, -97048, -97049, -97053) that failed the release scan of the previous version. The previous tag of this app was published to the registries without its signature and is not deployed.

## [0.0.57] - 2026-12-17

### Added
- The result of a deploy can be taken with you (FU-0186): "Download deployment result (JSON)" saves the package, coin type, capabilities, publish transaction and fee as a documented, versioned file (`meddleware.token-deployment/1`, published at meddleware.dev/schemas). Public chain data only; built when pressed, nothing stored or sent. An e2e downloads and reads it.

## [0.0.56] - 2026-12-10

- Moves to the republished testnet packages and relay gate (`@meddleware/access-gate-client` 0.0.17, `@meddleware/walrus-storage-kit` 0.1.46, FU-0244; `VITE_ACCESS_GATE_ID_TESTNET` names the new gate), `@meddleware/frontend-config` 0.0.21 with the documentation lint on, and Playwright 1.66 (FU-0152); the CI font step no longer needs python3.

## [0.0.55] - 2026-12-10

## [0.0.54] - 2026-12-06

### Fixed

- **The publish gas budget default is 1.5 SUI (was 0.5 SUI).** On current networks a token package publish costs about 1.05 SUI of gas (dry run on testnet and mainnet, 2026-12-06: 1.031 SUI computation + 0.019 SUI storage; it was 0.02 SUI), so a 0.5 SUI budget failed with `InsufficientGas`. The review panel states the amount set aside; `VITE_PUBLISH_GAS_BUDGET` still overrides it. A deploy needs about 3.1 SUI in total with the 2 SUI platform fee.
- `@meddleware/token-issuance-client` 0.0.19 (template 1.0.16 built with Sui 1.85.2).

## [0.0.53] - 2026-12-06

### Changed
- `@meddleware/token-issuance-client` ^0.0.18: the bundled coin template is token-issuance-template-sui 1.0.15 (commented source; the
  bytecode is unchanged). `minimatch` 11.0.10 in the lock file (advisory; development tools only).

## [0.0.52] - 2026-12-05

### Added
- The footer carries the trading disclosure a company's website must show ("Meddleware is a trading name of Meddleware Ltd, registered in
  England and Wales, company no. 17599393. Registered office: …" and a contact address), from `AppToolShell` in `@meddleware/ui` 0.1.49.

### Changed
- `@meddleware/ui` ^0.1.49 and `@meddleware/design-tokens` ^0.1.16.

## [0.0.51] - 2026-11-27

- Documentation pass (workspace documentation standard): every file has a header and line-level comments, every declaration a doc comment; `CONTRIBUTING.md` is new. The files synced from `@meddleware/frontend-config` now carry that package's commented templates (`npx mw-sync --write`). The npm-publish workflow's "not configured" warning had a garbled word and now reads "npm publishing is not configured". The built bundle is unchanged apart from one header comment in `index.html`.

## [0.0.50] - 2026-11-20

- Wording (copy standard, 2026-11-20): the network fee, not gas, in the page description, the terms and the icon upload cost.
- CI: `HOME=/root` is set on the browser-test command only, not the whole job, so the runner no longer warns that it cannot read
  `/root/.docker/config.json`.
- `overrides.chrome-launcher: ^1.2.3`: Lighthouse CI (`@lhci/cli` 0.16.1, the newest) still asks for chrome-launcher 0.13, which pulls
  the deprecated `rimraf` 3, `glob` 7 and `inflight`; 1.2.3 drops them and Lighthouse CI runs unchanged (checked locally). Remove the
  override when `@lhci/cli` moves to chrome-launcher 1.

## [0.0.49] - 2026-11-19

- **Security:** the image is built on static-server 0.1.13 (Go 1.26.11), which fixes CVE-2026-97054 (HIGH, `net/http`) found in
  the 0.1.12 server by the release scan.
- Shared packages for the storage rule (D134): nothing is stored before the visitor acts (`@meddleware/ui` remembers the colour
  mode only when asked, `wallet-adapter` keeps a chosen network for the tab only, expired upload records are swept);
  `e2e/storage.spec.ts` checks it on every build. Tests follow walrus-storage-kit's plainer pass-unavailable message.

## [0.0.48] - 2026-11-18

### Fixed

- The help text beside the form fields is drawn in the top layer, wraps inside its own background and moves to the side where it fits on screen (`@meddleware/ui` 0.1.44).
- Takes `@meddleware/ui` ^0.1.44 and `@meddleware/frontend-config` ^0.0.15.

## [0.0.47] - 2026-11-12

### Changed

- The company mark and the favicon set come from the shared brand plugin (`@meddleware/frontend-config` 0.0.8, `name: 'Token Issuance'`; `@meddleware/ui` 0.1.42 shows the mark beside the title in the shell header). The blue "S" stand-in icons (`public/favicon.svg`, `public/favicon.ico`) and the icon links in `index.html` are removed; the build now emits the favicon, Apple touch icon, 192/512 icons and a web manifest.
- The social card (`public/og-image.png`) is redrawn in the design tokens' dark palette with the system font stack and the company mark beside the headline (the old card used an off-palette blue); `npm run gen:og-image` reads the colours from `@meddleware/design-tokens`.
- The licence picker and the downloaded or pushed source package no longer fetch licence text from `raw.githubusercontent.com`: the texts of the 27 licences offered (the previous list had every non-deprecated SPDX licence) are vendored in `src/lib/license-texts.json`, generated from the CC0 `spdx-license-list` package by `npm run gen:licenses` and checked against the generator by a test. The page now calls no origin for a licence; `api.github.com` is called only when the user explicitly pushes the package to their own GitHub. `fetchLicenseList` / `fetchLicenseText` are replaced by `loadLicenseCatalogue` / `getLicenseText` (internal module).
- `tests/third-party.test.ts` (run on the built `dist/` in CI) fails if the sources or the build name a web font, CDN, tracker or any host other than the Sui RPC, the Walrus relay, aggregator and publisher and, for the explicit push, `api.github.com`; `DO_NOT_TRACK=1` is set in every workflow.
- Takes `@meddleware/ui` ^0.1.42, `@meddleware/frontend-config` ^0.0.8 and `@meddleware/web-utils` ^0.0.4; adds the dev dependency `spdx-license-list` ^6.12.0.

## [0.0.46] - 2026-11-07

### Fixed

- The page now says exactly what the chain allows for each policy. The metadata hint said the name, symbol, description or icon could be changed later; the symbol and decimals can never change, while whoever holds the MetadataCap can change the name, description and icon unless the metadata is frozen. The form's policy selects show the statement for the chosen option, and the review and result panels list the same statements (TreasuryCap, MetadataCap, UpgradeCap), the review naming the permanent values for the chosen policies. The footer disclaimer no longer says the name is always permanent.
- The review states the exact fee in SUI (from the build's fee), that it goes to the Meddleware platform treasury (with the address), that it is not refundable, and the gas set aside for the publish transaction.
- The icon upload said an icon is stored "~2 years" on every network; it is about 2 years on mainnet and 53 days on testnet (a testnet epoch is one day, and testnet can be reset). The "permanent blob" text no longer suggests the blob is kept indefinitely.
- The end-to-end build gives the testnet a stand-in fee treasury, so the wizard is open in the mocked browser tests (a network without a treasury is closed).

### Changed

- Wording for the reader: "operator" is gone from the review, the terms and the relay text (Meddleware, the platform treasury); the terms are rewritten for accuracy (what runs in the browser and what talks to the network, fees and gas are irreversible too) and lose the joke line; the page title reads "Meddleware"; `<b>` is `<strong>`, `<code>` or `<dfn>` by meaning and the `<br>`-laid-out hints are plain sentences with a visible per-option statement.
- The standalone shell is the shared `AppToolShell` (page heading, footer documentation links, copyright), with the network select in its actions and a visible "Network" label. The developer link points at the coin template's developer pages.
- Shared tooling from `@meddleware/frontend-config` 0.0.7: `mw-audit-gate`, `mw-third-party-licenses`, `mw-check-csp-inline` (new `check:csp` in CI and the image build), `mw-sync --check` in CI, `meddlewareApp` and `vueTestConfig`. The local audit-gate and licence scripts are removed. Takes `@meddleware/ui` ^0.1.40, `@meddleware/web-utils` ^0.0.3, `@meddleware/walrus-storage-kit` ^0.1.38 and `@meddleware/wallet-adapter` ^0.0.22; the wallet-adapter peer range is now `>=0.0.22 <0.2.0` (the shell reads `useNetwork().explorerNetwork`).
- Removed the unused Cloudflare Pages files `public/CNAME`, `_headers` and `_redirects` (the image is served by static-server) and the stale scaffold test `src/__tests__/App.spec.js`.

## [0.0.45] - 2026-11-06

### Changed

- Takes `@meddleware/ui` ^0.1.39 (the tab list items use `role="none"`) and the Dependabot merges of 2026-11-06: image bases `static-server` 0.1.12 and a refreshed `node` build image, and newer dev tools.

## [0.0.44] - 2026-11-05

### Security

- The production-bundle scan is the shared `check-prod-bundle` (it replaces this repository's own script and now also runs in the image build); CI and the image build scan the production bundle for the e2e harness (`check-prod-bundle` from `@meddleware/frontend-config`), CI proves a production build with `VITE_E2E=1` is refused, and `src/e2e*.ts` is no longer in the published package.

### Changed

- Dependency alignment: `@meddleware/ui` ^0.1.38 (form-field edge contrast, sticky-offset and focus-not-obscured fixes), `@meddleware/design-tokens` ^0.1.13, `@meddleware/web-utils` ^0.0.2 and `@meddleware/frontend-config` ^0.0.2 (the shared sweep now also checks that focus is not hidden behind fixed content).
