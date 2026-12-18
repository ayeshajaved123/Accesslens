# AccessLens — Submission Kit

**Developed by:** Ayesha Javed  
**Participation:** Solo | **Theme:** Accessible Education  
**Tagline:** Don't fix the student. Fix the lesson.

## Ready-to-paste description

AccessLens is a privacy-first Adaptive Learning Barrier Repair Engine for inclusive education. Many students face access barriers in specific sentences, yet traditional reading tools apply fixed settings to an entire lesson. AccessLens lets students identify an exact barrier, try an accessible format and report whether it helped. Its six repair strategies include chunks, spacing, large print, one chunk at a time, read aloud in English or Urdu, and key-word highlighting, with before and after reading comfort ratings. Its rule-based feedback loop prioritizes successful strategies for future similar barriers and produces a student-controlled teacher report without including names, diagnoses or lesson content. The prototype supports English and Urdu educational text and runs entirely in the browser using HTML, CSS and JavaScript, with no paid APIs, accounts or backend. Its proposed contribution is a closed-loop, sentence-level accessibility repair workflow—not a verified world-first claim.

## Innovation statement
Rather than requiring a learner to know which settings will work, AccessLens uses the student's direct feedback to suggest a different format when an intervention fails and prioritize formats that worked before. The same feedback can inform an educator's material revisions. This is a rule-based adaptive mechanism, not a trained AI model.

## Demo script (90 seconds)
Before recording: open the local Chrome app or your verified hosted link in a fresh session. Do not enable Remember unless you plan to demo it. Use the English biology sample. The following is scripted demo feedback, not research data.

| Time | Screen action | What to say |
|---|---|---|
| 0–12s | Show landing and Reading lab | “AccessLens addresses a hidden problem: students may struggle with one specific sentence, but teachers don't know why.” |
| 12–24s | Click the flagged second sentence | “Instead of applying one setting to the entire lesson, I select exactly where the barrier occurs. Long sentences are flagged as possible density barriers.” |
| 24–37s | Select information density, click Find a helpful format | “The repair engine first suggests information chunks, preserving the original wording.” |
| 37–48s | Click Not yet; use Next once in focus view | “If this doesn't help, the system immediately tries an alternative. Here it shows one chunk at a time.” |
| 48–62s | Click Yes, easier; start the repair again | “My feedback changes the ranking. The next time I report this barrier, the successful format is suggested first.” |
| 62–73s | Click Yes, easier again then Learning fingerprint | “This fingerprint is built from actual interaction feedback, not assumed disability scores.” |
| 73–85s | Teacher report; check consent and download | “Teachers can receive actionable feedback without the student's name, diagnosis or original lesson text.” |
| 85–90s | End on report or brand | “AccessLens. Don't fix the student. Fix the lesson.” |

Optional if time: after recording the report, refresh, choose the Urdu sample and open it to show right-to-left content. Avoid presenting simulated interaction as real student study results.

## GitHub Pages deployment (free public static site)
1. Extract the AccessLens folder. Create a public GitHub repository named `accesslens`.
2. Upload the **contents** of the folder to the repository root. Confirm that index.html, style.css, engine.js and app.js are all at root (not nested under an extra AccessLens folder). Commit to main. Include README.md and SUBMISSION.md.
3. In repository Settings → Pages, select Deploy from a branch, main and /(root), then save.
4. Wait for deployment and copy the URL shown by GitHub. Open it in Chrome and repeat at least the repair and export demo.
5. Submit your actual verified live URL and repository URL to the hackathon, together with your video and description. A public website or repo must not contain private student data.

Official documentation: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

No hosting account or repository has been created on your behalf. The above steps need your own GitHub account; there is no login inside AccessLens.

## Test status
- PASS: JavaScript syntax checks and 16 engine assertions (strategy ordering, score updates, retry exhaustion, bounds checks, Urdu/English segmentation, text preservation and report minimization).
- PASS, live Chrome preview: selecting the flagged sentence; negative feedback automatically moving to focus format; chunk navigation; positive feedback reprioritizing the format on a new repair; profile score +4 after two positive focus attempts; report preview and consent-gated download request; Urdu RTL sample and sentence segmentation; HTML-like input displayed literally; Enter keyboard selection.
- The standalone automated browser regression script was included, but its local Chromium executable was unavailable in the development container; the full automation suite could not run. Manual live Chrome checks above succeeded. Exported bytes, mobile viewport, persistence, clipboard and direct file-origin behavior were not comprehensively browser-verified. Test these on your device if time allows.
- No formal security penetration test, WCAG audit, actual learner evaluation or world-first patent verification has been performed.

## Before submitting
- [ ] Run locally or deploy and verify the actual URL.
- [ ] Rehearse the 90-second workflow once.
- [ ] Confirm the video shows the prototype, not only slides.
- [ ] Include your repository link, demo link, video, description and developer name.
- [ ] State that the novel contribution is proposed, not proven world-first.
- [ ] Check hackathon rules about AI-assisted coding and disclose assistance if required.
