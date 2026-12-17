# AGENTS.md

Сервис «Запись на звонок»: владелец публикует типы встреч, гость бронирует свободный слот. Сценарий и ограничения описаны в `README.md`.

## Устройство

- `backend/` — API на Fastify и TypeScript. Приложение собирается в `src/app.ts`, запуск сервера в `src/server.ts`, тесты в `test/`.
- `frontend/` — интерфейс на React, Vite и Mantine. Страницы в `src/pages/`, тесты лежат рядом с кодом (`*.test.tsx`). Запросы на `/api` в режиме разработки проксируются на бекенд.
- Корень — npm workspaces, версии инструментов и задачи в `mise.toml`.

## Команды

- `mise run install` — установить зависимости.
- `mise run dev:backend` — бекенд на http://localhost:3000.
- `mise run dev:frontend` — фронтенд на http://localhost:5173.
- `mise run lint` — линтер.
- `mise run typecheck` — проверка типов.
- `mise run test` — тесты.
- `mise run check` — все проверки разом. Эту же команду запускает GitHub Actions.

Без mise те же задачи доступны как `npm run <имя>` из корня.

## Правила

- Перед коммитом `mise run check` должен проходить.
- Сообщения коммитов по Conventional Commits: `feat:`, `fix:`, `docs:`, `chore:`, `test:`, `refactor:`, `ci:`.
- Не менять `.github/workflows/hexlet-check.yml`: это проверка Хекслета.
- Все пути API начинаются с `/api`.
- Термины в коде, тестах и интерфейсе берутся из `GLOSSARY.md`. Принятые решения лежат в `docs/adr/`.

## Agent skills

Скиллы набора mattpocock/skills лежат в `.claude/skills/`.

### Issue tracker

Задачи, спецификации и тикеты ведутся в GitHub Issues этого репозитория через `gh`. См. `docs/agents/issue-tracker.md`.

### Triage labels

Пять стандартных меток: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. См. `docs/agents/triage-labels.md`.

### Domain docs

Один контекст: словарь в `GLOSSARY.md`, решения в `docs/adr/`. См. `docs/agents/domain.md`.
