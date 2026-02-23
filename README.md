# Kanban ToDo Dashboard

A Next.js App Router + JavaScript/JSX Kanban board with local json-server API, React Query caching/mutations, Material UI layout, and drag-and-drop task movement.

## Prerequisites

- Node.js 22+ (tested with `v22.13.1`)
- npm 10+

## Setup

```bash
npm install
```

## Run API only

```bash
npm run api
```

The mock API is served at `http://localhost:4000/tasks` from `db.json`.

## Run app only

```bash
npm run dev
```

The app runs at `http://localhost:3000`.

## Run app + API together

```bash
npm run dev:all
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
| Local mock API with json-server     | `db.json` + `npm run api` at port `4000`                              |
| CRUD                                | Add/Edit/Delete task dialogs and mutations                            |
| Drag and drop                       | `@dnd-kit` with cross-column move + same-column reorder               |
| Optimistic updates                  | Create/Delete/Update (including drag-drop column/order changes)       |
| Search                              | Global search using `q` parameter (title + description full text)     |
| Pagination per column               | Per-column `Load more` with React Query infinite query                |

## API Details

- Base URL: `http://localhost:4000`
- Endpoint: `GET /tasks`
- Column filter: `?column=backlog`
- Search: `&q=searchTerm`
- Pagination: `&_page=1&_limit=10`
- Sorting: `&_sort=order&_order=asc`

## Deployment (Railway Backend + Vercel Frontend)

### Local mode (unchanged)

1. `npm run api` runs json-server at `http://localhost:4000`.
2. `npm run dev` runs Next.js at `http://localhost:3000`.
3. `npm run dev:all` runs both.

### Deploy backend to Railway (json-server)

This project keeps the mock backend as `json-server` with the same `db.json`-based behavior used locally.

**Railway service configuration (backend-only service):**

- **Install:** default Railway install step (`npm ci`)
- **Build Command:** `echo "skip api build"`
- **Start Command:** `npm run api:railway`

**Notes**

- Railway injects `PORT`; the server binds to `0.0.0.0:$PORT` via the `api:railway` script.
- Use the generated Railway public URL as the frontend API base URL (e.g. `https://your-service.up.railway.app`).

### Deploy frontend to Vercel

1. Import the same repo into Vercel.
2. Add env var in Vercel:
3. `NEXT_PUBLIC_API_BASE_URL=https://<your-railway-service>.up.railway.app`
4. Deploy.

### Railway data note

1. Without a persistent volume, Railway service filesystem can reset on restart/redeploy.
2. `db.json` demo data may reset after restart/redeploy in that setup.
