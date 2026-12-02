// Vite settings: React support + Tailwind CSS
// The small plugin below lets "npm run dev" also run api/assistant.js on your computer,
// the same way Vercel runs it online. The key comes from frontend/.env.local (never committed).
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function localAssistant(env) {
  return {
    name: 'local-assistant',
    configureServer(server) {
      server.middlewares.use('/api/assistant', async (req, res) => {
        // Read the request body
        let text = ''
        for await (const chunk of req) text += chunk
        req.body = text ? JSON.parse(text) : {}
        // Give the function the same small helpers Vercel gives it
        res.status = (code) => { res.statusCode = code; return res }
        res.json = (data) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)) }
        if (env.GEMINI_API_KEY) process.env.GEMINI_API_KEY = env.GEMINI_API_KEY
        if (env.GEMINI_MODEL) process.env.GEMINI_MODEL = env.GEMINI_MODEL
        const { default: handler } = await server.ssrLoadModule('/api/assistant.js')
        await handler(req, res)
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')   // reads .env.local, including GEMINI_API_KEY
  return {
    plugins: [react(), tailwindcss(), localAssistant(env)],
  }
})
