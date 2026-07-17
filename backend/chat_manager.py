import os
from datetime import datetime
from dotenv import load_dotenv
from groq import Groq
from pymongo import MongoClient

# ===== SETUP =====
load_dotenv()

groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))

mongo_client = MongoClient(os.getenv("MONGO_URI"))
db = mongo_client["ai_assistant"]
sessions_collection = db["sessions"]


class ChatManager:
    """
    Same core logic as the CLI version (day14.py), but instead of
    saving/loading a JSON file, it reads and writes a document in MongoDB.
    """

    def __init__(self, username):
        self.username = username
        self.messages = []
        self.mode = "casual"
        self.load_history()

    def load_history(self):
        try:
            session = sessions_collection.find_one({"username": self.username})
            if session:
                self.messages = session.get("messages", [])
                self.mode = session.get("mode", "casual")
                print(f"✅ Loaded {len(self.messages)} messages for {self.username} (mode: {self.mode})")
            else:
                print(f"🆕 No previous session for {self.username}. Starting fresh!")
        except Exception as e:
            print(f"❌ Error loading history from MongoDB: {e}")

    def save_history(self):
        try:
            sessions_collection.update_one(
                {"username": self.username},
                {
                    "$set": {
                        "username": self.username,
                        "mode": self.mode,
                        "last_updated": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                        "messages": self.messages,
                    }
                },
                upsert=True,  # creates the document if it doesn't exist yet
            )
        except Exception as e:
            print(f"❌ Error saving history to MongoDB: {e}")

    def clear_history(self):
        self.messages = []
        self.save_history()

    def add_message(self, role, content):
        self.messages.append({
            "role": role,
            "content": content,
            "timestamp": datetime.now().strftime("%H:%M:%S")
        })

    def get_system_prompt(self):
        prompts = {
            "tutor": "You are a patient, encouraging tutor. Explain concepts simply using real-world examples. Keep answers under 4 sentences unless asked for more detail.",
            "casual": "You are a friendly, casual assistant. Talk like a supportive friend, keep it relaxed and short.",
            "code": "You are a strict senior software engineer. Only give clean, correct code with minimal explanation unless asked to elaborate."
        }
        return prompts.get(self.mode, prompts["casual"])

    def set_mode(self, new_mode):
        valid_modes = ["tutor", "casual", "code"]
        if new_mode in valid_modes:
            self.mode = new_mode
            self.save_history()  # persist the mode switch immediately

    def get_ai_response(self, user_input):
        self.add_message("user", user_input)

        api_messages = [{"role": "system", "content": self.get_system_prompt()}]
        api_messages += [
            {"role": m["role"], "content": m["content"]}
            for m in self.messages
        ]

        try:
            response = groq_client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=api_messages
            )
            ai_reply = response.choices[0].message.content
            self.add_message("assistant", ai_reply)
            self.save_history()  # persist after every exchange
            return ai_reply

        except Exception as e:
            print(f"❌ Error getting AI response: {e}")
            return "Sorry, something went wrong on my end!"
