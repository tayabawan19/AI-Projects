# AI Assistant — Web Version

A full-stack version of the CLI chatbot built during my AI Engineering Journey
(Day 14). Same `ChatManager` logic, now wrapped in a FastAPI backend with a
React chat UI, using MongoDB instead of local JSON files for persistence.

Part of [tayab.me](https://tayab.me)'s Build Log.

## Stack

- **Backend:** FastAPI, Groq (Llama 3.3 70B), MongoDB Atlas
- **Frontend:** React (Vite), no external UI libraries — hand-styled

## Structure

```
AI-Assistant-Web/
├── backend/
│   ├── main.py           # FastAPI routes
│   ├── chat_manager.py   # Core chat logic + MongoDB persistence
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/App.jsx       # Full chat UI
    └── SETUP.md
```

## Running Locally

**Backend:**
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env   # then fill in your real keys
uvicorn main:app --reload
```
Runs at `http://localhost:8000`

**Frontend:**
See `frontend/SETUP.md` for full Vite setup instructions.

## Features

- Real LLM responses via Groq (free, fast inference)
- 3 personality modes: casual, tutor, code
- Persistent chat history stored in MongoDB
- Mode switching mid-conversation
- Clean dark terminal-inspired UI matching the tayab.me build log aesthetic

## Deployment

Backend deploys to Render (same pattern as ZenPay-backend and
PaceTrack-backend). Frontend can be deployed separately or embedded as a
page within the main portfolio.
