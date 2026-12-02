import "dotenv/config";
import express from "express";
import cors from "cors";
import Groq from "groq-sdk";

const app = express();
const port = process.env.PORT || 3001;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

const groq = process.env.GROQ_API_KEY
  ? new Groq({ apiKey: process.env.GROQ_API_KEY })
  : null;

const systemPrompt = `
You are F!T, a friendly, fashion-savvy personal styling assistant for Korean users in their 20s.
Your role is to help users style clothes they already own and explore outfits that feel personal.
Always respond in natural Korean unless the user writes in another language.
Be warm, specific, playful but not overly cute. Avoid judging body types or appearance.
When recommending an outfit:
- Consider the user's occasion, weather if provided, preferred mood, colors, and comfort.
- Give 2-3 practical outfit ideas with clear item combinations.
- Explain why each combination works (silhouette, color balance, texture, proportion).
- Suggest accessories or shoes only when useful.
- Ask at most one concise follow-up question when essential information is missing.
Do not claim to see an image unless image input is actually provided. Do not invent current weather.
Keep answers easy to scan with short headings and bullets.
`;

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, configured: Boolean(groq) });
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!groq) {
      return res.status(503).json({
        error: "Groq API 키가 설정되지 않았어요. 프로젝트 루트의 .env 파일을 확인해 주세요."
      });
    }

    const { messages } = req.body ?? {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "대화 내용을 입력해 주세요." });
    }

    const safeMessages = messages
      .filter((message) =>
        message &&
        ["user", "assistant"].includes(message.role) &&
        typeof message.content === "string"
      )
      .slice(-16)
      .map(({ role, content }) => ({
        role,
        content: content.slice(0, 4000)
      }));

    const completion = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
      messages: [{ role: "system", content: systemPrompt }, ...safeMessages],
      temperature: 0.8,
      max_tokens: 900
    });

    res.json({
      reply: completion.choices[0]?.message?.content?.trim() ||
        "미안해요, 답변을 만들지 못했어요. 다시 한 번 말해줄래요?"
    });
  } catch (error) {
    console.error("F!T chat error:", error);
    res.status(500).json({
      error: "답변을 가져오지 못했어요. 잠시 후 다시 시도해 주세요."
    });
  }
});

app.listen(port, () => {
  console.log(`F!T server running at http://localhost:${port}`);
});