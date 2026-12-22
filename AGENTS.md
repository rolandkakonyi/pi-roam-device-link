# Pi Roam Device Link

This is a plugin, not Pi Roam itself. Work in the checkout, not a running Pi's plugin folder. Read `README.md` for the user flow and `CONTRIBUTING.md` for the local workflow.

## Change map

- `plugin.json` and `plugin.ts` declare `rolandk.devicelink`. Keep the ID stable. `server.ts` contributes the script only when signed out; it does not serve a login endpoint.
- `src/signed-out.js` owns the UI, device-link validation and confirmation. `src/camera.js` owns video, decoding and timeout. These are the editable browser sources.
- `scripts/build.mjs` bundles the browser code and `LICENSE-QR` into `signed-out.generated.ts`. Never edit the generated file by hand. Rebuild and commit it with changed inputs. Check the decoder attribution when changing dependencies.
- `test/device-link.test.mjs` runs the **committed bundle** with fake browser media and intercepted requests. Testing stale output can give a false pass.

## Safety boundaries

- Keep the fixed same-origin HTTPS device-link path and fragment. Never follow arbitrary input, log a link or bypass confirmation. Let Pi handle redemption, token storage and expiry.
- Ask for video only after user action. No audio, frame uploads, clipboard reads or external scripts. Release tracks on every exit, including a late grant after cancellation. Keep paste usable without camera access.
- Use synthetic data only. Do not sign in, access a real camera, or publish private URLs, screenshots or tokens. See `SECURITY.md` for reporting. Do not change a running Pi, GitHub settings, releases or remote branches without explicit authorization.

## Verification

Use the Node version in `.node-version`. Run `npm ci --ignore-scripts` and `npx playwright install --only-shell chromium` once. No running Pi or account is required.

- For browser changes run `npm run build` first, then `node --test --test-name-pattern='camera' test/device-link.test.mjs` or another matching pattern.
- For a clean checkout do **not** build before checking: `npm run verify` detects stale generated output and runs all tests. `npm run format` writes changes; review the diff.
- Report checks run, limitations and whether any real-device testing occurred. Never describe simulated media as an iPhone test. Use a PR. Keep the CI job name `check` stable because branch protection depends on it.
