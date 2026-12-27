# Ontario Pharmacist Path

A free study app for pharmacists trained outside Canada who want to work in Ontario. It shows the ten steps to a licence and helps you study for each one.

![The roadmap page, with ten steps shown as pills and the details of step 1 beside them](docs/screenshot.png)

## What it does

- Tracks the ten licence steps
- Offers short lessons, multiple-choice questions, OSCE cases and flashcards
- Builds a study plan
- Reads lessons aloud
- Works offline after the first visit, with no account and no tracking

## Run it on Linux

There is nothing to install.

```bash
git clone https://github.com/Harish-Mathematican/ontario-pharmacist-path.git
cd ontario-pharmacist-path
python3 -m http.server 8000
```

Open http://localhost:8000.

It is plain HTML, CSS and JavaScript. To publish it, see [LAUNCH.md](LAUNCH.md).

## Please note

- This is an independent study aid. It is not linked to PEBC, OCP or NAPRA.
- The clinical content has not yet been reviewed by a licensed Canadian pharmacist. It is not medical advice.
- Rules were last checked on 5 December 2026. Always confirm on the official sites.
