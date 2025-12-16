# Movie Web Server (local scaffold)

This folder contains a minimal Express + Prisma server used as an example backend for the Movie Web app.

Quick start (SQLite demo)

1. Copy example env and install deps:

```powershell
cd server
copy .env.example .env
npm install
```

2. Update `.env`:
- `EXTERNAL_API_KEY` set to your TMDB API key (Bearer token or API key — the code expects a bearer string or uses `Bearer <KEY>`)
- `JWT_SECRET` set to a strong secret

3. Run migrations and seed (creates SQLite `dev.db`):

```powershell
npm run migrate
npm run seed
```

4. Start server:

```powershell
npm run dev
```

5. Endpoints
- `POST /api/auth/register` { name, email, password }
- `POST /api/auth/login` { email, password }
- `GET /api/movies/:tmdbId` -> returns cached movie or fetches from external API and caches it
- `POST /api/movies/:tmdbId/favorite` (requires Authorization: Bearer <token>) toggles favorite

Notes
- This scaffold uses SQLite for easy local testing. For production, change `prisma/schema.prisma` datasource to `postgresql` and set `DATABASE_URL`.
- The server keeps the external API key in `.env` and never exposes it to the frontend.
