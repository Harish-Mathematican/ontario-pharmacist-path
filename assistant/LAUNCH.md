# Ontario Pharmacy Assistant Path: launch notes

This folder is a second app that lives inside the Ontario Pharmacist Path site, at `/assistant/`. It is hosted by the same GitHub Pages site, so it needs no new repository: once this folder is on `main`, it is live at `https://harish-mathematican.github.io/ontario-pharmacist-path/assistant/`.

- `index.html`, `data.js` (core units, questions, drug list, technician steps), `data2.js` (extra units and questions).
- `manifest.webmanifest`, `icons/`: installs as its own app ("Assistant Path") with its own icon.
- `sw.js`: offline support. It only uses caches named `opa-*`; the pharmacist app uses `opp-*`. Bump `VERSION` on each release.
- `privacy.html`: fill in the publisher name, contact email and date before store submission.
- `native/`: Capacitor starter, same steps as the main `LAUNCH.md` (use a different `appId`).

Before going public: have an Ontario pharmacist or pharmacy assistant instructor review the content, and re-check OCP facts (last checked 7 December 2026).
