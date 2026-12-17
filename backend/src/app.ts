import Fastify, { type FastifyInstance } from 'fastify'
import { defaultEventTypes, MemoryStore } from './store.js'

export interface AppOptions {
  /** Создавать типы встреч по умолчанию. В тестах хранилище пустое. */
  seed?: boolean
  store?: MemoryStore
}

export function buildApp(options: AppOptions = {}): FastifyInstance {
  const app = Fastify({ logger: process.env.NODE_ENV !== 'test' })
  const store = options.store ?? new MemoryStore(options.seed ? defaultEventTypes : [])

  app.get('/api/health', async () => ({ status: 'ok' }))

  app.get('/api/event-types', async () => store.listEventTypes())

  return app
}
