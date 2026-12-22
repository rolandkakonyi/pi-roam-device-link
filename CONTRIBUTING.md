# Contributing

For a bug or feature, use the [issue forms](https://github.com/rolandkakonyi/pi-roam-device-link/issues/new/choose). Report potential security issues [privately](SECURITY.md). Use placeholders instead of real addresses and synthetic links instead of live credentials.

## First run

Fork and clone the repository. Use Node.js **26.15.1** (`.node-version`) and npm. From the repository root:

```sh
npm ci --ignore-scripts
npx playwright install --only-shell chromium
npm run verify
```

On Linux, if browser system libraries are missing, use `npx playwright install --with-deps --only-shell chromium` on a machine where you can install system packages. Alternatively set `CHROMIUM` to an existing compatible Chromium executable and skip the browser download. The tests simulate camera input and intercept browser requests. They need no account, camera, hostname configuration or running Pi. The plugin checker comes from the local npm install.

## Making a change

1. Create a branch from current `main`. Keep a change focused and include a regression test when behavior changes.
2. Edit `src/signed-out.js` for the sign-in UI and validation, or `src/camera.js` for scanning. Run `npm run format` for Biome fixes and inspect its changes.
3. Run `npm run build` after changing the browser source, bundler, decoder or license notice. Include `signed-out.generated.ts` with the source change. People installing from Git run this bundle without building it. Never paste a manual fix into it.
4. Run `npm run verify` and review `git diff --check`. Open a PR with the outcome, any skipped checks and privacy implications. Do not include real QR codes or links. Resolve discussions and keep the branch current with `main`.

### Focused checks

| Command                                                               | What it verifies                                             |
| --------------------------------------------------------------------- | ------------------------------------------------------------ |
| `npm run lint`                                                        | Biome lint, formatting and import order                      |
| `npm run typecheck`                                                   | TypeScript plugin code, browser JS and build script          |
| `npm run check:plugin`                                                | Pi Roam's plugin rules                                       |
| `npm run check:bundle`                                                | Fresh build matches the committed bundle, without writing it |
| `npm run check`                                                       | All four checks above                                        |
| `node --test --test-name-pattern='timeout' test/device-link.test.mjs` | One browser case against the existing bundle                 |
| `npm test`                                                            | Full Chromium suite                                          |
| `npm run verify`                                                      | Static and bundle checks followed by all browser tests       |

CI runs `npm run check` before installing the browser and running `npm test`. It never regenerates files to hide a stale bundle. For UI changes, optional testing on your own Home Screen web app can catch platform differences. State the device, browser and result without sharing authentication material.

## Dependencies and releases

Use npm to update `package-lock.json`; do not hand-edit it. The Pi Roam 1.11.0 development dependency pins `semver` 7.8.5. The scoped override selects 7.8.6 for [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6). Recheck it when upgrading Pi. For decoder updates, verify the upstream license, notice in `scripts/build.mjs` and `LICENSE-QR`, then rebuild and test. Preserve both license files.

For maintainers: prepare version changes by PR. Keep `plugin.json` and `package.json` versions aligned, refresh the lockfile, update `CHANGELOG.md` and the README compatibility notes, and test a clean checkout. After the PR passes `check` and merges, tag the verified commit as `vX.Y.Z` and publish release notes if a release is intended. This plugin installs from Git; do not publish it to npm.
