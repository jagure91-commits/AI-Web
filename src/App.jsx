import { useRef, useState } from "react";

const looks = ["스트릿", "미니멀", "빈티지", "스포티", "페미닌", "워크웨어", "믹스매치"];
const occasions = ["데일리", "데이트", "학교 / 출근", "여행", "파티 / 약속"];
const colors = ["블랙", "화이트", "그레이", "데님", "핑크", "레드", "그린", "자유롭게"];

function App() {
  const [occasion, setOccasion] = useState("데일리");
  const [mood, setMood] = useState("스트릿");
  const [colorsWanted, setColorsWanted] = useState(["자유롭게"]);
  const [closet, setCloset] = useState("");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [started, setStarted] = useState(false);
  const endRef = useRef(null);

  function toggleColor(color) {
    setColorsWanted((current) => {
      if (color === "자유롭게") return ["자유롭게"];
      const next = current.filter((item) => item !== "자유롭게");
      return next.includes(color)
        ? next.filter((item) => item !== color)
        : [...next, color];
    });
  }

  async function sendMessage(text) {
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
        body: JSON.stringify({ messages: nextMessages })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "오류가 발생했어요.");
      setMessages([...nextMessages, { role: "assistant", content: data.reply }]);
      requestAnimationFrame(() => endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }));
    } catch (err) {
      setError(err.message || "서버에 연결할 수 없어요.");
    } finally {
      setLoading(false);
    }
  }

  function startStyling(event) {
    event.preventDefault();
    setStarted(true);
    const prompt = [
      "나의 오늘 스타일을 추천해 줘.",
      "상황: " + occasion,
      "원하는 무드: " + mood,
      "선호 컬러: " + colorsWanted.join(", "),
      "가지고 있는 아이템: " + (closet.trim() || "아직 정하지 않았어."),
      "2~3가지 코디를 구체적으로 제안하고, 각 코디의 실루엣·컬러·소재 조합 이유도 설명해 줘."
    ].join("\n");
    sendMessage(prompt);
  }

  function reset() {
    setMessages([]);
    setStarted(false);
    setInput("");
    setError("");
  }

  return (
    <main className="page">
      <header className="site-header">
        <a className="brand" href="#" onClick={reset}>F<span>!</span>T<span className="brand-period">.</span></a>
        <p className="header-caption">PERSONAL AI STYLE STUDIO</p>
        <nav><a href="#studio">STUDIO</a><a href="#about">ABOUT F!T</a></nav>
      </header>

      <div className="tiny-nav"><span>F!T / YOUR DAILY STYLE</span><span>EST. 2026&nbsp;&nbsp; · &nbsp;&nbsp;SEOUL</span></div>

      <section className="layout" id="studio">
        <section className="visual-panel">
          <div className="panel-kicker">A STYLE MADE FOR YOU</div>
          <div className="editorial-art" aria-label="F!T editorial graphic">
            <div className="art-ring ring-one"></div>
            <div className="art-ring ring-two"></div>
            <div className="art-core"><span>F!</span><small>YOUR FIT</small></div>
            <div className="art-sticker">STYLE<br/>IS<br/>PERSONAL</div>
            <span className="art-coordinate">37°33' N<br/>126°59' E</span>
          </div>
          <div className="sound-label">YOUR OWN STYLE FREQUENCY · F!T</div>
          <div className="visual-title">FIND<br/>YOUR FIT<span>.</span></div>
          <div className="visual-bottom"><p>Every outfit tells a story.<br/>Make yours feel like you.</p><span>OWN YOUR STYLE ↗</span></div>
        </section>

        <section className="form-panel">
          {!started ? (
            <>
              <div className="panel-kicker">START YOUR STYLE SESSION</div>
              <h1>What’s your<br/>fit <em>today?</em></h1>
              <p className="form-intro">오늘의 기분과 상황을 알려줘.<br/>F!T이 너만의 스타일 조합을 찾아줄게.</p>
              <form className="style-form" onSubmit={startStyling}>
                <fieldset>
                  <legend>01 / WHERE ARE YOU GOING?</legend>
                  <div className="choice-row">
                    {occasions.map((item) => <button type="button" className={occasion === item ? "choice active" : "choice"} key={item} onClick={() => setOccasion(item)}>{item}</button>)}
                  </div>
                </fieldset>
                <fieldset>
                  <legend>02 / PICK YOUR MOOD</legend>
                  <div className="choice-row">
                    {looks.map((item) => <button type="button" className={mood === item ? "choice active" : "choice"} key={item} onClick={() => setMood(item)}>{item}</button>)}
                  </div>
                </fieldset>
                <fieldset>
                  <legend>03 / COLOR PREFERENCE</legend>
                  <div className="choice-row">
                    {colors.map((item) => <button type="button" className={colorsWanted.includes(item) ? "choice active" : "choice"} key={item} onClick={() => toggleColor(item)}>{item}</button>)}
                  </div>
                </fieldset>
                <label className="field-label" htmlFor="closet">04 / WHAT'S IN YOUR CLOSET?</label>
                <textarea id="closet" value={closet} onChange={(event) => setCloset(event.target.value)} placeholder="예: 와이드 데님, 핑크 니트, 레더 재킷..." rows={3}/>
                <button className="submit-button" type="submit">TUNE IN TO YOUR STYLE <span>↗</span></button>
              </form>
              <p className="form-footnote">NO RULES. NO FIXED STYLE. JUST YOU.</p>
            </>
          ) : (
            <>
              <div className="result-heading">
                <div><div className="panel-kicker">YOUR PERSONAL STYLE SESSION</div><h2>Let's find your <em>fit.</em></h2></div>
                <button className="reset-link" onClick={reset}>새로 시작 ↗</button>
              </div>
              <div className="profile-strip">
                <span>{occasion}</span><span>{mood}</span><span>{colorsWanted.join(" · ")}</span>
              </div>
              <div className="conversation">
                {messages.map((message, index) => (
                  <article className={`chat-message ${message.role}`} key={index}>
                    <div className="message-meta">{message.role === "assistant" ? "F!T STYLIST" : "YOU"} <span> / {String(index + 1).padStart(2, "0")}</span></div>
                    <p>{message.content}</p>
                  </article>
                ))}
                {loading && <div className="loading-line"><i/><i/><i/> F!T IS THINKING</div>}
                {error && <div className="error-line">{error}</div>}
                <div ref={endRef}/>
              </div>
              <form className="followup" onSubmit={(event) => { event.preventDefault(); sendMessage(input); }}>
                <label htmlFor="followup-input">KEEP THE CONVERSATION GOING</label>
                <div><input id="followup-input" value={input} onChange={(event) => setInput(event.target.value)} placeholder="예: 조금 더 과감하게 추천해 줘..." disabled={loading}/><button disabled={!input.trim() || loading}>↑</button></div>
              </form>
            </>
          )}
        </section>
      </section>

      <footer className="page-footer" id="about"><span>F!T © 2026</span><span>FIND YOUR FIT, NOT THE TREND.</span><span>MADE FOR YOUR EVERYDAY.</span></footer>
    </main>
  );
}

export default App;
