import { Alert, Anchor, Badge, Card, Container, Group, Loader, Stack, Text, Title } from '@mantine/core'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { type EventType, listEventTypes } from '../api/generated'
import { formatDuration } from '../lib/format.ts'

type EventTypesState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; eventTypes: EventType[] }

export function BookingPage() {
  const [state, setState] = useState<EventTypesState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false

    listEventTypes()
      .then(({ data }) => {
        if (!cancelled) {
          setState(data ? { status: 'ready', eventTypes: data } : { status: 'error' })
        }
      })
      .catch(() => {
        if (!cancelled) {
          setState({ status: 'error' })
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <Container size="sm" py={80}>
      <Stack gap="lg">
        <Title order={1}>Запись на звонок</Title>
        <Title order={2} size="h3">
          Выберите тип встречи
        </Title>

        {state.status === 'loading' && <Loader aria-label="Загружаем типы встреч" />}

        {state.status === 'error' && (
          <Alert color="red" title="Не удалось загрузить типы встреч">
            Обновите страницу или попробуйте позже.
          </Alert>
        )}

        {state.status === 'ready' && state.eventTypes.length === 0 && (
          <Text c="dimmed">Владелец пока не добавил ни одного типа встречи.</Text>
        )}

        {state.status === 'ready' && state.eventTypes.length > 0 && (
          <Stack gap="sm" component="ul" aria-label="Типы встреч" p={0} m={0} style={{ listStyle: 'none' }}>
            {state.eventTypes.map((eventType) => (
              <Card key={eventType.id} component="li" withBorder padding="md" radius="md">
                <Group justify="space-between" align="flex-start" wrap="nowrap">
                  <Stack gap={4}>
                    <Text fw={600}>{eventType.title}</Text>
                    {eventType.description && (
                      <Text size="sm" c="dimmed">
                        {eventType.description}
                      </Text>
                    )}
                  </Stack>
                  <Badge variant="light" size="lg">
                    {formatDuration(eventType.durationMinutes)}
                  </Badge>
                </Group>
              </Card>
            ))}
          </Stack>
        )}

        <Anchor component={Link} to="/">
          Вернуться на главную
        </Anchor>
      </Stack>
    </Container>
  )
}
