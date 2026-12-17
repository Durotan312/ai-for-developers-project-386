import type { EventType } from './domain/model.js'
import { validationError } from './errors.js'

export const DURATION_MIN = 15
export const DURATION_MAX = 240
export const DURATION_STEP = 15

const EVENT_TYPE_ID = /^[a-z0-9-]{3,40}$/

function asRecord(body: unknown): Record<string, unknown> {
  return typeof body === 'object' && body !== null && !Array.isArray(body) ? (body as Record<string, unknown>) : {}
}

/** Проверяет тело создания типа встречи и возвращает очищенные данные или бросает ошибку 400. */
export function parseEventType(body: unknown): EventType {
  const input = asRecord(body)
  const fields: Record<string, string> = {}

  const id = typeof input.id === 'string' ? input.id.trim() : ''
  if (!EVENT_TYPE_ID.test(id)) {
    fields.id = 'От 3 до 40 символов: латинские буквы в нижнем регистре, цифры и дефис.'
  }

  const title = typeof input.title === 'string' ? input.title.trim() : ''
  if (title.length < 1 || title.length > 100) {
    fields.title = 'Название обязательно, не длиннее 100 символов.'
  }

  const description = typeof input.description === 'string' ? input.description.trim() : ''
  if (input.description !== undefined && typeof input.description !== 'string') {
    fields.description = 'Описание должно быть строкой.'
  } else if (description.length > 500) {
    fields.description = 'Описание не длиннее 500 символов.'
  }

  const duration = input.durationMinutes
  if (
    typeof duration !== 'number' ||
    !Number.isInteger(duration) ||
    duration < DURATION_MIN ||
    duration > DURATION_MAX ||
    duration % DURATION_STEP !== 0
  ) {
    fields.durationMinutes = `Длительность от ${DURATION_MIN} до ${DURATION_MAX} минут, кратна ${DURATION_STEP}.`
  }

  if (Object.keys(fields).length > 0) {
    throw validationError(fields)
  }

  return { id, title, description, durationMinutes: duration as number }
}
