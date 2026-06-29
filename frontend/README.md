# NNRG Frontend — React 19 + Vite + Tailwind

See the root `README.md` for the full project overview. This file covers frontend-specific details only.

## Setup

```bash
npm install
npm run dev      # http://localhost:5173, proxies /api to http://localhost:8000
npm run build    # production build to dist/
npm run preview  # preview the production build locally
```

## Environment variables

Create a `.env` file (or `.env.local`) if you need to point at a non-default backend URL:

```
VITE_API_URL=http://localhost:8000
```

If unset, the app calls `/api/*`, which the Vite dev server proxies to `http://localhost:8000` (see
`vite.config.js`). For a static production deploy, either set `VITE_API_URL` to your real backend domain at
build time, or configure your static host to proxy `/api/*` itself.

## Structure

- `src/pages/` — one file per route (Home, About, Admissions, Departments, Courses, Faculty, Placements,
  Training & Placement, Gallery, Events, News, Notices, Examination Cell, Academic Calendar, Library,
  Hostel, Transport, Research, IQAC, NAAC, NBA, Contact, Downloads, Student Services)
- `src/pages/admin/` — admin login + dashboard (separate from the public site's layout/nav)
- `src/components/chatbot/` — the floating AI assistant: `ChatWidget`, `MessageBubble`, `ChatMarkdown`
  (lightweight markdown renderer), `SourceCitations`, `SuggestedQuestions`, `TypingIndicator`
- `src/components/admin/` — `UploadPanel`, `DocumentsPanel`, `ReindexPanel`, `StatusPanel`
- `src/components/layout/` — `Navbar`, `Footer`
- `src/components/ui/` — shared primitives: `PageHero`, `Section`, `DataTable`, `PlaceholderNotice`, `StatCard`
- `src/data/siteContent.json` — structured site content, generated from the NNRG documentation; same data
  also lives in `backend/data/knowledge_base/site_content.json` for the RAG index
- `src/context/` — `ThemeContext` (dark/light mode), `AdminAuthContext` (in-memory admin session)
- `src/utils/api.js` — typed fetch wrappers for every backend endpoint, including SSE-style streaming chat

## Chatbot UI features

- Floating launcher button, bottom-right, with open/close animation
- Streaming responses (token-by-token, via `/chat/stream`)
- Lightweight markdown rendering (bold, italic, inline code, lists) without a heavy markdown dependency
- Expandable source citations with similarity scores
- Copy-to-clipboard on assistant messages
- Clear chat button
- Suggested starter questions shown until the first message is sent
- Dark/light mode toggle inside the widget, synced with the site-wide theme
- Backend connectivity indicator (Online / Backend unreachable / Connecting)
- Graceful fallback message if the backend is unreachable

## Admin dashboard

Visit `/admin`. Requires the `ADMIN_API_KEY` configured in the backend's `.env`. The key is kept in memory
only (not localStorage) for the browser session. Four tabs: Documents (list/delete), Upload (drag-and-drop),
Reindex (re-embed or full rebuild), Status & Usage (system health + chatbot usage stats).

## Design notes

The visual design uses a maroon/gold pairing (`brand-*` / `gold-*` in `tailwind.config.js`) instead of a
generic blue SaaS palette, paired with a serif display font (Fraunces) for headings and Inter for body text —
a deliberate choice to read as a real institution rather than a templated dashboard. All pages support dark
mode via Tailwind's `dark:` variant, toggled through `ThemeContext`.
