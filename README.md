# Beyond Lines Mini App

Telegram Mini App for the "Beyond Lines" universe.

## Structure

- `apps/web`: React + Vite frontend for the feed, puzzles, analysis system, and architect tools.
- `apps/api`: FastAPI backend for Telegram verification, stories, unlock logic, presence, and admin actions.

## Local Run

### API

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r apps/api/requirements.txt
uvicorn app.main:app --reload --app-dir apps/api
```

### Web

```powershell
cmd /c npm --prefix apps/web install
cmd /c npm --prefix apps/web run dev
```

## Recommended Deployment

- Frontend: Vercel
- API: Railway
- Database: Supabase Postgres

## Deploy The Web On Vercel

1. Push the repository to GitHub.
2. Create a new Vercel project.
3. Set the project root to `apps/web`.
4. Add the environment variable from `apps/web/.env.production.example`:

```env
VITE_API_URL=https://your-api-domain.up.railway.app
```

5. Deploy.

`apps/web/vercel.json` already includes a SPA rewrite so deep links keep working.

## Deploy The API On Railway

1. Create a new Railway project from the same repository.
2. Set the service root directory to `apps/api`.
3. Railway will detect `apps/api/Dockerfile` and run the API on `$PORT`.
4. Add the environment variables from `apps/api/.env.production.example`.
5. Set the public domain and verify the health endpoint:

```text
https://your-api-domain.up.railway.app/api/health
```

## Production Environment Variables

### Frontend

```env
VITE_API_URL=https://your-api-domain.up.railway.app
```

### API

```env
APP_NAME=Beyond Lines API
APP_ENV=production
DATABASE_URL=postgresql+psycopg://postgres:password@db.host:5432/beyond_lines
TELEGRAM_BOT_TOKEN=put-real-bot-token-here
TELEGRAM_CHANNEL_ID=@beyondlines008
TELEGRAM_MINI_APP_URL=https://your-mini-app-domain.vercel.app
ADMIN_USER_IDS=10001,10002
ARCHITECT_STATUSES=administrator,creator
ALLOW_DEV_ADMIN=false
ALLOWED_ORIGINS=https://your-mini-app-domain.vercel.app
```

## Connect Telegram Mini App

1. Deploy frontend and backend first.
2. In BotFather, open your bot settings.
3. Set the Mini App URL to your Vercel domain.
4. Make sure `TELEGRAM_MINI_APP_URL` in Railway matches that same public URL.
5. Add your Telegram user ID to `ADMIN_USER_IDS` if you want a direct admin override in production.
6. Keep `ALLOW_DEV_ADMIN=false` in production.

## Notes

- Do not use SQLite in production on Railway. Use Postgres.
- The backend now includes `psycopg[binary]` for Postgres connections.
- If you use a custom domain on Vercel, update `ALLOWED_ORIGINS` and `TELEGRAM_MINI_APP_URL` to that final domain.
