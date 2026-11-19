# H-Interconnect — Full-stack Sandbox Prototype

A non-custodial, simulated financial connectivity gateway. This repository is a development prototype:
- No real funds are moved.
- No live bank/PSP integrations are configured.
- Seed transactions and institutions are illustrative.
- Do not use real customer or financial data.

## Architecture
- `frontend/`: Next.js App Router + TypeScript + Tailwind CSS.
- `backend/`: FastAPI + SQLAlchemy + PostgreSQL (SQLite is used by default for easy local startup).
- `docker-compose.yml`: optional PostgreSQL service.

## Requirements
- Node.js 20.9+ (Node 24 is suitable)
- Python 3.11+
- Git

## Run locally (Windows CMD)

### 1. Backend
Open CMD in the extracted `h-interconnect` folder:

```cmd
cd backend
py -3 -m venv .venv
.venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

API docs: http://127.0.0.1:8000/docs

### 2. Frontend
Open a second CMD window in the extracted `h-interconnect` folder:

```cmd
cd frontend
copy .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000

The frontend expects the backend at `http://127.0.0.1:8000`. The backend CORS list includes localhost:3000.

## Database
For the quickest local start, the backend uses SQLite (`backend/hinterconnect.db`) by default.
For PostgreSQL:
1. Start PostgreSQL (or run `docker compose up -d db` from the project root).
2. Set `DATABASE_URL` in `backend/.env` to:
   `postgresql+psycopg://hic_user:change_this_password@localhost:5432/hinterconnect`
3. Restart the API.

## Deploy
### Backend on Render
- Create a new Web Service from the GitHub repository.
- Root Directory: `backend`
- Build Command: `pip install -r requirements.txt`
- Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Add environment variables from `backend/.env.example`.
- Set `DATABASE_URL` to a managed PostgreSQL connection string. For Render PostgreSQL, use the internal URL when the service and database are in the same region.
- Set `CORS_ORIGINS` to your deployed Vercel URL, e.g. `https://your-app.vercel.app`.

### Frontend on Vercel
- Import the same GitHub repository.
- Root Directory: `frontend`
- Framework: Next.js
- Add `NEXT_PUBLIC_API_URL` with your deployed backend URL, e.g. `https://your-api.onrender.com`.
- Deploy.

## Important production gaps
This is a sandbox foundation, not a production payment system. Before handling real transactions you need legal/regulatory review in Kenya, institutional agreements, threat modelling, independent security testing, robust secrets management, idempotency and replay protection, durable queues, observability, backups, disaster recovery, reconciliation controls, dispute processes, and independently verified settlement integrations. API acceptance is not proof of settlement.
