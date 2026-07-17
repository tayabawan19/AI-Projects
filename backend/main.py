from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from chat_manager import ChatManager

app = FastAPI(title="Tayyab's AI Assistant API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===== SESSION CACHE =====
# Keeps one ChatManager per username in memory so we don't reload
# from MongoDB on every single request.
chat_sessions = {}

def get_chat(username: str) -> ChatManager:
    if username not in chat_sessions:
        chat_sessions[username] = ChatManager(username=username)
    return chat_sessions[username]


# ===== REQUEST SHAPES =====
class ChatRequest(BaseModel):
    username: str
    message: str

class ModeRequest(BaseModel):
    username: str
    mode: str


# ===== ROUTES =====

@app.get("/")
def root():
    return {"status": "online", "service": "AI Assistant API"}


@app.get("/history")
def get_history(username: str):
    chat = get_chat(username)
    return {
        "mode": chat.mode,
        "messages": chat.messages
    }


@app.post("/chat")
def send_message(request: ChatRequest):
    if not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    chat = get_chat(request.username)
    ai_reply = chat.get_ai_response(request.message)
    return {
        "reply": ai_reply,
        "mode": chat.mode
    }


@app.post("/mode")
def set_mode(request: ModeRequest):
    valid_modes = ["tutor", "casual", "code"]
    if request.mode not in valid_modes:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid mode. Choose from: {', '.join(valid_modes)}"
        )
    chat = get_chat(request.username)
    chat.set_mode(request.mode)
    return {"mode": chat.mode}


@app.delete("/history")
def clear_history(username: str):
    chat = get_chat(username)
    chat.clear_history()
    return {"status": "cleared"}