# FlowBoard

> A Trello-clone built for a 1-day engineering sprint. Crisp Linear/Notion aesthetic with full drag-and-drop, localStorage persistence, and an AI-powered board summary via Gemini 2.5 Flash.

## ✨ Features

| Feature | Detail |
|---|---|
| **Multi-board workspace** | Switch, create (with accent color), rename, delete boards |
| **Full CRUD** | Lists & cards — inline rename, quick-add, detail modal |
| **Drag & Drop** | Cards (cross-list), columns (horizontal) via `@hello-pangea/dnd` |
| **Live Search & Filter** | Filter by keyword, High priority, or Overdue in the top bar |
| **Due-date cues** | Overdue cards get a soft red left-border and timestamp |
| **AI Board Summary** | Slide-over drawer — health status, exec summary, bottlenecks, next steps |
| **Demo Reset** | One-click restore to realistic seed data |
| **Persistence** | Versioned `localStorage` repository (`flowboard_state_v1`) |

## 🗂 Project Structure

```
flowboard/
├── api/
│   └── summarize.js          # Vercel serverless Gemini proxy
├── src/
│   ├── components/           # UI components
│   ├── data/seedData.js      # Pre-seeded boards
│   ├── hooks/useBoardStore.js # useReducer state + localStorage sync
│   ├── services/             # storage.js + aiService.js
│   ├── utils/dateUtils.js    # Overdue / date helpers
│   ├── App.jsx
│   └── main.jsx
└── vercel.json
```

## 🚀 Getting Started

### 1. Install

```bash
pnpm install
# or: npm install
```

### 2. Configure AI (optional)

Copy `.env.example` to `.env` and add your Gemini API key:

```
GEMINI_API_KEY=your_gemini_api_key_here
```

Get a free key at [aistudio.google.com](https://aistudio.google.com).

### 3. Run locally

```bash
pnpm dev
```

The app opens at `http://localhost:5173`.

> **Note:** The AI Summary requires the serverless function. Run locally with the [Vercel CLI](https://vercel.com/docs/cli):
> ```bash
> npm i -g vercel
> vercel dev
> ```
> This starts both the Vite frontend and the `/api/summarize` serverless route together.

### 4. Deploy to Vercel

```bash
vercel --prod
```

Add `GEMINI_API_KEY` in your Vercel project's Environment Variables settings.

## 🏗 Architecture Notes

### UI & State Layer
`useBoardStore` wraps a single `useReducer` with actions: `MOVE_CARD`, `REORDER_LIST`, `UPDATE_CARD`, `CREATE_BOARD`, `DELETE_LIST`, etc. Pure functions make undo/redo and testing straightforward.

### Storage Repository Layer
All `localStorage` reads/writes are behind `src/services/storage.js` with key `flowboard_state_v1`, JSON validation, and automatic fallback to seed data. Swapping to Supabase/Postgres only requires touching this one file.

### Serverless AI Proxy
The browser never touches your API key. The client sends a stripped board snapshot to `POST /api/summarize`. The Vercel function injects the secret key and calls Gemini with a strict JSON schema, returning structured insights.

## 🔮 What I'd improve next

- **Normalized state + fractional indexing (LexoRank)** for large multi-user boards
- **Optimistic updates + Supabase real-time** to replace localStorage
- **Undo/Redo** — the pure reducer already makes this trivial to add
- **Card activity log** — timestamped edits per card
- **Keyboard shortcuts** — `n` for new card, `b` for new board, `/` to focus search
