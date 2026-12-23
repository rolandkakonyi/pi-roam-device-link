# Contributing

Small fixes and documentation improvements can go straight to a pull request. Discuss larger features, changes to the sign-in flow or architectural work with the maintainers first using the [issue forms](https://github.com/rolandkakonyi/pi-roam-device-link/issues/new/choose).

Report vulnerabilities [privately](SECURITY.md), never in a public issue or PR. Use placeholders instead of real addresses and synthetic links instead of live credentials.

## First run

Fork and clone the repository. Use the Node.js version in [`.node-version`](.node-version) and npm. From the repository root:

```sh
npm ci --ignore-scripts
npx playwright install --only-shell chromium
npm run verify
```

On Linux, if browser system libraries are missing, use `npx playwright install --with-deps --only-shell chromium` on a machine where you can install system packages. Alternatively set `CHROMIUM` to an existing compatible Chromium executable and skip the browser download. The tests simulate camera input and intercept browser requests. They need no account, camera, hostname configuration or running Pi. The plugin checker comes from the local npm install.

## Making a change

1. Create a branch from current `main`. Make the smallest maintainable fix and leave unrelated refactors out. Include a regression test when behavior changes and update the documentation to match.
2. Edit `src/signed-out.js` for the sign-in UI and validation, or `src/camera.js` for scanning. Run `npm run format` for Biome fixes and inspect its changes.
3. Run `npm run build` after changing the browser source, bundler, decoder or license notice. Include `signed-out.generated.ts` with the source change. People installing from Git run this bundle without building it. Never paste a manual fix into it.
4. Justify new dependencies and request only the permissions the feature needs. For example, scanning needs video, not audio.
5. Run `npm run verify` and review `git diff --check`.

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

## AI-assisted contributions

AI assistance is welcome. Follow [AGENTS.md](AGENTS.md) and make sure you understand, review and test everything you submit. Leave out speculative changes and unreviewed output.

## Submitting a pull request

Use descriptive, imperative commit messages and keep each PR to one logical change. Explain the problem, the result, how you verified it and any skipped checks. For UI changes, show the result with a synthetic mockup or describe it if a screenshot would expose sign-in data. Never share sign-in page captures, real links, QR codes or camera frames.

Address review feedback, resolve discussions, keep the branch current with `main` and make sure the CI `check` job passes. Contributions are licensed under the project's [MIT license](LICENSE). Preserve third-party notices, including the [QR decoder attribution](LICENSE-QR).

## Dependencies and releases

Use npm to update `package-lock.json`; do not hand-edit it. The Pi Roam 1.11.0 development dependency pins `semver` 7.8.5. The scoped override selects 7.8.6 for [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6). Recheck it when upgrading Pi. For decoder updates, verify the upstream license, notice in `scripts/build.mjs` and `LICENSE-QR`, then rebuild and test. Preserve both license files.

For maintainers: prepare version changes by PR. Keep `plugin.json` and `package.json` versions aligned, refresh the lockfile, update `CHANGELOG.md` and the README compatibility notes, and test a clean checkout. Inspect `npm pack --dry-run` for the plugin entry points, generated bundle and both licenses.

After `check` passes, tag the verified `main` commit as `vX.Y.Z` and publish GitHub release notes. To publish that version to npm, confirm `main` still points at the tagged commit and run **Actions → Publish to npm → Run workflow** on `main`. The workflow uses npm trusted publishing for `pi-roam-device-link` with `publish.yml` and no environment or stored token. Verify the result with `npm view pi-roam-device-link@X.Y.Z version dist.integrity`. Pushes and tags do not publish automatically.
