# Pi Roam Device Link

[![CI](https://github.com/rolandkakonyi/pi-roam-device-link/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/rolandkakonyi/pi-roam-device-link/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Sign in to [Pi Roam](https://github.com/earendil-works/pi/tree/main/apps/roam) **inside your Home Screen web app**. Scan the QR code on your computer, or paste a one-time link from a browser where you're already signed in.

On iPhone, a Home Screen web app can have separate storage from Safari. Opening a sign-in link in Safari may leave the installed app signed out. This plugin adds two actions to Pi's signed-out screen so the link opens in the right window.

<img src="assets/signed-out.png" width="390" alt="Pi Roam signed-out screen with Scan QR code and Paste sign-in link buttons.">

## Install

In **Plugins → Add plugin**, paste this source and confirm:

```text
npm:pi-roam-device-link
```

Or, with Pi Roam running:

```sh
pi-roam plugin install npm:pi-roam-device-link
```

The [npm package](https://www.npmjs.com/package/pi-roam-device-link) follows published releases. To follow the Git repository instead, use `git:github.com/rolandkakonyi/pi-roam-device-link` as the source. Choose one source, not both.

Reload or fully close and reopen the Home Screen app. The plugin needs an **HTTPS** address for your Pi that your phone can reach, such as a Tailscale Serve address. It doesn't configure remote access. The address, including any non-default port, must match the one in Pi's device link. See **Public address** in Pi's settings. A Radius relay address is not a device-link address.

## Sign in

1. On a device where you're signed in, open **Your settings → Sign-ins and security → Sign in another device**.
2. In the signed-out web app, choose one of the following:
   - **Scan QR code** — allow the camera and center the QR code from your computer. Use the scanner inside the app, not the phone's Camera app.
   - **Paste sign-in link** — copy the link without opening it, then paste it in the field. This also works when the signed-in browser is on the same phone.
3. Tap **Sign in**. Pi handles the link and remembers the sign-in in this app.

**Only use a code or link you generated yourself.** It signs the receiving browser in as the person who made it. Never share it, even in a screenshot or bug report. Pi's device links are single-use, expire after 10 minutes and are replaced when you make a new one.

## If something goes wrong

- **No buttons:** reopen the app at your Pi's HTTPS home page, not an expired link. Check that the plugin is enabled. The actions appear only when signed out.
- **No scanner or camera denied:** allow camera access for the app or use paste. Try moving closer and keeping the whole QR code in view. Scanning times out after one minute.
- **Link rejected:** use a fresh **Sign in another device** link, not an invite, owner link or a link for another hostname or port.
- **Remove:** disable **Pi Roam Device Link** in Plugins and reload, or run `pi-roam plugin off rolandk.devicelink`.

## How it works

The server contributes a `signedOut` script through `PageHeadScripts`. It doesn't add an authentication endpoint or modify Pi's files. Camera access starts only on tap. A bundled QR decoder processes frames locally, without a CDN or upload. The scanner releases the camera on detection, cancellation, timeout or backgrounding. There is no clipboard API access.

Both actions accept only the current origin's `/_pi-roam/sign-in/link/` device-link format. The plugin reconstructs that fixed path with the token in the URL fragment. It never follows an arbitrary scanned URL. Pi's own link page validates and redeems the token and stores the sign-in. The plugin does not persist links, tokens or images.

## Compatibility

- **Pi Roam:** the published 1.1.0 plugin was tested on Pi Roam 1.10.0. Versions 1.1.1 and 1.1.2 were checked against Pi Roam 1.11.0. The plugin depends on Pi's signed-out heading and device-link format.
- **iPhone:** both scan and paste were confirmed in a Home Screen web app. Scanning requires permission and a browser with camera support. Paste works without camera access.
- **Automated coverage:** Chromium with synthetic video, not physical hardware. Other browsers and operating systems have not been independently verified here.

## Contributing

See [Contributing](https://github.com/rolandkakonyi/pi-roam-device-link/blob/main/CONTRIBUTING.md) for clean setup, checks and release steps, [AGENTS.md](https://github.com/rolandkakonyi/pi-roam-device-link/blob/main/AGENTS.md) for coding-agent guidance, and the [changelog](CHANGELOG.md) for changes. The browser source lives in `src/`; the generated bundle is committed for installation from Git.

[Report security issues privately](SECURITY.md). Never post device links, QR codes or camera captures in issues or PRs.

## License

[MIT](LICENSE). The bundled [@paulmillr/qr](https://github.com/paulmillr/qr) decoder is used under its [MIT license](LICENSE-QR).
