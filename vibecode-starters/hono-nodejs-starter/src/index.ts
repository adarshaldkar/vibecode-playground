import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { prettyJSON } from 'hono/pretty-json'

const app = new Hono()

// Middleware
app.use('*', cors())
app.use('*', logger())
app.use('*', prettyJSON())

// Routes
app.get('/', (c) => {
  return c.json({
    message: '🔥 Hono + Node.js is running!',
    status: 'OK',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  })
})

app.get('/api/hello', (c) => {
  const name = c.req.query('name') || 'World'
  return c.json({ message: `Hello, ${name}!` })
})

app.post('/api/echo', async (c) => {
  const body = await c.req.json()
  return c.json({ received: body })
})

// Start server
const port = Number(process.env.PORT) || 3000
serve({ fetch: app.fetch, port }, () => {
  console.log(`🚀 Server is running on http://localhost:${port}`)
})

export default app
