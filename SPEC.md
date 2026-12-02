# SPEC — Техническая спецификация «APEX AUTO»

## 1. Технологический стек
- **Фреймворк**: Next.js 16 (App Router, React 19, TypeScript 5)
- **Стилизация**: Tailwind CSS v4 + CSS-токены в `src/app/globals.css`
- **Анимации**: `motion` (UI-переходы, карточки, виджет ассистента, `AnimatePresence`) + `gsap` (`ScrollTrigger` для секций, счётчиков и прогресс-линий)
- **Иконки**: `lucide-react`
- **База данных**: Neon Serverless PostgreSQL (`@neondatabase/serverless`) + Drizzle ORM (`drizzle-orm`, `drizzle-kit`), управление через **Neon CLI** (`neon.cmd`)
- **ИИ-провайдеры**:
  - Основной: Google Gemini (`@google/genai`, модель `gemini-3.1-flash-lite`)
  - Альтернативный / Fallback: Groq (`groq-sdk`, модель `llama-3.3-70b-versatile`)
- **Telegram**: Telegram WebApp SDK (`telegram-web-app.js`) + Telegram Bot HTTP API (`sendMessage`)
- **Валидация**: `zod`
- **Тестирование**: `@playwright/test` (E2E)

## 2. Форматы локализации (Узбекистан)
- **Валюта**: цены хранятся как `integer` в сумах (`UZS`) и форматируются как `220 000 сум` (`Intl.NumberFormat('ru-RU') + ' сум'`).
- **Телефоны**: узбекский формат `+998 (XX) XXX-XX-XX` (нормализация и маска ввода на клиенте + Zod-валидация на сервере).

## 3. Схема базы данных (`src/db/schema.ts`)

### 3.1. `site_content`
- `id`: `serial` PK
- `sectionKey`: `text` unique (`hero`, `stats`, `about`, `process`, `testimonials`, `contacts`)
- `data`: `jsonb`
- `updatedAt`: `timestamp` defaultNow

### 3.2. `services`
- `id`: `serial` PK
- `title`, `category`, `description`: `text` not null
- `priceFrom`: `integer` not null (цена от, в **UZS / сум**)
- `duration`: `text` not null
- `isActive`: `boolean` default `true` not null
- `sortOrder`: `integer` default `0` not null
- `createdAt`, `updatedAt`: `timestamp` defaultNow

### 3.3. `qa_entries`
- `id`: `serial` PK
- `question`, `normalizedQuestion`, `answer`: `text` not null
- `keywords`: `text[]`
- `source`: `text` (`'admin'` | `'ai'`)
- `isActive`: `boolean` default `true` not null
- `hitCount`: `integer` default `0` not null
- `createdAt`, `updatedAt`: `timestamp` defaultNow

### 3.4. `chat_sessions` и `chat_messages`
- `chat_sessions`: `id` (`uuid` PK), `visitorName`, `createdAt`, `updatedAt`.
- `chat_messages`: `id` (`serial` PK), `sessionId` (FK -> `chat_sessions.id` cascade), `role` (`'user'` | `'assistant'`), `content`, `source` (`'user'` | `'admin_db'` | `'ai'`), `qaEntryId` (FK -> `qa_entries.id` set null), `isEdited` (`boolean`), `createdAt`, `updatedAt`.

### 3.5. `feedback_requests` (Обратная связь / Заявки)
- `id`: `serial` PK
- `name`: `text` not null
- `phone`: `text` not null (формат `+998 ...`)
- `carModel`: `text`
- `serviceTitle`: `text`
- `message`: `text` not null
- `source`: `text` not null (`'web'` | `'telegram_mini_app'`)
- `telegramUserId`: `text`
- `telegramUsername`: `text`
- `status`: `text` not null default `'new'` (`'new'` | `'in_progress'` | `'done'`)
- `telegramSent`: `boolean` default `false` not null
- `telegramError`: `text`
- `createdAt`, `updatedAt`: `timestamp` defaultNow

## 4. Алгоритм работы ИИ-ассистента (`POST /api/chat`)
1. Сохранение сообщения пользователя в `chat_messages`.
2. Поиск релевантного ответа в `qa_entries` (`isActive = true`) с нормализацией, токенизацией и оценкой ключевых слов (`score >= 0.55`).
3. **Если найден ответ из админки**: инкремент `hitCount`, сохранение ответа с `source: 'admin_db'` и немедленный возврат без вызова LLM.
4. **Если ответа в админке нет**: запрос к `gemini-3.1-flash-lite` (или Groq) с контекстом услуг в UZS и контактов, автосохранение новой пары `(question, answer, source='ai')` в `qa_entries`, сохранение ответа в `chat_messages` (`source: 'ai'`).

## 5. Обратная связь и Telegram Mini App (`src/lib/telegram.ts`)
- `POST /api/feedback`:
  1. Валидация имени, узбекского телефона `+998...`, сообщения, источника (`web` / `telegram_mini_app`), опционального `initData`.
  2. Если передан `initData` и задан `TELEGRAM_BOT_TOKEN` — серверная проверка подписи `initData` по алгоритму Telegram WebApp (HMAC-SHA256 с ключом `"WebAppData"`).
  3. Запись заявки в `feedback_requests`.
  4. Отправка отформатированного сообщения в того же Telegram-бота (`https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/sendMessage` в `TELEGRAM_ADMIN_CHAT_ID`) и обновление поля `telegramSent`.
- Админ-маршруты: `GET /api/feedback`, `PATCH /api/feedback/[id]`, `DELETE /api/feedback/[id]` (защищены `requireAdmin()`).

## 6. Работа с БД через Neon CLI
- Применение схемы: `npx.cmd drizzle-kit push` + проверка через `neon.cmd` (`neon.cmd branches list`, `neon.cmd status`, `neon.cmd deploy`).
- Сид и проверка записей в БД через CLI/скрипты.
