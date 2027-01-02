import { Readable } from 'node:stream'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'

// Runs the functions in /api during `npm run dev`, as Vercel does online
function localApi() {
  return {
    name: 'local-api',
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.root, '')
      for (const name of ['CLOUDFLARE_ACCOUNT_ID', 'CLOUDFLARE_API_TOKEN', 'TESTER_CODES', 'AI_MODEL', 'AI_BASE_URL', 'DATABASE_URL', 'OWNER_CODE', 'RESEND_API_KEY', 'OWNER_EMAIL']) {
        if (env[name]) process.env[name] = env[name]
      }

      server.middlewares.use(async (req, res, next) => {
        const route = req.url.match(/^\/api\/(check|criteria|notify|sort|think|usage)(?:\?|$)/)?.[1]
        if (!route) return next()

        const handlers = await server.ssrLoadModule(`/api/${route}.js`)
        const handler = handlers[req.method]
        if (!handler) return res.writeHead(405).end()

        const stop = new AbortController()
        res.on('close', () => stop.abort())
        const response = await handler(
          new Request(`http://localhost${req.url}`, {
            method: req.method,
            headers: req.headers,
            body: ['GET', 'DELETE'].includes(req.method) ? undefined : Readable.toWeb(req),
            duplex: 'half',
            signal: stop.signal,
          })
        )
        res.writeHead(response.status, Object.fromEntries(response.headers))
        Readable.fromWeb(response.body).on('error', () => res.destroy()).pipe(res)
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localApi()],
})
