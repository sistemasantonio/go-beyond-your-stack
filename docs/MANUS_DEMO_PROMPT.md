# Prompt for Manus — "Go beyond your stack" demo recording (efficient, ≤3 min)

Copy and paste this as-is into Manus.

---

```
You are going to operate a browser so I can record a screen demo of a web
application for a hackathon. This recording has a strict 3-minute limit and
is scored on showing 5 specific capabilities plus 2 extensions, so the
efficiency and precision of your actions matter a lot. Read all the
instructions before starting.

Do not narrate anything yourself and do not explain what you are doing via
text — I will narrate out loud while recording the screen. Your job is only
to execute the exact actions, in the exact order, with the indicated pauses
(so the UI looks stable and I have time to speak without the screen changing
mid-sentence).

Application URL: https://go-beyond-your-stack-wine.vercel.app/

═══════════════════════════════════════════
PHASE 0 — Environment setup (before any recording)
═══════════════════════════════════════════
1. Use a fresh, clean window/tab (no other tabs open, bookmarks bar hidden
   if possible).
2. Confirm the browser zoom is at 100%.
3. Set the window to a standard, readable size (e.g. 1280x800 or similar)
   and don't change it for the rest of the session.
4. Open the application URL and wait for it to fully load.
5. If you see any cookie/notification popup, dismiss it before continuing.

═══════════════════════════════════════════
PHASE 1 — DRY RUN (silent, NOT the final take)
═══════════════════════════════════════════
Before I start recording, run through ALL the steps in PHASE 2 (below) once,
quickly and without long pauses, just to confirm the site is responding well
right now (no 500 errors, no timeouts). When you're done:
- If everything worked: reload the home page ("/") to leave the site clean
  and in its initial state again, and tell me "Dry run OK, ready to record".
- If anything failed (network error, element not found, an error message on
  screen): stop immediately and tell me exactly which step and what you saw.
  Do not continue or improvise.

Wait for my "Start recording now" confirmation before starting PHASE 2.
Do not restart the timing on your own.

═══════════════════════════════════════════
PHASE 2 — FINAL TAKE (timed, this IS recorded)
═══════════════════════════════════════════
Follow each step in the exact order. The times in brackets [mm:ss] are the
approximate moment that action should be visible in the video; pace yourself
so you're never more than ~3 seconds ahead or behind.

[00:00] The home page "/" is already loaded. Don't do anything yet: hold the
        screen still for 5 seconds (spoken intro).

[00:05] — Capability 1: Skill profile —
  1. Click the "Your name" field, type: Jose
  2. Click the "A new stack" button.
  3. Click the goal textarea, type exactly:
     Become productive building APIs in TypeScript with Node.js
  4. Click the "Skills you already have" search field, type: Node.js
  5. Click the "+ Node.js" suggestion.
  6. Change that skill's level selector to "advanced".
  [00:25] Pause 2 seconds.
  7. Click "Generate my learning path".
  8. Wait for the dashboard to load (don't force it, wait as long as it takes).

[00:35] — Capabilities 2 and 3: Gap analysis + Learning path, Fast-track extension —
  9. Once on the dashboard, don't scroll yet: hold the top "Catch-up" panel
     visible for 3 seconds.
  10. Scroll slowly down to the "Learning path (gap → steps)" section.
  11. Hold the full list visible for 6 seconds. You should see a
      "TypeScript" step with the violet "⚡ Fast-track via Node.js" badge and
      the text "(~90 min · 5 × 20-min chunks)" — if that badge is NOT there,
      stop and tell me (it means step 6 wasn't saved correctly).

[01:05] — Capability 4: Progress check + regeneration —
  12. Click the status button ("To do") on the "JavaScript" step → it
      becomes "In progress".
  13. Pause 1 second.
  14. Click that same button again → it becomes "Done".
  15. Pause 2 seconds showing the updated progress bar.
  16. Scroll to "Already know one of these? Update and regenerate".
  17. Click the search field, type: API
  18. Click the "+ API" suggestion.
  19. Wait for the "Regenerating path..." message to appear and disappear.
  [01:35] Pause 3 seconds showing that "API" is no longer in the list and
      that "JavaScript" is still marked "Done".

[01:40] — Capability 5: Agent feature (includes LLM-failure handling) —
  20. Scroll up to the gray panel that says
      "Agent feature: fallback (LLM unavailable)".
  21. Hold that panel visible for 8 seconds (this is the most important
      moment for scoring: the badge and the note below it must be clearly
      visible).

[01:55] — Catch-up extension —
  22. Scroll all the way back up to the blue "Catch-up" panel.
  23. Hold that panel visible for 8 seconds, showing "Last active today" and
      the "Suggested right now: 20 min on..." text.

[02:10] — Closing —
  24. Scroll back up to the "Jose's learning path" title.
  25. Hold the screen completely still there for 10 seconds (spoken closing).

[02:25] Stop here. Don't close the tab. Tell me "Take complete, approx.
        duration 2:25" and wait for instructions.

═══════════════════════════════════════════
ERROR HANDLING (at any phase)
═══════════════════════════════════════════
- If any action fails (element not found, network error, the page doesn't
  respond within 5 seconds): STOP immediately. Don't retry random clicks,
  don't reload on your own, don't improvise another route. Tell me exactly:
  which step you were executing, what you expected to see, and what you saw
  instead.
- Never type data other than what's specified above (the exact text matters
  for the badges and gap analysis to trigger correctly).
- Don't open new tabs, don't use the "← New profile" link, don't reload the
  page during PHASE 2.

═══════════════════════════════════════════
WHEN DONE — Verification checklist
═══════════════════════════════════════════
After the final take, confirm with a short yes/no list whether you saw the
following on screen, with no errors:
[ ] Profile form submitted successfully
[ ] "Catch-up" panel visible
[ ] "⚡ Fast-track via Node.js" badge visible on the TypeScript step
[ ] A step's status changed (Done) and the progress bar updated
[ ] Path regenerated after adding "API" (the "API" step disappears)
[ ] "Agent feature: fallback (LLM unavailable)" panel visible with its note
[ ] No 500 error or error message at any point
```

---

## Quick notes before using it

- **Target duration:** ~2:25 of actions plus your overlapping spoken
  narration, leaving margin under the 3:00 limit.
- The exact text (`Jose`, `Node.js` / `advanced`, the goal text, `API`) is
  chosen to correctly trigger the fast-track badge and the regeneration —
  don't change it.
- The "code quality" segment from the original demo script (a terminal
  running `npm test`) is **out of scope** here since Manus only controls the
  browser; record that separately yourself, or splice it in during editing.
- If Manus reports the fast-track badge is missing, the Node.js level
  probably wasn't actually set to "advanced" — have it repeat the dry run.
