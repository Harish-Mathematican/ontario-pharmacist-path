# Ontario Pharmacist Path: launch guide

This folder is the public version of the app. It is a Progressive Web App (PWA): it installs to a phone or computer home screen, works offline after the first visit, and can be wrapped for Google Play and the App Store.

## What is in this folder
- `index.html` and the `*.js` content files: the app.
- `manifest.webmanifest`, `icons/`: install name, colours and icons.
- `sw.js`: offline support. Change `VERSION` in it on every release so users get updates.
- `privacy.html`: privacy policy. Fill in the publisher name, contact email and date before launch. Both app stores require a public privacy policy URL.
- `.well-known/assetlinks.json`: needed only for the Android Trusted Web Activity.
- `native/`: starter files for Capacitor (iOS, and Android if you prefer it over a TWA).

## Step 1: host it (free options)
Any static host with HTTPS works. Pick one:
- **GitHub Pages**: push this folder to a repository and enable Pages. Free.
- **Netlify** or **Cloudflare Pages**: drag and drop this folder. Free tiers are enough.
Optional: buy a domain (about $15 to $25 CAD a year) so the address looks professional and stays the same if you change hosts.

After hosting, open the site on a phone. Chrome shows "Install app"; on iPhone use Share > Add to Home Screen.

## Step 2: Google Play (Android)
Recommended route: **Trusted Web Activity** with Google's Bubblewrap tool. It wraps the hosted site; content updates go live without a new store release, and the browser's own voice engine keeps audio working.
1. Create a Google Play Console developer account (one-time US$25 fee, identity verification).
2. Install Node.js and Java, then run `npx @bubblewrap/cli init --manifest https://YOUR-SITE/manifest.webmanifest` and `npx @bubblewrap/cli build`.
3. Upload the `.aab` file to Play Console. Copy the app-signing SHA-256 fingerprint into `.well-known/assetlinks.json`, replace the package name, and re-upload the site so the app opens without a browser bar.
4. New personal accounts must run a closed test with at least 12 testers opted in for 14 days before production. Organisation accounts (need a D-U-N-S number) are not listed under this rule.
5. Fill in the store listing, content rating, data safety form (answer: no data collected), and privacy policy URL.

## Step 3: Apple App Store (iPhone and iPad)
Apple requires a Mac with Xcode and an Apple Developer Program membership (US$99 a year).
1. On the Mac: `cd native`, edit `capacitor.config.json` (set a unique `appId` like `ca.yourname.pharmacistpath`), then run `npm install`, `npx cap add ios`, `npm run sync`, `npx cap open ios`.
2. The app already switches to the native text-to-speech plugin inside Capacitor, because iOS web views do not reliably support browser speech.
3. Apple may reject apps that are "just a website" (guideline 4.2). This app works fully offline, has native audio, progress tracking and interactive tools, which helps. Describe these in review notes.
4. Medical and education apps get extra review: keep the disclaimer and cite sources (already in the app).

## Before going public: checklist
- [ ] Fill in `privacy.html` placeholders.
- [ ] Have a licensed Canadian pharmacist review the clinical content and questions. This is the most important step for learner safety and for credibility in store reviews.
- [ ] Re-check PEBC and OCP rules (last verified 5 December 2026) and update the "Rules checked" date in `index.html`.
- [ ] Do not use PEBC or OCP logos, and do not put "PEBC" in the app name; that avoids trademark problems.
- [ ] Bump `VERSION` in `sw.js` on each release.
