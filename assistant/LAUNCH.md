# Ontario Pharmacy Assistant Path: launch notes

This app lives inside the Ontario Pharmacist Path site at `/assistant/`, hosted by the same GitHub Pages site (no new repository). Live URL once on `main`: `https://harish-mathematican.github.io/ontario-pharmacist-path/assistant/`.

## Files
- `index.html`: the app.
- `units1.js` to `units4.js`: the 24 course units (objectives, lesson sections, scenarios, mistakes, tips, key terms).
- `data.js`, `data2.js`, `q3.js`: question bank (260), drug list (113), abbreviations, technician steps, lab skills checklists.
- `audio/<unit>.mp3`: recorded narration for each video lesson. `audio/lessons.js`: slide text, captions and cue times. `audio/drugs.mp3`: drug name pronunciations.
- `sw.js`: offline support (caches named `opa-*` only; lesson audio is cached the first time it plays). Bump `VERSION` on each release.
- `privacy.html`: fill in publisher name, contact email and date before store submission.
- `native/`: Capacitor starter, same steps as the main `LAUNCH.md` (use a different `appId`).

## Re-recording audio after editing a unit
The narration is made offline with the open-source Kokoro text-to-speech model (voice `af_heart`), so no paid service is needed.
1. `python -m venv tts && tts/bin/pip install kokoro-onnx soundfile`; download `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the kokoro-onnx GitHub releases into `/tmp`. ffmpeg and Node.js must be installed.
2. `tts/bin/python tools/gen_lessons.py . <unit-id>` (or `all`), then `tts/bin/python tools/gen_drugs.py .` if the drug list changed.
3. `python tools/build_js.py .` to rebuild `audio/lessons.js`, then bump `VERSION` in `sw.js`.

Before going public: have an Ontario pharmacist or pharmacy assistant instructor review the content, and re-check OCP facts (last checked 7 December 2026).
