import { Anchor, Container, Stack, Text, Title } from '@mantine/core'
import { Link } from 'react-router'

export function BookingPage() {
  return (
    <Container size="sm" py={80}>
      <Stack gap="md">
        <Title order={1}>Страница записи</Title>
        <Text c="dimmed">Скоро здесь можно будет выбрать тип встречи и свободный слот.</Text>
        <Anchor component={Link} to="/">
          Вернуться на главную
        </Anchor>
      </Stack>
    </Container>
  )
}
