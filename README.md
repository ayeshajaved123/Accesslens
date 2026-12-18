# AccessLens — Adaptive Learning Barrier Repair Engine

**Don't fix the student. Fix the lesson.**

Accessible Education · Developed by Ayesha Javed.

## Problem
Students with reading, attention and visual accessibility needs may face barriers in particular parts of a lesson. Teachers may know a student is struggling without knowing which passage is difficult or which adjustment helps.

## Solution
AccessLens is a browser-based, feedback-driven accessibility repair prototype. It helps a learner identify a difficult sentence, try a reading format, give feedback, and reuse successful formats for the same barrier. The student can export a minimized accessibility report for an educator.

## Run locally
1. Extract the ZIP and open the AccessLens folder.
2. Open a terminal there and run `python -m http.server 8000` (Windows alternative: `py -m http.server 8000`).
3. Open **http://localhost:8000** in Chrome.

This is only a static file server, not an application backend. No installation, build, account, API key or database is required. If you already have VS Code Live Server, you may use it on index.html instead. Opening the HTML directly may be subject to file-origin restrictions; use localhost for predictable storage and clipboard behavior.

## How to use
1. Open the preloaded biology passage or paste text (up to 20,000 characters). Click Open lesson when changing the source.
2. Select a sentence; long sentences are automatically flagged as potential density barriers.
3. Select a barrier (or I'm not sure). Click Find a helpful format.
4. Select Yes, easier / A little / Not yet. Not yet automatically tries an untried alternative. A little allows an optional retry.
5. Repeat the repair for the same barrier to demonstrate learning from feedback.
6. Open Learning fingerprint to see results. Open Teacher report, review it, explicitly consent and export JSON or copy the text.
7. Rate reading comfort 1 to 5 before repairs and again after, on the Learning fingerprint tab. Both ratings are included in the exported report. An optional comprehension check is available for the biology sample.
8. Optionally remember the strategy scores on the device. Clear session deletes lesson and feedback from app memory and requests deletion of saved preferences.

## Core logic
Each barrier has a starting strategy order. Six strategies preserve original wording: short textual chunks, comfortable spacing, large high-contrast print, one chunk at a time, listen to the sentence (device read aloud, Urdu voice for Urdu text, English otherwise), and key words highlighted. The system segments using Intl.Segmenter with a fallback; a long-sentence flag uses a 20-word heuristic.

For a selected barrier and each strategy:
```
score = 2 * helpful_count + partial_count - not_yet_count
```
Rank by score, then the barrier-specific default order. Do not repeat attempted strategies within the same repair loop. New repairs use updated preferences. Counts are real user feedback, not fabricated scores. The report counts attempts rather than distinct students or measured comprehension.

## Architecture
```
Plain-text lesson → sentence segmentation → barrier selection
                        ↓
              ranked repair strategies
                        ↓
         user feedback → update local scores
                        ↓
          learning fingerprint → consent → report
```

- index.html — semantic interface and CSP
- style.css — responsive academic editorial design
- engine.js — pure strategy ranking, segmentation, score validation and report serialization
- app.js — browser interaction, safe rendering, state, storage and export
- tests/ — unit test and optional browser regression suite
- SUBMISSION.md — submission text, demo script, deployment and testing notes

## Security and accessibility
- No server processing, analytics, external scripts, credentials or permission requests.
- User text is rendered with textContent (never interpreted as HTML); input length is limited.
- CSP restricts external connections and scripts; no eval or third-party code.
- Lesson text and report history are held in session memory, not local storage.
- Optional localStorage holds bounded, validated preference counts only. No encrypted vault is claimed.
- The export excludes source text, names, diagnoses, exact timestamps and identifiers. Sharing may still reveal identity through context. Consent is reset when feedback changes.
- Keyboard-operable semantic controls, clear focus indicators, responsive CSS, reading text size from 100–200%, high contrast and Urdu RTL lesson content.
- Hosting providers and browser software may maintain their own logs. Do not paste highly confidential content into shared devices. The app does not protect against compromised browsers/extensions or devices.

## Deployment
See SUBMISSION.md. Upload the extracted app files, not the ZIP itself. No build step.

## Development checks
`node tests/engine.test.cjs` — dependency-free engine tests.
`python tests/browser_test.py` — optional development regression suite; needs Python Playwright and a working Chromium browser. The app itself has no dependencies.

## Limitations and future scope
- Feedback reflects reading ease, not measured learning or a clinical assessment.
- The preference ranking is rule-based, not machine learning or a proven world-first.
- No automatic semantic simplification or diagnosis. The 20-word heuristic is not a definitive accessibility detector.
- English interface; English, Urdu and mixed-language lesson support. Urdu font quality depends on device fonts.
- No PDF/OCR, audio mode, teacher aggregation, cross-device sync or multi-user backend in this MVP.
- This prototype has not been formally WCAG audited or tested with a representative group of students with disabilities. Further participatory research and comparative evaluation are required.
