# SESSION_NOTES — Памятка состояния проекта

Файл используется для фиксации всех критических решений, состояния задач и прогресса перед выполнением команды `/compact` (при приближении контекста к 200k токенов).

## Текущий статус
- **Этап**: Шаг 1 — Инициализация проекта, локальные скиллы, документация.
- **Папка проекта**: `d:\Saidamir\autoservice-pro`
- **Стек**: Next.js (App Router, TS, Tailwind), Motion, GSAP, Neon PostgreSQL + Drizzle ORM, Gemini 3.1 Flash-Lite (`gemini-3.1-flash-lite`) / Groq (`llama-3.3-70b-versatile`), Playwright.
- **Особенности окружения Windows**: в PowerShell использовать `npm.cmd` и `npx.cmd` вместо `npm` и `npx`.

## Принятые архитектурные решения
1. Локальные скиллы размещаются в `.agents/skills/design-taste-frontend` и `.agents/skills/unslop`.
2. Приоритет ответа ассистента: сначала поиск в `qa_entries` (БД админки), при отсутствии релевантного ответа — запрос в LLM (`gemini-3.1-flash-lite` или Groq) с автоматическим сохранением пары `(question, answer, source='ai')` в `qa_entries`.
3. Все сообщения чата хранятся в `chat_messages` и поддерживают редактирование и удаление как из виджета ассистента, так и из админ-панели.
4. Публичный контент лендинга и каталог услуг редактируются из `/admin` через таблицы `site_content` и `services`.

## Внешние подключения (ожидаются от пользователя после Шага 1)
- GitHub Repository URL (для `git remote add origin` и `git push`).
- Neon `DATABASE_URL`.
- `GEMINI_API_KEY` (и/или `GROQ_API_KEY`).
- `ADMIN_PASSWORD` и `ADMIN_SESSION_SECRET` в `.env.local`.
