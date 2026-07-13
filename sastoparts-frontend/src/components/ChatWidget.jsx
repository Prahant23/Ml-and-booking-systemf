import { useEffect, useRef, useState } from "react";
import { FaComments } from "react-icons/fa";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = input;

    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        { role: "bot", text: data.reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: "Server error" },
      ]);
    }

    setLoading(false);
  };

  return (
    <>
      {/* FLOAT BUTTON */}
      <div style={styles.fab} onClick={() => setOpen(!open)}>
        <FaComments size={22} />
      </div>

      {/* CHAT WINDOW */}
      {open && (
        <div style={styles.box}>
          {/* HEADER */}
          <div style={styles.header}>
            SastoParts AI
            <span onClick={() => setOpen(false)} style={styles.close}>
              ✖
            </span>
          </div>

          {/* MESSAGES */}
          <div style={styles.chat}>
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  ...styles.msg,
                  alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                  backgroundColor: m.role === "user" ? "#5BC0BE" : "#eee",
                  color: m.role === "user" ? "white" : "black",
                }}
              >
                {m.text}
              </div>
            ))}

            {loading && <div style={styles.typing}>Thinking...</div>}
            <div ref={chatEndRef} />
          </div>

          {/* INPUT */}
          <div style={styles.inputBox}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Ask about parts..."
              style={styles.input}
            />
            <button onClick={sendMessage} style={styles.btn}>
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/* STYLES */
const styles = {
  fab: {
    position: "fixed",
    bottom: "20px",
    right: "20px",
    background: "#5BC0BE",
    color: "white",
    width: "55px",
    height: "55px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
    zIndex: 9999,
  },

  box: {
    position: "fixed",
    bottom: "90px",
    right: "20px",
    width: "320px",
    height: "420px",
    background: "white",
    borderRadius: "12px",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 5px 20px rgba(0,0,0,0.2)",
    zIndex: 9999,
  },

  header: {
    padding: "10px",
    background: "#0f172a",
    color: "white",
    display: "flex",
    justifyContent: "space-between",
  },

  close: {
    cursor: "pointer",
  },

  chat: {
    flex: 1,
    padding: "10px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  msg: {
    padding: "8px 12px",
    borderRadius: "15px",
    maxWidth: "75%",
  },

  inputBox: {
    display: "flex",
    padding: "8px",
    borderTop: "1px solid #ddd",
  },

  input: {
    flex: 1,
    padding: "8px",
    borderRadius: "20px",
    border: "1px solid #ccc",
  },

  btn: {
    marginLeft: "8px",
    background: "#5BC0BE",
    border: "none",
    color: "white",
    padding: "8px 12px",
    borderRadius: "20px",
    cursor: "pointer",
  },

  typing: {
    fontSize: "12px",
    color: "gray",
  },
};