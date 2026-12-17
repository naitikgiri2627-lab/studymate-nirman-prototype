# Phase 13 release checks

## Verified locally in Chromium

- English, Marathi and Hindi navigation, all eight lessons, ten core quiz answers, lesson resume and saved progress.
- Paired assessments and printed impact report, feedback, XP, all eight lab targets, and offline tutor practice for all eight subjects.
- Backup export and restoration, compatibility with the old progress format, malformed backup rejection, damaged learner state recovery, and switching learners while preserving completed sessions.
- Desktop and mobile layouts. Horizontal overflow checked at 200% in-app text size at 320, 390, 768, 1024 and 1366 CSS pixels across the main pages and learner dialogs.
- Hosted local service worker readiness, offline reload, and standalone HTML startup.
- Node tests of the tutor handler with simulated replies, missing credentials, invalid inputs and the per-instance request limit. Live AI generation was not tested.

## Rehearse on the exhibition computer

- Open the live homepage while online. Wait for Saved for offline use. Reload with the network off and open a lesson.
- Test the installed Marathi and Hindi voices, microphone permission, keyboard focus and PDF output.
- Keep the standalone HTML available on the laptop as a separate offline copy.
