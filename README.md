# 📖 Ledger — A Study Companion

A Pomodoro timer, daily task tracker, and journal, styled like an old academic ledger book. No backend, no sign-up, no API keys — just open it and start working. All data is saved locally in your browser.

**[Live Demo](#)** — replace this with your GitHub Pages link after deploying (steps below)

![Ledger preview](https://via.placeholder.com/900x500/12161F/E8B86D?text=Ledger+%E2%80%94+A+Study+Companion)

## Features

- ⏱️ **Pocket-watch Pomodoro timer** — Focus (25 min), Short rest (5 min), Long rest (15 min), with a hand-drawn circular progress ring and tick marks
- ✅ **Daily task ledger** — add, complete, and delete tasks for the day
- 📝 **Journal / marginalia** — a short daily reflection, autosaved as you type
- 🔥 **Streak tracking** — a stamped calendar of the last 35 days, plus all-time session and task counters
- 💾 **Zero setup** — pure HTML/CSS/JS, persists via `localStorage`, works fully offline once loaded
- 📱 **Responsive** — the ledger's spine collapses into a top nav bar on mobile

## Tech Stack

- Vanilla JavaScript (no framework, no build step)
- CSS custom properties for theming
- Google Fonts: [Fraunces](https://fonts.google.com/specimen/Fraunces), [Inter](https://fonts.google.com/specimen/Inter), [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono)
- `localStorage` for persistence (no backend, no database)

## Getting Started

Clone the repo and open `index.html` directly in a browser — that's it.

```bash
git clone https://github.com/YOUR-USERNAME/ledger.git
cd ledger
open index.html   # or just double-click the file
```

## Deploying to GitHub Pages (free hosting)

1. Push this repo to GitHub.
2. Go to **Settings → Pages** in your repo.
3. Under **Source**, select the `main` branch and `/ (root)` folder.
4. Save — your app will be live at `https://YOUR-USERNAME.github.io/ledger/` within a minute or two.
5. Update the "Live Demo" link at the top of this README once it's live.

## Project Structure

```
ledger/
├── index.html      # markup + SVG timer dial
├── styles.css       # theme, layout, responsive rules
├── app.js           # timer logic, tasks, journal, stats — all vanilla JS
└── README.md
```

## Possible Extensions

- Sync data across devices with a lightweight backend (Firebase, Supabase)
- Export the journal history as a PDF or Markdown file
- Custom timer durations
- Sound options for the session chime
- Weekly/monthly analytics view with a chart library

## License

MIT — free to use, modify, and share.

---

Built as a portfolio project. Feel free to fork it, restyle it, or extend it with your own features.
