# F!T — Find Your Fit

F!T is a Korean AI fashion-stylist chatbot. It helps users combine clothes they own, explore personal style directions, and get practical outfit suggestions.

## Stack

- React + Vite frontend
- Express backend
- Groq API via the official `groq-sdk`
- API key stays on the server in `.env`

## Run locally

1. Install Node.js (LTS).
2. In the project root, install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env`.
4. Open `.env` and replace `your_groq_api_key_here` with your Groq API key.
5. Start the frontend and backend:

   ```bash
   npm run dev
   ```

6. Open http://localhost:5173.

## Security notes

- Do not put `GROQ_API_KEY` in React code or variables prefixed with `VITE_`.
- Keep the real `.env` file local. It is excluded by `.gitignore`.
- The browser calls the local Express endpoint at `/api/chat`; only the server calls Groq.
- The server limits conversation history to the latest 16 messages and message length to 4,000 characters.

## Customize

- Change the stylist personality in `server.js` under `systemPrompt`.
- Change suggested starter prompts in `src/App.jsx`.
- Change colors, typography, and layout in `src/style.css`.
- Set a different supported Groq model with `GROQ_MODEL` in `.env`.
