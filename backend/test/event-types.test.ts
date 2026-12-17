import { afterEach, describe, expect, it } from 'vitest'
import { buildApp } from '../src/app.js'
import { expectMatchesContract } from './contract.js'

describe('GET /api/event-types', () => {
  const apps: ReturnType<typeof buildApp>[] = []

  function createApp(options?: Parameters<typeof buildApp>[0]) {
    const app = buildApp(options)
    apps.push(app)
    return app
  }

  afterEach(async () => {
    await Promise.all(apps.splice(0).map((app) => app.close()))
  })

  it('возвращает пустой список, пока типов встреч нет', async () => {
    const response = await createApp().inject({ method: 'GET', url: '/api/event-types' })

    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual([])
    expectMatchesContract('get', '/api/event-types', 200, response.json())
  })

  it('при обычном запуске возвращает два типа встреч по умолчанию', async () => {
    const response = await createApp({ seed: true }).inject({ method: 'GET', url: '/api/event-types' })

    expect(response.statusCode).toBe(200)
    expectMatchesContract('get', '/api/event-types', 200, response.json())
    expect(response.json()).toEqual([
      expect.objectContaining({ id: 'intro', title: 'Знакомство', durationMinutes: 30 }),
      expect.objectContaining({ id: 'consultation', title: 'Консультация', durationMinutes: 60 }),
    ])
  })
})
