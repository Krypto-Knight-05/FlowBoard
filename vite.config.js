import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import summarizeHandler from './api/summarize.js'

function localApiPlugin() {
  return {
    name: 'local-api-plugin',
    configureServer(server) {
      const env = loadEnv('development', process.cwd(), '')
      if (env.GEMINI_API_KEY) {
        process.env.GEMINI_API_KEY = env.GEMINI_API_KEY
      }

      server.middlewares.use('/api/summarize', async (req, res) => {
        let rawBody = ''
        req.on('data', (chunk) => {
          rawBody += chunk
        })
        req.on('end', async () => {
          try {
            req.body = rawBody ? JSON.parse(rawBody) : {}
          } catch {
            req.body = {}
          }

          res.status = (code) => {
            res.statusCode = code
            return res
          }
          res.json = (data) => {
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(data))
          }

          try {
            await summarizeHandler(req, res)
          } catch (err) {
            console.error('[LocalAPI] Unhandled error:', err)
            if (!res.writableEnded) {
              res.status(500).json({ message: err.message || 'Local API error' })
            }
          }
        })
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), localApiPlugin()],
  server: {
    port: 5173,
  },
})
