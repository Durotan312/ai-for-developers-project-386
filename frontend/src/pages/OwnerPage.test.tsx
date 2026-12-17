import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as api from '../api/generated'
import { fail, ok } from '../test/api.ts'
import { renderApp } from '../test/render.tsx'

vi.mock('../api/generated')

const mockedApi = vi.mocked(api)

const intro = { id: 'intro', title: 'Знакомство', description: 'Короткий звонок', durationMinutes: 30 }

async function fillForm(user: ReturnType<typeof userEvent.setup>) {
  const form = screen.getByRole('form', { name: 'Новый тип встречи' })
  await user.type(within(form).getByLabelText(/Идентификатор/), 'demo')
  await user.type(within(form).getByLabelText(/Название/), 'Демо')
  await user.type(within(form).getByLabelText(/Описание/), 'Показ продукта')
  const duration = within(form).getByLabelText(/Длительность/)
  await user.clear(duration)
  await user.type(duration, '45')
  return form
}

describe('страница владельца', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    mockedApi.listEventTypes.mockResolvedValue(ok([intro]))
  })

  it('показывает существующие типы встреч', async () => {
    renderApp('/owner')

    const list = await screen.findByRole('list', { name: 'Типы встреч' })
    expect(within(list).getByText('Знакомство')).toBeInTheDocument()
  })

  it('показывает пустое состояние, когда типов встреч нет', async () => {
    mockedApi.listEventTypes.mockResolvedValue(ok([]))

    renderApp('/owner')

    expect(await screen.findByText('Типов встреч пока нет. Создайте первый ниже.')).toBeInTheDocument()
  })

  it('создаёт тип встречи и добавляет его в список', async () => {
    const user = userEvent.setup()
    const created = { id: 'demo', title: 'Демо', description: 'Показ продукта', durationMinutes: 45 }
    mockedApi.createEventType.mockResolvedValue(ok(created))
    renderApp('/owner')
    await screen.findByRole('list', { name: 'Типы встреч' })

    const form = await fillForm(user)
    await user.click(within(form).getByRole('button', { name: 'Создать тип встречи' }))

    expect(mockedApi.createEventType).toHaveBeenCalledWith({ body: created })
    const list = screen.getByRole('list', { name: 'Типы встреч' })
    expect(await within(list).findByText('Демо')).toBeInTheDocument()
    expect(within(list).getByText('45 мин')).toBeInTheDocument()
    expect(within(form).getByLabelText(/Идентификатор/)).toHaveValue('')
  })

  it('показывает ошибку рядом с полем, если идентификатор занят', async () => {
    const user = userEvent.setup()
    mockedApi.createEventType.mockResolvedValue(
      fail(
        {
          code: 'event_type_exists' as const,
          message: 'Тип встречи с таким идентификатором уже есть.',
          fields: { id: 'Этот идентификатор уже занят.' },
        },
        409,
      ),
    )
    renderApp('/owner')
    await screen.findByRole('list', { name: 'Типы встреч' })

    const form = await fillForm(user)
    await user.click(within(form).getByRole('button', { name: 'Создать тип встречи' }))

    expect(await within(form).findByText('Этот идентификатор уже занят.')).toBeInTheDocument()
    expect(within(form).getByLabelText(/Идентификатор/)).toHaveValue('demo')
  })

  it('показывает сообщение, если сервер недоступен', async () => {
    const user = userEvent.setup()
    mockedApi.createEventType.mockRejectedValue(new Error('network'))
    renderApp('/owner')
    await screen.findByRole('list', { name: 'Типы встреч' })

    const form = await fillForm(user)
    await user.click(within(form).getByRole('button', { name: 'Создать тип встречи' }))

    expect(await within(form).findByRole('alert')).toHaveTextContent('Не удалось создать тип встречи')
  })
})
