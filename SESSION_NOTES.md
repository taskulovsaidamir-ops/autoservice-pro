# SESSION_NOTES — Памятка состояния проекта

Файл используется для фиксации всех критических решений, состояния задач и прогресса перед выполнением команды `/compact` (при приближении контекста к 200k токенов).

## Текущий статус
- **Этап**: Шаг 2 завершён (Neon PostgreSQL + Drizzle ORM + сид + `/api/health`). Готовы к Шагу 3.
- **Папка проекта**: `d:\Saidamir\autoservice-pro`
- **Стек**: Next.js (App Router, TS, Tailwind), Motion, GSAP, Neon PostgreSQL + Drizzle ORM, Gemini 3.1 Flash-Lite (`gemini-3.1-flash-lite`) / Groq (`llama-3.3-70b-versatile`), Playwright.
- **Особенности окружения Windows**: в PowerShell использовать `npm.cmd`, `npx.cmd` и `neon.cmd` вместо `npm`, `npx` и `neon`.

## Принятые архитектурные решения
1. Локальные скиллы размещаются в `.agents/skills/design-taste-frontend` и `.agents/skills/unslop`.
2. Приоритет ответа ассистента: сначала поиск в `qa_entries` (БД админки), при отсутствии релевантного ответа — запрос в LLM (`gemini-3.1-flash-lite` или Groq) с автоматическим сохранением пары `(question, answer, source='ai')` в `qa_entries`.
3. Все сообщения чата хранятся в `chat_messages` и поддерживают редактирование и удаление как из виджета ассистента, так и из админ-панели.
4. Публичный контент лендинга и каталог услуг редактируются из `/admin` через таблицы `site_content` и `services`.
5. Для Neon используется `DATABASE_URL` (pooled) в рантайме через `@neondatabase/serverless` + `drizzle-orm/neon-http` и `DATABASE_URL_UNPOOLED` в `drizzle.config.ts` для миграций.

## Внешние подключения
- GitHub Repository URL: `https://github.com/xasanboevabarno-source/autoservice-pro.git` (подключён и синхронизирован).
- Neon Project: `still-night-12291663` (org `org-divine-base-73965764`, branch `production`), подключён через `neon.ts` и `.neon`; переменные выгружены в `.env.local`; таблицы созданы и заполнены (`site_content`: 6, `services`: 9, `qa_entries`: 7).
- `GEMINI_API_KEY`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`: настроены в `.env.local` (не коммитится в Git).
