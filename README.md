# Kanban ToDo Dashboard

A Next.js App Router + JavaScript/JSX Kanban board with Railway-hosted json-server API, React Query caching/mutations, Material UI layout, and drag-and-drop task movement.

## Prerequisites

- Node.js 22+ (tested with `v22.13.1`)
- npm 10+

## Setup

```bash
npm install
```

## Run frontend locally

```bash
npm run dev
```

The app runs at `http://localhost:3000`.

Create `.env.local` first:

```bash
NEXT_PUBLIC_API_BASE_URL=https://kabnan-mindluster-v21-production.up.railway.app
```

## Run tests

```bash
npm run test
```

## Feature Mapping

| Requirement                         | Implemented                                                           |
| ----------------------------------- | --------------------------------------------------------------------- |
| Next.js App Router + JavaScript/JSX | `app/` router and JavaScript project setup                            |
| Material UI layout/components       | Top bar, board columns, dialogs, cards, responsive grid               |
| React Query architecture            | `useInfiniteTasks`, `useCreateTask`, `useUpdateTask`, `useDeleteTask` |
| Railway json-server backend         | `db.json` served by Railway (`npm run api:railway`)                   |
| CRUD                                | Add/Edit/Delete task dialogs and mutations                            |
| Drag and drop                       | `@dnd-kit` with cross-column move + same-column reorder               |
| Optimistic updates                  | Create/Delete/Update (including drag-drop column/order changes)       |
| Search                              | Global search using `q` parameter (title + description full text)     |
| Pagination per column               | Per-column `Load more` with React Query infinite query                |

## API Details

- Base URL: `NEXT_PUBLIC_API_BASE_URL`
- Endpoint: `GET /tasks`
- Column filter: `?column=backlog`
- Search: `&q=searchTerm`
- Pagination: `&_page=1&_limit=10`
- Sorting: `&_sort=order&_order=asc`

## Deployment (Railway Backend + Vercel Frontend)

### Deploy backend to Railway (json-server)

This project keeps the backend as `json-server` and serves `db.json` on Railway.

**Railway service configuration (backend-only service):**

- **Install:** default Railway install step (`npm ci`)
- **Build Command:** `echo "skip api build"`
- **Start Command:** `npm run api:railway`

**Notes**

- Railway injects `PORT`; `api:railway` binds `0.0.0.0:$PORT`.
- Use the generated Railway public URL as the frontend API base URL (e.g. `https://your-service.up.railway.app`).

### Deploy frontend to Vercel

1. Import the same repo into Vercel.
2. Add env var in Vercel:
3. `NEXT_PUBLIC_API_BASE_URL=https://kabnan-mindluster-v21-production.up.railway.app`
4. Deploy.

### Railway data note

1. Without a persistent volume, Railway service filesystem can reset on restart/redeploy.
2. `db.json` demo data may reset after restart/redeploy in that setup.
