import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../test/render.tsx'

describe('главная страница', () => {
  it('рассказывает про сервис и шаги записи', () => {
    renderApp('/')

    expect(screen.getByRole('heading', { level: 1, name: 'Запись на звонок' })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Как записаться' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
  })

  it('ведёт на страницу записи', async () => {
    const user = userEvent.setup()
    renderApp('/')

    const link = screen.getByRole('link', { name: 'Записаться на звонок' })
    expect(link).toHaveAttribute('href', '/book')

    await user.click(link)

    expect(screen.getByRole('heading', { level: 1, name: 'Страница записи' })).toBeInTheDocument()
  })

  it('со страницы записи можно вернуться на главную', async () => {
    const user = userEvent.setup()
    renderApp('/book')

    await user.click(screen.getByRole('link', { name: 'Вернуться на главную' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Запись на звонок' })).toBeInTheDocument()
  })
})
