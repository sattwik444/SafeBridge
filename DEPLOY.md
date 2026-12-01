# SafeBridge — Cloud Deployment Guide

## Run Locally (Immediate Testing)
```powershell
cd C:\Users\SATTWIK\.gemini\antigravity\scratch\safebridge
uvicorn main:app --reload --port 8000
```
- Local URL: `http://127.0.0.1:8000`
- Dual-Screen Demo: `http://127.0.0.1:8000/?demo=dual`
- User-only device view: `http://127.0.0.1:8000/?demo=user`
- Manager-only device view: `http://127.0.0.1:8000/?demo=manager`

Without `DATABASE_URL`, the app automatically stores cases, repeat-person history, and chat messages in local `safebridge.db` (SQLite). Without `GEMINI_API_KEY` or `GROQ_API_KEY`, `/api/chat` uses a safe trauma-informed prototype fallback.

---

## Option A — Vercel + Neon Postgres + Gemini (Recommended)
1. Push this folder to a free GitHub repository.
2. Create a free PostgreSQL database at [neon.tech](https://neon.tech) and copy `DATABASE_URL`.
3. Create a free Gemini API key at [aistudio.google.com](https://aistudio.google.com) (`GEMINI_API_KEY`).
4. Import the GitHub repo in [vercel.com](https://vercel.com), add Environment Variables `DATABASE_URL` and `GEMINI_API_KEY`, and deploy.
5. Share `https://your-app.vercel.app/?demo=user` with friends and open `https://your-app.vercel.app/?demo=manager` on your own screen to watch requests arrive live.

---

## Option B — Render + Neon Postgres + Gemini
1. Push this folder to GitHub (`render.yaml` is included).
2. Create a Web Service on [render.com](https://render.com) (Build: `pip install -r requirements.txt`, Start: `uvicorn main:app --host 0.0.0.0 --port $PORT`).
3. Set `DATABASE_URL` and `GEMINI_API_KEY` (or `GROQ_API_KEY`) in Render Environment Variables.
