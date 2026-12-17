import { Badge, Container, Group, Stack, Text, Title } from '@mantine/core'
import { useEffect, useState } from 'react'

type ApiStatus = 'loading' | 'ok' | 'error'

const statusLabel: Record<ApiStatus, string> = {
  loading: 'проверяем',
  ok: 'работает',
  error: 'недоступен',
}

const statusColor: Record<ApiStatus, string> = {
  loading: 'gray',
  ok: 'green',
  error: 'red',
}

function App() {
  const [status, setStatus] = useState<ApiStatus>('loading')

  useEffect(() => {
    fetch('/api/health')
      .then((response) => setStatus(response.ok ? 'ok' : 'error'))
      .catch(() => setStatus('error'))
  }, [])

  return (
    <Container size="sm" py="xl">
      <Stack gap="md">
        <Title order={1}>Запись на звонок</Title>
        <Text c="dimmed">Сервис бронирования времени для встреч. Функциональность появится на следующих шагах.</Text>
        <Group gap="xs">
          <Text>Сервер:</Text>
          <Badge color={statusColor[status]}>{statusLabel[status]}</Badge>
        </Group>
      </Stack>
    </Container>
  )
}

export default App
