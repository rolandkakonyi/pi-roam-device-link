# Reporting security problems

[Report privately through GitHub Security Advisories](https://github.com/rolandkakonyi/pi-roam-device-link/security/advisories/new). Do not open a public issue or PR describing an unpatched vulnerability.

Include the plugin version or commit, Pi Roam version, browser and OS, expected behavior, observed impact and steps using **synthetic data**. Do not send live device links, QR codes, account identifiers, private hostnames, screenshots of sign-in pages, traces or camera frames, even in a private report.

## If you shared a device link

Treat a device QR code like a sign-in link. In a trusted signed-in browser, make a **new** link under **Your settings → Sign-ins and security → Sign in another device**. This invalidates an unused previous link. It does **not** revoke an existing sign-in. Under **Sign-ins**, review other browsers and sign out any you don't recognize. Remove exposed material where possible.

## Scope

This plugin adds QR and paste controls, not an authentication service. Report unintended navigation, sign-in without confirmation, leakage of link contents or camera data, or camera use after cancellation here. Pi Roam itself issues and redeems links. If you're unsure where a problem belongs, start with a private report here.
