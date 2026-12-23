# Changelog

## [1.1.2]

- Publish to npm from GitHub Actions with provenance linking the package to its source commit. The sign-in flow and camera behavior are unchanged.

## [1.1.1]

- Add a clean-checkout workflow, CI, contribution and security reporting instructions.
- Exercise cancellation, timeout, backgrounding, page exit and malformed links in the browser suite.
- Handle unavailable canvas contexts by offering paste instead of starting the camera.

## [1.1.0] — initial public source

- Scan Pi Roam's device QR code locally or paste a one-time device link in the signed-out web app.
- Require same-origin device links and explicit confirmation before following a scanned link.
