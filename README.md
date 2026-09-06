# Duely Expiry Manager

Duely is a renewal and document-expiry management application. The repository contains a React/Vite frontend and a FastAPI backend with SQLAlchemy persistence, authentication, reminders, OCR, search, and AI-assisted features.

## Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, Recharts, Lucide React
- Backend: FastAPI, Uvicorn, SQLAlchemy, Pydantic
- Database: SQLite by default; MySQL is supported through `DUELY_DB_URL`
- OCR: Pillow and Tesseract.js/Python OCR integrations

## Prerequisites

- Node.js 18 or newer and npm
- Python 3.10 or newer
- MySQL 8 or newer only if using MySQL instead of the default SQLite database

## Quick Start

### 1. Install frontend dependencies

From the project root:

```powershell
npm install
```

### 2. Install backend dependencies

Create and activate a virtual environment, then install the pinned packages:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
```

On macOS or Linux, use:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements.txt
```

### 3. Start the backend

From the project root, with the virtual environment active:

```powershell
python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

The backend health endpoint is available at `http://127.0.0.1:8000/` and the interactive API documentation is at `http://127.0.0.1:8000/docs`.

### 4. Start the frontend

In a second terminal:

```powershell
npm run dev
```

Open `http://127.0.0.1:3000/` in a browser. Vite is configured to use port `3000` and opens the browser automatically.

## Database Configuration

Without configuration, the backend creates and uses `backend/duely.db` with SQLite.

To use MySQL, set `DUELY_DB_URL` before starting the backend. SQLAlchemy connection URLs use this format:

```text
mysql+pymysql://USER:PASSWORD@HOST:3306/DATABASE
```

PowerShell example:

```powershell
$env:DUELY_DB_URL = "mysql+pymysql://duely:password@127.0.0.1:3306/duely"
```

The backend creates its tables on startup. Make sure the database exists and the configured user has permission to create tables and indexes.

## Environment Variables

The backend has development defaults, so no `.env` file is required for a local first run. These variables can be set in the shell before launching Uvicorn:

| Variable | Default | Purpose |
| --- | --- | --- |
| `DUELY_DB_URL` | `sqlite:///backend/duely.db` | SQLAlchemy database URL |
| `DUELY_SECRET_KEY` | `duely-dev-secret-change-me` | Signs application access tokens; replace outside local development |
| `DUELY_TOKEN_TTL_SECONDS` | `604800` | Access-token lifetime |
| `DUELY_BACKEND_URL` | `http://localhost:8000` | Public backend base URL |
| `DUELY_FRONTEND_URL` | `http://localhost:5173` | Frontend base URL used by auth flows |
| `DUELY_GOOGLE_DEV_MODE` | `true` | Enables the local development Google-auth flow |
| `DUELY_GOOGLE_DEV_EMAIL` | `demo.user@duely.local` | Demo user email in development auth mode |
| `DUELY_GOOGLE_DEV_NAME` | `Demo User` | Demo user display name |
| `DUELY_GOOGLE_DEV_CODE` | `dev-google-auth` | Development auth callback code |
| `DUELY_GOOGLE_CLIENT_ID` | empty | Google OAuth client ID for real OAuth |
| `DUELY_GOOGLE_CLIENT_SECRET` | empty | Google OAuth client secret for real OAuth |
| `DUELY_GOOGLE_REDIRECT_URI` | `<backend URL>/api/auth/google/callback` | Google OAuth callback URL |

When real Google OAuth credentials are configured, register this redirect URI in Google Cloud:

```text
http://localhost:8000/api/auth/google/callback
```

For a local development walkthrough, see [`backend/google_oauth_setup.md`](backend/google_oauth_setup.md).

## Useful Commands

Build the frontend for production:

```powershell
npm run build
```

Preview the production frontend build:

```powershell
npm run preview
```

Run the backend Google-auth policy test:

```powershell
python -m pytest backend/test_google_auth_policy.py
```

## Project Layout

```text
.
├── backend/              FastAPI application, models, repositories, services, and tests
├── src/                  React application and UI components
├── index.html            Vite HTML entry point
├── package.json          Frontend scripts and dependencies
├── tailwind.config.js    Tailwind configuration
├── vite.config.ts        Vite configuration
└── tsconfig.json         TypeScript configuration
```

## Troubleshooting

- If port `3000` is busy, run `npm run dev -- --port 3001` and open the printed URL.
- If the frontend cannot reach the API, confirm the backend is running on port `8000` and that the browser origin is one of the CORS origins configured in `backend/main.py`.
- If MySQL connections fail, verify the database URL, credentials, database existence, and that MySQL is accepting TCP connections.
- The default development secret and demo authentication settings are for local use only. Set production values before deploying.
