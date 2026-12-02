import { useEffect, useRef, useState } from "react";

const starters = [
  { icon: "✳", label: "오늘 뭐 입지?", prompt: "오늘 입을 데일리룩을 추천해 줘. 편하면서도 센스 있어 보이고 싶어." },
  { icon: "◒", label: "아이템 조합하기", prompt: "내 옷장에 있는 아이템을 조합하고 싶어. 어떤 정보부터 알려주면 돼?" },
  { icon: "↗", label: "새로운 스타일 찾기", prompt: "내 취향에 맞는 새로운 패션 스타일을 찾아보고 싶어. 질문해 줘." },
  { icon: "⌁", label: "컬러 매치", prompt: "옷 색깔 조합이 어려워. 실패 없는 컬러 매치 방법을 추천해 줘." }
];

const initialMessage = {
  role: "assistant",
  content: "안녕! 나는 F!T이야.\n네 옷장 속 아이템으로 새로운 조합을 찾고, 너다운 스타일을 발견하도록 도와줄게.\n\n오늘은 어떤 스타일 고민이 있어?"
};

function App() {
  const [messages, setMessages] = useState([initialMessage]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [messages, loading]);

  async function sendMessage(text = input) {
    const content = text.trim();
    if (!content || loading) return;
    const nextMessages = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.slice(1).map(({ role, content }) => ({ role, content }))
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "오류가 발생했어요.");
      setMessages([...nextMessages, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err.message || "서버에 연결할 수 없어요.");
    } finally {
      setLoading(false);
    }
  }

  function resetChat() {
    setMessages([initialMessage]);
    setError("");
    setInput("");
  }

  return (
    <main className="app-shell">
      <aside className="side-panel">
        <a className="wordmark" href="#" aria-label="F!T home">F<span>!</span>T<span className="wordmark-dot">.</span></a>
        <div className="side-copy">
          <p className="eyebrow">YOUR PERSONAL STYLE MATE</p>
          <h1>Dress like<br />you <em>mean it.</em></h1>
          <p className="side-description">옷을 더 잘 입는 방법보다<br />나답게 입는 방법을 찾아봐.</p>
        </div>
        <div className="side-bottom">
          <div className="orbit-mark"><span>F!</span></div>
          <p>FIND YOUR FIT<br />OWN YOUR STYLE</p>
          <span className="side-index">01 — 04</span>
        </div>
      </aside>

      <section className="chat-area">
        <header className="topbar">
          <div className="mobile-logo">F<span>!</span>T.</div>
          <div className="assistant-status"><span className="status-dot" /> F!T STYLIST <span className="status-divider">/</span> AI POWERED</div>
          <button className="reset-button" onClick={resetChat}>새 대화 <span>↗</span></button>
        </header>

        <div className="chat-content">
          <div className="intro-row">
            <div>
              <p className="eyebrow">STYLE STARTS WITH YOU</p>
              <h2>What’s your <em>fit</em> today?</h2>
            </div>
            <span className="intro-number">F!T — 001</span>
          </div>

          <div className="message-list">
            {messages.map((message, index) => (
              <div className={`message-row ${message.role}`} key={index}>
                {message.role === "assistant" && <div className="avatar">F!</div>}
                <div className="message-bubble">
                  {message.role === "assistant" && <span className="message-name">F!T STYLIST</span>}
                  <p>{message.content}</p>
                </div>
                {message.role === "user" && <span className="user-label">YOU</span>}
              </div>
            ))}
            {loading && (
              <div className="message-row assistant">
                <div className="avatar">F!</div>
                <div className="message-bubble typing"><span /><span /><span /></div>
              </div>
            )}
            {error && <div className="error-message">{error}</div>}
            <div ref={endRef} />
          </div>

          {messages.length === 1 && (
            <div className="starter-section">
              <p className="eyebrow">PICK YOUR STARTING POINT</p>
              <div className="starter-grid">
                {starters.map((item) => (
                  <button className="starter-card" key={item.label} onClick={() => sendMessage(item.prompt)}>
                    <span className="starter-icon">{item.icon}</span>
                    <span>{item.label}</span>
                    <span className="starter-arrow">↗</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <form className="composer" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}>
            <div className="composer-top"><span>ASK YOUR STYLE QUESTION</span><span>↳</span></div>
            <div className="composer-input">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="예: 와이드 데님을 힙하게 코디하고 싶어..."
                aria-label="메시지 입력"
                disabled={loading}
              />
              <button type="submit" disabled={!input.trim() || loading} aria-label="메시지 보내기">↑</button>
            </div>
            <p className="composer-note">F!T CAN HELP YOU FIND A STYLE THAT FEELS LIKE YOU.</p>
          </form>
        </div>
        <footer className="chat-footer"><span>F!T © 2026</span><span>FIND YOUR FIT, NOT THE TREND.</span></footer>
      </section>
    </main>
  );
}

export default App;