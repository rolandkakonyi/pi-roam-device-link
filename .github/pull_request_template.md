## What changes and why?

<!-- Describe the user-visible effect, or why this maintenance change is needed. -->

## Verification

<!-- List commands, outcomes and gaps. Separate simulated coverage from physical-device tests.
For UI changes, include a synthetic mockup or describe the result. Never attach sign-in page captures. -->

- [ ] `npm run verify` passed, or I explained what could not run.
- [ ] I rebuilt `signed-out.generated.ts` if its inputs changed.
- [ ] I checked relevant sign-in, privacy and camera cleanup behavior.
- [ ] No private addresses, sign-in links, QR codes, tokens or camera frames are included.

## Risks

<!-- Explain any breaking changes, new permissions or dependencies and why they're needed. Omit if none. -->
