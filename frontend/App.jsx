import { useState, useEffect, useRef } from "react";

// Point this at your deployed backend URL once it's live on Render
const API_URL = "http://localhost:8000";

const MODES = [
  { id: "casual", label: "Casual", glyph: "◐", desc: "relaxed, short answers" },
  { id: "tutor", label: "Tutor", glyph: "◑", desc: "patient, explains simply" },
  { id: "code", label: "Code", glyph: "◉", desc: "strict, senior dev" },
];

export default function App() {
  const [messages, setMessages] = useState([]);
  const [mode, setMode] = useState("casual");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const scrollRef = useRef(null);

  // Load previous conversation on mount
  useEffect(() => {
    fetch(`${API_URL}/history`)
      .then((res) => res.json())
      .then((data) => {
        setMessages(data.messages || []);
        setMode(data.mode || "casual");
        setHistoryLoaded(true);
      })
      .catch(() => setHistoryLoaded(true));
  }, []);

  // Auto-scroll to newest message
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function handleSend() {
    const text = input.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: text, timestamp: now() }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply, timestamp: now() }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "⚠ Couldn't reach the backend. Is it running?", timestamp: now() },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleModeChange(newMode) {
    setMode(newMode);
    try {
      await fetch(`${API_URL}/mode`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: newMode }),
      });
    } catch (err) {
      // fail silently — UI already updated optimistically
    }
  }

  function now() {
    return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Header */}
        <header style={styles.header}>
          <div>
            <div style={styles.eyebrow}>TAYAB.ME &middot; BUILD LOG PROJECT</div>
            <h1 style={styles.title}>assistant.py</h1>
          </div>
          <div style={styles.statusDot}>
            <span style={{ ...styles.dot, background: historyLoaded ? "#00ff9d" : "#f59e0b" }} />
            {historyLoaded ? "connected" : "connecting…"}
          </div>
        </header>

        {/* Mode selector — the signature element */}
        <div style={styles.modeRail}>
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => handleModeChange(m.id)}
              style={{
                ...styles.modeBtn,
                borderColor: mode === m.id ? "#00ff9d" : "#1e1e2e",
                color: mode === m.id ? "#00ff9d" : "#64748b",
                background: mode === m.id ? "#00ff9d0f" : "transparent",
              }}
            >
              <span style={{ fontSize: "0.9rem" }}>{m.glyph}</span>
              <div style={{ textAlign: "left" }}>
                <div style={{ fontSize: "0.75rem", fontWeight: 700 }}>{m.label}</div>
                <div style={{ fontSize: "0.6rem", opacity: 0.7 }}>{m.desc}</div>
              </div>
            </button>
          ))}
        </div>

        {/* Chat log */}
        <div ref={scrollRef} style={styles.chatLog}>
          {messages.length === 0 && historyLoaded && (
            <div style={styles.emptyState}>
              <div style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>&gt;_</div>
              <div>No messages yet. Say something to start the session.</div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                ...styles.messageRow,
                justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
              }}
            >
              <div
                style={{
                  ...styles.bubble,
                  ...(msg.role === "user" ? styles.userBubble : styles.aiBubble),
                }}
              >
                <div style={styles.roleTag}>
                  {msg.role === "user" ? "you" : "assistant"}
                  <span style={styles.timestamp}> · {msg.timestamp}</span>
                </div>
                <div style={styles.bubbleText}>{msg.content}</div>
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ ...styles.messageRow, justifyContent: "flex-start" }}>
              <div style={{ ...styles.bubble, ...styles.aiBubble }}>
                <div style={styles.roleTag}>assistant</div>
                <div style={styles.typingDots}>
                  <span style={styles.typingDot} />
                  <span style={{ ...styles.typingDot, animationDelay: "0.15s" }} />
                  <span style={{ ...styles.typingDot, animationDelay: "0.3s" }} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input bar */}
        <div style={styles.inputBar}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Message in ${mode} mode…`}
            rows={1}
            style={styles.textarea}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            style={{
              ...styles.sendBtn,
              opacity: !input.trim() || loading ? 0.4 : 1,
              cursor: !input.trim() || loading ? "default" : "pointer",
            }}
          >
            send
          </button>
        </div>
      </div>

      <style>{`
        @keyframes typingBounce {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-4px); opacity: 1; }
        }
        textarea::placeholder { color: #475569; }
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-thumb { background: #1e1e2e; border-radius: 999px; }
      `}</style>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#0a0a0f",
    display: "flex",
    justifyContent: "center",
    padding: "2rem 1rem",
    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
    color: "#e2e8f0",
  },
  container: {
    width: "100%",
    maxWidth: "720px",
    display: "flex",
    flexDirection: "column",
    height: "88vh",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: "1rem",
  },
  eyebrow: {
    fontSize: "0.65rem",
    color: "#00ff9d",
    letterSpacing: "0.2em",
    marginBottom: "0.3rem",
  },
  title: {
    fontSize: "1.6rem",
    fontWeight: 800,
    margin: 0,
    color: "#e2e8f0",
  },
  statusDot: {
    display: "flex",
    alignItems: "center",
    gap: "0.4rem",
    fontSize: "0.7rem",
    color: "#64748b",
  },
  dot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    display: "inline-block",
  },
  modeRail: {
    display: "flex",
    gap: "0.5rem",
    marginBottom: "1rem",
  },
  modeBtn: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    padding: "0.5rem 0.75rem",
    borderRadius: "10px",
    border: "1px solid",
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  chatLog: {
    flex: 1,
    overflowY: "auto",
    background: "#111118",
    border: "1px solid #1e1e2e",
    borderRadius: "14px",
    padding: "1rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.7rem",
  },
  emptyState: {
    margin: "auto",
    textAlign: "center",
    color: "#334155",
    fontSize: "0.8rem",
  },
  messageRow: {
    display: "flex",
    width: "100%",
  },
  bubble: {
    maxWidth: "75%",
    padding: "0.6rem 0.85rem",
    borderRadius: "12px",
    fontSize: "0.85rem",
    lineHeight: 1.5,
  },
  userBubble: {
    background: "#00ff9d14",
    border: "1px solid #00ff9d33",
  },
  aiBubble: {
    background: "#1a1a24",
    border: "1px solid #1e1e2e",
  },
  roleTag: {
    fontSize: "0.6rem",
    color: "#475569",
    marginBottom: "0.25rem",
    textTransform: "uppercase",
    letterSpacing: "0.1em",
  },
  timestamp: {
    textTransform: "none",
    letterSpacing: 0,
  },
  bubbleText: {
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
  },
  typingDots: {
    display: "flex",
    gap: "4px",
    padding: "0.2rem 0",
  },
  typingDot: {
    width: "5px",
    height: "5px",
    borderRadius: "50%",
    background: "#00ff9d",
    animation: "typingBounce 1.2s infinite ease-in-out",
  },
  inputBar: {
    display: "flex",
    gap: "0.6rem",
    marginTop: "1rem",
  },
  textarea: {
    flex: 1,
    resize: "none",
    background: "#111118",
    border: "1px solid #1e1e2e",
    borderRadius: "10px",
    padding: "0.7rem 0.9rem",
    color: "#e2e8f0",
    fontFamily: "inherit",
    fontSize: "0.85rem",
    outline: "none",
  },
  sendBtn: {
    padding: "0 1.3rem",
    borderRadius: "10px",
    border: "1px solid #00ff9d",
    background: "#00ff9d14",
    color: "#00ff9d",
    fontFamily: "inherit",
    fontSize: "0.8rem",
    fontWeight: 700,
  },
};
