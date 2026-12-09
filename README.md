# Portfolio Studio — Admin Portal

React + Tailwind CSS admin portal for managing your portfolio content:
**profile & photo, projects, skills, work experience, uploaded files**.
Data lives in Supabase Postgres and is served by your Express API at `https://api.hariharank.online`.

```
Admin portal (this app) ──► api.hariharank.online (Backend/) ──► Supabase Postgres
Portfolio site          ──► GET /api/portfolio (public, read-only)
```

## Features

- Password login (token signed by the server, 12 h expiry)
- Dashboard: stats, profile-strength meter, recently updated items, API status
- Profile: avatar upload (drag & drop, auto-resized), bio, contact, social links, resume PDF, "open to work" toggle, sticky save bar, `Ctrl+S`
- Projects: cover images, tech-stack chips, draft/published and featured toggles, search & filters, drag-to-reorder
- Skills: grouped by category, proficiency sliders, simpleicons.org icons, quick add (`React, Vite @Frontend`), drag-to-reorder
- Experience: timeline with logos, durations, key achievements, tech used, "currently working here"
- Media library: every upload with copy-link and delete
- API & Integration page: endpoint list, copy-paste React hook, live JSON preview

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
```

`.env` sets the API to use:

```
VITE_API_URL=https://api.hariharank.online
# or a local backend: VITE_API_URL=http://localhost:4000
```

> **Note (this PC):** Windows Application Control blocks freshly downloaded native `.node`
> binaries, so the project uses Vite 7 and overrides `rollup` with `@rollup/wasm-node`
> (see `overrides` in `package.json`). Keep that override.

## Backend setup (`H:\Projects\Backend`)

New files: `src/portfolio.js` (routes), `src/auth.js` (login/token), `src/schema.sql` (tables — created automatically on start).

Add to the server's `.env`:

```
ADMIN_PASSWORD=<long random password>
PUBLIC_URL=https://api.hariharank.online
# optional
ADMIN_JWT_SECRET=<another long random string>
CORS_ORIGINS=https://hariharank.online,https://admin.hariharank.online
```

Then rebuild/restart: `docker compose up -d --build`.

If nginx proxies the API, allow uploads up to 8 MB: `client_max_body_size 10m;`

## API

| Method | Path | Auth |
| --- | --- | --- |
| GET | `/api/portfolio` – profile + published projects + skills + experiences | public |
| GET | `/api/profile`, `/api/projects`, `/api/skills`, `/api/experiences` | public |
| GET | `/media/:id` | public |
| POST | `/api/auth/login` `{ password }` → `{ token, expiresAt }` | — |
| PUT | `/api/admin/profile` | Bearer |
| GET/POST | `/api/admin/{projects,skills,experiences}` | Bearer |
| PUT/DELETE | `/api/admin/{entity}/:id` | Bearer |
| PUT | `/api/admin/{entity}/reorder` `{ ids: [...] }` | Bearer |
| POST | `/api/admin/media` (raw file body, `Content-Type` = file type) → `{ url }` | Bearer |
| GET/DELETE | `/api/admin/media[/:id]`, GET `/api/admin/stats` | Bearer |

## Use it in the portfolio site

```js
const res = await fetch('https://api.hariharank.online/api/portfolio');
const { profile, projects, skills, experiences } = await res.json();
```

## Deploy the portal

`npm run build` → static files in `dist/`. Serve them like your portfolio (nginx with
`try_files $uri /index.html;`), e.g. at `admin.hariharank.online`.
