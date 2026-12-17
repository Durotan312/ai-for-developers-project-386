import type { EventType } from './domain/model.js'

export const defaultEventTypes: EventType[] = [
  {
    id: 'intro',
    title: 'Знакомство',
    description: 'Короткий звонок, чтобы познакомиться и обсудить задачу.',
    durationMinutes: 30,
  },
  {
    id: 'consultation',
    title: 'Консультация',
    description: 'Подробный разбор вопроса с ответами и рекомендациями.',
    durationMinutes: 60,
  },
]

/** Хранилище в памяти процесса: перезапуск сбрасывает данные. */
export class MemoryStore {
  private readonly eventTypes = new Map<string, EventType>()

  constructor(initialEventTypes: EventType[] = []) {
    for (const eventType of initialEventTypes) {
      this.eventTypes.set(eventType.id, eventType)
    }
  }

  listEventTypes(): EventType[] {
    return [...this.eventTypes.values()]
  }

  getEventType(id: string): EventType | undefined {
    return this.eventTypes.get(id)
  }

  /** Возвращает false, если идентификатор уже занят. */
  addEventType(eventType: EventType): boolean {
    if (this.eventTypes.has(eventType.id)) {
      return false
    }

    this.eventTypes.set(eventType.id, eventType)
    return true
  }
}
