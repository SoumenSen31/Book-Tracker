# Book Tracker Premium 📚

The full premium upgrade of the original Book Tracker — same core idea
(Wishlist → Reading → Completed), rebuilt as a product-grade reading app:
dashboard with a continue-reading hero, cover-grid library, shelves, streaks,
goals, stats with a reading heatmap, discover, and a Free vs Pro pricing panel.

**Stack:** React 19 + Vite 6 + Tailwind CSS v4. One extra dependency only —
`lucide-react` for icons. No backend needed: data persists in `localStorage`.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
```

```bash
npm run build    # production build into dist/
npm run preview  # preview the production build
```

On first run the app seeds a **clearly labelled 12-book sample library**
(with reading history, so the streak/charts/heatmap are alive immediately).
Remove it any time from **Settings & Pro → Remove sample library** — your own
books are never touched.

## Deploy (GitHub Pages)

`vite.config.js` already sets `base: "./"`, so the build works from a repo
sub-path like `https://<user>.github.io/Book-Tracker/`:

```bash
npm run build
# publish the dist/ folder (e.g. with the gh-pages package or GitHub Actions)
```

## What's inside

| File | What it does |
| --- | --- |
| `src/App.jsx` | App shell (sidebar, mobile bottom nav, top bar, Cmd+K command palette, light/dark theme, toasts with undo) + all views: Dashboard, Library, Shelves, Stats, Goals, Discover, Settings & Pro, book detail drawer |
| `src/hooks/useBooks.js` | **The data layer.** Books + reading sessions + settings, all actions (add/edit/status/delete/restore/log pages/goals/clear sample), versioned + corruption-proof `localStorage` persistence |
| `src/components/BookCover.jsx` | Distinct generated typographic covers (12 palettes × motifs) — every book looks different, zero image requests |
| `src/components/BookForm.jsx` | Add/Edit book form with inline validation + cover preview; log-pages form |
| `src/components/ui.jsx` | Stars, progress bar/ring, weekly chart, reading heatmap, modal |
| `src/lib/books.js` | Status labels + date/streak/progress helpers |
| `src/data/sampleBooks.js` | The deletable sample library + Discover suggestions |
| `src/index.css` | Design system: ivory/ink palette, amber accent, Fraunces serif + Inter, light & dark themes, focus states, reduced-motion support |
| `index.html` | Title, meta description, favicon |
| `public/favicon.svg` | Book-mark favicon |

## Features

- **Dashboard** — Continue Reading hero with progress ring, stat cards,
  weekly pages chart, yearly goal ring, streak + daily goal
- **Library** — cover grid / list toggle, search, filter by status & shelf, sort
- **Book detail drawer** — star rating, progress slider (current/total page),
  notes, status actions, edit, delete **with undo**
- **Log pages** — quick amounts or custom pages/minutes; updates progress,
  streak and every stat; finishing a book celebrates + prompts a rating
- **Shelves** — group books your way (Growth, Evening reads, Craft…)
- **Stats** — totals, average rating, best streak, 14-week reading heatmap
- **Goals** — yearly book goal + daily page goal, streak milestones
- **Discover** — curated suggestions, one click to Want to read
- **Settings & Pro** — theme, plan switcher with Free vs Pro comparison,
  remove sample library, export your data
- **Cmd+K** command palette, keyboard-accessible, responsive (sidebar →
  bottom nav), light/dark themes

## What changed vs the original project

Bugs from the original, fixed:

1. **Split dependencies** — Tailwind/DaisyUI lived in a second `package.json`
   at the repo root. Now there is exactly **one** `package.json` with
   everything (`react`, `react-dom`, `vite`, `@vitejs/plugin-react`,
   `tailwindcss`, `@tailwindcss/vite`, `lucide-react`). DaisyUI is gone —
   the premium look is custom CSS variables + Tailwind utilities.
2. **Same hotlinked stock cover on every book** → generated typographic
   covers, unique per book, no external requests (`BookCover.jsx`).
3. **Silent validation** (empty title/author did nothing) → inline error
   messages under each field, `aria-invalid`, focusable alerts.
4. **Status select mismatch** (state started empty, UI showed "Want to
   read") → form initialises to `"wishlist"` and the select is fully controlled.
5. **Re-Read went to Wishlist** → re-reading moves the book to **Reading**
   and restarts it at page 0 (`setStatus` in `useBooks.js`).
6. **Delete with no undo** → toast with an **Undo** button that restores the book.
7. **No empty state** → designed empty states with a clear next action
   (empty library, no search results, empty shelf…).
8. **Unguarded `JSON.parse(localStorage)`** (corrupt data = crashed app) →
   versioned key (`book-tracker-premium:v1`), shape validation, try/catch
   recovery in `useBooks.js`.
9. **Accessibility** — labels on every input, `aria-label`s on icon buttons,
   cover `role="img"` + `aria-label`, one `<h1>` per view, visible focus
   rings, `prefers-reduced-motion` support, good contrast in both themes.
10. **Duplicated stats** (Header + Infobar) → stats live once, on the Dashboard.
11. **"Book Tilte.." typo** → gone; real placeholders everywhere.
12. **Favicon + meta description** → added (`public/favicon.svg`, `index.html`).

Structure mapping (original → premium):

- `hooks/useBooks.js` → `src/hooks/useBooks.js` (same idea, full data model)
- `components/Header` + `Infobar` → sidebar/top bar + Dashboard stat cards in `App.jsx`
- `components/Input` → `src/components/BookForm.jsx` (modal, validated)
- `components/Booklist` → Library cover grid + book detail drawer in `App.jsx`

## Going SaaS from here

This is the complete frontend. The seam for the backend is
`src/hooks/useBooks.js`: keep its return shape (`{ books, sessions, settings,
actions }`) and swap the `localStorage` load/save for **Supabase** (auth +
Postgres + row-level security). Suggested tables: `books` (shared catalogue),
`user_books` (per-user status/progress/rating/notes/shelf), `reading_sessions`
(streaks/stats), `profiles` (goals/plan). No component changes needed.
Then: Google login, add-book-by-search (Google Books / Open Library API for
real covers + metadata), Goodreads import, and Stripe for Pro.

## Verification

This exact code was verified before packaging: `npm install` followed by
`npm run build` completes successfully (Vite production build, no errors).
The UI matches the interactive premium prototype it was exported from.
