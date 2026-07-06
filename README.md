# The Study Desk — MBA Flashcard Companion

A spaced-repetition flashcard app for retaining MBA core coursework: Financial
Accounting, Microeconomics, Corporate Finance, Marketing, and Statistics &
Operations. Cards you know well come back less often; cards you're shaky on
come back sooner (Leitner system, 1/3/7/14-day intervals).

## Features
- 40 starter cards across 5 first-year core courses
- Add your own cards from lecture notes
- Per-course mastery tracking
- Progress saved automatically between sessions

## Running it

**As a Claude Artifact:** paste the contents of `src/App.jsx` into a Claude
conversation, or open the published artifact link directly — no setup needed.
Storage is handled by Claude automatically.

**Standalone (this repo):**
```bash
npm install
npm run dev
```
Then open the local URL Vite prints (usually http://localhost:5173).
Progress is saved in your browser's localStorage in this mode.

```bash
npm run build    # production build to /dist
npm run preview  # preview the production build locally
```

## Project structure
```
src/
  App.jsx     — the whole app (flashcards, add-card form, mastery dashboard)
  main.jsx    — entry point + storage shim (localStorage when not in Claude)
index.html    — Vite entry HTML
```

## Roadmap ideas
- [ ] Import cards from a syllabus or PDF
- [ ] Export/import a full deck as JSON
- [ ] Multi-user shared decks (study group)
- [ ] Course-specific case study notes alongside flashcards

## Editing with Claude
Bring this repo's `src/App.jsx` into a Claude conversation and describe what
you want changed (new courses, different scheduling intervals, visual
redesign, etc.) — Claude can edit it directly as an artifact and you can copy
the updated code back here.
