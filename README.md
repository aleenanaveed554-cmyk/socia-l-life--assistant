# Social Life Assistant

React + Vite + Tailwind front end, a Vercel serverless route (`api/chat.js`) that calls Groq, and localStorage for data.
The Groq key is only read on the server from `GROQ_API_KEY`.

## Local setup
1. Install Node.js 18+.
2. `npm install`
3. Copy `.env.example` to `.env` and fill in:
   ```
   GROQ_API_KEY=your_key_here
   GROQ_MODEL=your_supported_model
   ```
   Pick a current model name from https://console.groq.com/docs/models (if `GROQ_MODEL` is empty the server falls back to `llama-3.3-70b-versatile`, which may be retired later).
4. `npm run dev` and open the printed URL. `/api/chat` is served by the dev server automatically; restart it after editing `.env`.

## Build
`npm run build` (output in `dist/`), `npm run preview` to check it.

## Deploy to Vercel
1. Push to GitHub: `git init && git add . && git commit -m "Initial commit" && git branch -M main && git remote add origin <your-repo-url> && git push -u origin main`
2. In Vercel: Add New → Project → import the repo (Vite is detected automatically).
3. Settings → Environment Variables: add `GROQ_API_KEY` and `GROQ_MODEL`.
4. Deploy. Redeploy after changing variables.

## Troubleshooting
- "The AI is not set up yet": `.env` is missing or the server wasn't restarted (local), or the variables weren't added in Vercel.
- "Something went wrong while connecting to the AI": check the key and that `GROQ_MODEL` is a currently supported model; the server console shows the real error.
- Blank page: run `npm install` again and check the browser console.
- Data is stored per browser; clearing site data removes it.
