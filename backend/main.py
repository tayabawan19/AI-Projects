from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from chat_manager import ChatManager

app = FastAPI(title="Tayyab's AI Assistant API")

# ===== CORS =====
# Lets your React frontend (running on a different port/domain) talk to this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this to your actual frontend URL before going live
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===== ONE SHARED CHAT MANAGER =====
# In a real multi-user app, you'd create one per logged-in user.
# For now, one shared assistant for your portfolio demo.
chat = ChatManager(username="Tayyab")


# ===== REQUEST/RESPONSE SHAPES =====
class ChatRequest(BaseModel):
    message: str


class ModeRequest(BaseModel):
    mode: str


# ===== ROUTES =====

@app.get("/")
def root():
    return {"status": "online", "service": "AI Assistant API"}


@app.get("/history")
def get_history():
    """Return the full saved conversation + current mode."""
    return {
        "mode": chat.mode,
        "messages": chat.messages
    }


@app.post("/chat")
def send_message(request: ChatRequest):
    """Send a user message, get back the AI's reply."""
    if not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    ai_reply = chat.get_ai_response(request.message)
    return {
        "reply": ai_reply,
        "mode": chat.mode
    }


@app.post("/mode")
def set_mode(request: ModeRequest):
    """Switch the assistant's personality mode."""
    valid_modes = ["tutor", "casual", "code"]
    if request.mode not in valid_modes:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid mode. Choose from: {', '.join(valid_modes)}"
        )
    chat.set_mode(request.mode)
    return {"mode": chat.mode}


@app.delete("/history")
def clear_history():
    """Wipe the conversation and start fresh."""
    chat.clear_history()
    return {"status": "cleared"}
