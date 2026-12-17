# VidyaSetu NM • Phase 13

A multilingual learning prototype for Nirman Lab, Problem Statement 1. The eight sample lessons work in English, Marathi and Hindi. No registration or API credentials are needed for core learning.

## Two-minute exhibition route

1. Select Marathi and keep bilingual reading on. Open My study plan, choose a reading preset and take Before learning. The suggested order considers the level, mistakes and completed lessons.
2. Open Electricity and try VidyaAI → Worked example. Offline help uses prepared lesson explanations and keyword matching.
3. Open Virtual Lab and set 12 V and 2 Ω. Check the result, 6 A. Record a second reading at 4 Ω and explain why the current halves.
4. Complete After learning in Learning impact. Show the paired scores, the percentage-point change and the printable report. Report only actual results. One attempt per topic is a short check, not a long-term impact study.
5. Open Learning passport for XP and badges. The printable completion certificate unlocks after completing eight lessons and solving all eight tasks.

## Before sharing a computer

Use Accessibility → Accessibility Studio → Export progress. Keep the JSON file private. It includes activity, saved vocabulary, XP, preferences and local assessment history. Personal notes are excluded. Old version 4 backups restore their original fields only. Progress belongs to this browser and origin. The offline HTML has separate storage.

Learning impact → Switch learner clears the current learner’s notes, settings and progress after confirmation. It retains completed assessment sessions for aggregate reporting. Counts refer to sessions, not unique people. Reset progress in Progress removes the report history too, but keeps personal notes. Use separate browser profiles for private sessions.

## Source files for the viva

| File | What it does |
| --- | --- |
| index.html | Defines the page, navigation, main area and links to local assets. |
| styles.css | Controls responsive layouts, colour themes, large text and printing. |
| app.js | Contains the lessons, quiz, lab calculations, speech controls, reports and local storage. |
| sw.js | Saves the app shell for offline use. Excludes the tutor endpoint. |
| manifest.webmanifest and PNG icons | Provide app name and installation icons. |
| api/tutor.js | Optional server-side Gemini handler. |
| vercel.json | Configures browser security and caching headers. |

## Run and maintain

Serve this folder with VS Code Live Server or run `python -m http.server 8000` and open http://localhost:8000. Vercel serves the project root without a build command. The optional function requires Vercel or an equivalent local function runtime. For a release, change the matching cache identifier in app.js and sw.js together. After the first HTTPS or localhost visit, wait for the offline-ready message and test a reload with the network disabled.

## Optional online tutoring

Set GEMINI_API_KEY and GEMINI_MODEL to a server credential and a supported text model ID in the Vercel project, then redeploy. Never put credentials in browser code or Git. Ask online submits the selected topic, language and question. Keep private information out of questions. Unconfigured or unavailable responses fall back to local notes. The function limits requests per running instance. Set provider quotas before enabling public use. Browser speech voices and microphone support vary, and speech recognition may use the browser provider's network service.
