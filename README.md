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

| Requirement | Implemented |
| --- | --- |
| Next.js App Router + JavaScript/JSX | `app/` router and JavaScript project setup |
| Material UI layout/components | Top bar, board columns, dialogs, cards, responsive grid |
| React Query architecture | `useInfiniteTasks`, `useCreateTask`, `useUpdateTask`, `useDeleteTask` |
| Local mock API with json-server | `db.json` + `npm run api` at port `4000` |
| CRUD | Add/Edit/Delete task dialogs and mutations |
| Drag and drop | `@dnd-kit` with cross-column move + same-column reorder |
| Optimistic updates | Create/Delete/Update (including drag-drop column/order changes) |
| Search | Global search using `q` parameter (title + description full text) |
| Pagination per column | Per-column `Load more` with React Query infinite query |

## API Details

- Base URL: `http://localhost:4000`
- Endpoint: `GET /tasks`
- Column filter: `?column=backlog`
- Search: `&q=searchTerm`
- Pagination: `&_page=1&_limit=10`
- Sorting: `&_sort=order&_order=asc`

## Deployment (Render Backend + Vercel Frontend)

### Local mode (unchanged)

1. `npm run api` runs json-server at `http://localhost:4000`.
2. `npm run dev` runs Next.js at `http://localhost:3000`.
3. `npm run dev:all` runs both.

### Deploy backend to Render (json-server unchanged)

1. Create a Render Web Service from this repo.
2. Build Command: `npm install`
3. Start Command: `npm run api:render`
4. Render provides `PORT`; json-server will bind `0.0.0.0:$PORT`.
5. Use the generated Render URL (example: `https://mind-luster-api.onrender.com`).

### Deploy frontend to Vercel

1. Import the same repo into Vercel.
2. Add env var in Vercel:
3. `NEXT_PUBLIC_API_BASE_URL=https://mind-luster-api.onrender.com`
4. Deploy.

### Render Free tier note

1. Free Web Services can spin down on idle.
2. Local filesystem is ephemeral on free hosting.
3. `db.json` demo data may reset after restart/redeploy.
