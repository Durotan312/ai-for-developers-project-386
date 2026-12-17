import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as api from '../api/generated'
import { fail, ok } from '../test/api.ts'
import { renderApp } from '../test/render.tsx'

vi.mock('../api/generated')

const mockedApi = vi.mocked(api)

const intro = { id: 'intro', title: 'Знакомство', description: 'Короткий звонок', durationMinutes: 30 }

/** Слот по времени владельца (UTC+05:00). */
function slot(date: string, from: string, to: string) {
  return {
    startAt: new Date(`${date}T${from}:00+05:00`).toISOString(),
    endAt: new Date(`${date}T${to}:00+05:00`).toISOString(),
  }
}

describe('страница записи: выбор слота', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-17T07:00:00+05:00'))
    mockedApi.getEventType.mockResolvedValue(ok(intro))
    mockedApi.listSlots.mockResolvedValue(
      ok([
        slot('2026-12-17', '09:00', '09:30'),
        slot('2026-12-17', '09:30', '10:00'),
        slot('2026-12-19', '14:00', '14:30'),
      ]),
    )
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('с главного списка ведёт на выбор слота', async () => {
    const user = userEvent.setup()
    mockedApi.listEventTypes.mockResolvedValue(ok([intro]))
    renderApp('/book')

    await user.click(await screen.findByRole('link', { name: 'Выбрать: Знакомство' }))

    expect(await screen.findByRole('heading', { level: 2, name: 'Знакомство' })).toBeInTheDocument()
    expect(mockedApi.listSlots).toHaveBeenCalledWith({ path: { id: 'intro' } })
  })

  it('показывает 14 дней окна записи и слоты первого дня в поясе владельца', async () => {
    renderApp('/book/intro')

    const days = within(await screen.findByRole('group', { name: 'Дни окна записи' })).getAllByRole('button')
    expect(days).toHaveLength(14)
    expect(days[0]).toHaveTextContent('чт, 17 декабря')
    expect(days[0]).toHaveAttribute('aria-pressed', 'true')
    expect(days[13]).toHaveTextContent('ср, 30 декабря')

    const slots = within(screen.getByRole('group', { name: 'Свободные слоты' })).getAllByRole('button')
    expect(slots.map((button) => button.textContent)).toEqual(['09:00', '09:30'])
    expect(screen.getByText(/Алматы, UTC\+05:00/)).toBeInTheDocument()
  })

  it('показывает слоты выбранного дня', async () => {
    const user = userEvent.setup()
    renderApp('/book/intro')

    await user.click(await screen.findByRole('button', { name: 'сб, 19 декабря' }))

    const slots = within(screen.getByRole('group', { name: 'Свободные слоты' })).getAllByRole('button')
    expect(slots.map((button) => button.textContent)).toEqual(['14:00'])
  })

  it('сообщает, что в выбранном дне свободных слотов нет', async () => {
    const user = userEvent.setup()
    renderApp('/book/intro')

    await user.click(await screen.findByRole('button', { name: 'пт, 18 декабря' }))

    expect(screen.getByText('На этот день свободных слотов нет. Выберите другой день.')).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Свободные слоты' })).not.toBeInTheDocument()
  })

  it('открывает первый день, в котором есть слоты', async () => {
    mockedApi.listSlots.mockResolvedValue(ok([slot('2026-12-19', '14:00', '14:30')]))

    renderApp('/book/intro')

    expect(await screen.findByRole('button', { name: 'сб, 19 декабря' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('сообщает, что такого типа встречи нет', async () => {
    const notFound = fail({ code: 'event_type_not_found' as const, message: 'Такого типа встречи нет.' }, 404)
    mockedApi.getEventType.mockResolvedValue(notFound)
    mockedApi.listSlots.mockResolvedValue(notFound)

    renderApp('/book/unknown')

    expect(await screen.findByText('Такого типа встречи нет')).toBeInTheDocument()
  })
})
