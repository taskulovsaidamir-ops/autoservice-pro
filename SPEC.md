# SPEC — Техническая спецификация «APEX AUTO»

## 1. Технологический стек
- **Фреймворк**: Next.js (App Router, React 19, TypeScript 5)
- **Стилизация**: Tailwind CSS v4 + CSS-токены в `src/app/globals.css`
- **Анимации**: `motion` (React-анимации, переходы, виджет чата, `AnimatePresence`) + `gsap` (`ScrollTrigger` для секций, параллакс-акцентов и счётчиков)
- **Иконки**: `lucide-react`
- **База данных**: Neon Serverless PostgreSQL (`@neondatabase/serverless`) + Drizzle ORM (`drizzle-orm`, `drizzle-kit`)
- **ИИ-провайдеры**:
  - Основной: Google Gemini (`@google/genai`, модель `gemini-3.1-flash-lite`)
  - Альтернативный / Fallback: Groq (`groq-sdk`, модель `llama-3.3-70b-versatile`)
  - Выбор провайдера через `AI_PROVIDER` (`gemini` | `groq`) с автоматическим fallback на второй ключ, если первый не задан или недоступен.
- **Валидация**: `zod`
- **Тестирование**: `@playwright/test` (E2E)

## 2. Схема базы данных (`src/db/schema.ts`)

### 2.1. `site_content`
Хранит редактируемый из админки контент секций лендинга:
- `id`: `serial` PK
- `sectionKey`: `text` unique (`hero`, `stats`, `about`, `process`, `testimonials`, `contacts`)
- `data`: `jsonb` (структурированный JSON секции)
- `updatedAt`: `timestamp` defaultNow

### 2.2. `services`
Каталог услуг автосервиса:
- `id`: `serial` PK
- `title`: `text` not null
- `category`: `text` not null
- `description`: `text` not null
- `priceFrom`: `integer` not null (в рублях или условной валюте, отображается форматированно)
- `duration`: `text` not null (например, «1–2 часа»)
- `isActive`: `boolean` default `true` not null
- `sortOrder`: `integer` default `0` not null
- `createdAt`: `timestamp` defaultNow
- `updatedAt`: `timestamp` defaultNow

### 2.3. `qa_entries`
База знаний вопросов и ответов для ИИ-ассистента:
- `id`: `serial` PK
- `question`: `text` not null
- `normalizedQuestion`: `text` not null
- `answer`: `text` not null
- `keywords`: `text[]` (массив ключевых слов/фраз)
- `source`: `text` not null (`'admin'` | `'ai'`)
- `isActive`: `boolean` default `true` not null
- `hitCount`: `integer` default `0` not null
- `createdAt`: `timestamp` defaultNow
- `updatedAt`: `timestamp` defaultNow

### 2.4. `chat_sessions`
Сессии чата посетителей:
- `id`: `uuid` PK defaultRandom
- `visitorName`: `text`
- `createdAt`: `timestamp` defaultNow
- `updatedAt`: `timestamp` defaultNow

### 2.5. `chat_messages`
Сообщения диалогов (поддерживают редактирование и удаление):
- `id`: `serial` PK
- `sessionId`: `uuid` FK -> `chat_sessions.id` (onDelete cascade)
- `role`: `text` not null (`'user'` | `'assistant'`)
- `content`: `text` not null
- `source`: `text` not null (`'user'` | `'admin_db'` | `'ai'`)
- `qaEntryId`: `integer` FK -> `qa_entries.id` (onDelete set null)
- `isEdited`: `boolean` default `false` not null
- `createdAt`: `timestamp` defaultNow
- `updatedAt`: `timestamp` defaultNow

## 3. Алгоритм работы ИИ-ассистента (`POST /api/chat`)
1. Валидация тела запроса (`sessionId` опционален, `message` не пустой).
2. Создание или получение `chat_sessions`.
3. Сохранение сообщения пользователя в `chat_messages` (`role: 'user'`, `source: 'user'`).
4. **Поиск в `qa_entries`** (`where isActive = true`):
   - Нормализация текста: `toLowerCase()`, удаление пунктуации, лишних пробелов.
   - Оценка совпадения:
     - Точное совпадение `normalizedQuestion` -> score `1.0`.
     - Вхождение ключевых слов (`keywords`) + пересечение значимых токенов (длиной >= 3 символов, Jaccard/coverage score) + триграммное/подстроковое сходство.
   - Порог релевантности: `score >= 0.55`.
5. **Ветка А (найдено в БД админки)**:
   - Инкрементировать `hitCount` у найденной записи `qa_entries`.
   - Сохранить ответ в `chat_messages` (`role: 'assistant'`, `source: 'admin_db'`, `qaEntryId`).
   - Вернуть `{ sessionId, userMessage, assistantMessage, matchedFrom: 'admin_db' }`.
6. **Ветка Б (не найдено в БД админки -> вызов ИИ-агента)**:
   - Загрузить актуальный список услуг (`services`) и контактов (`site_content`) для контекста.
   - Сформировать системный промпт: ассистент техцентра APEX AUTO отвечает чётко, вежливо, на русском языке, опираясь на прайс и график работы.
   - Вызвать выбранного провайдера (`gemini-3.1-flash-lite` или Groq `llama-3.3-70b-versatile`).
   - Сохранить новую пару вопрос-ответ в `qa_entries` (`source: 'ai'`, `isActive: true`).
   - Сохранить ответ ассистента в `chat_messages` (`role: 'assistant'`, `source: 'ai'`, `qaEntryId: newQa.id`).
   - Вернуть `{ sessionId, userMessage, assistantMessage, matchedFrom: 'ai', createdQaId: newQa.id }`.

## 4. API-эндпоинты
- `GET /api/health` — проверка доступности приложения и БД.
- `GET /api/chat?sessionId=...` — загрузка истории сообщений сессии.
- `POST /api/chat` — отправка вопроса, поиск в БД или вызов ИИ + автосохранение в БД.
- `PATCH /api/messages/[id]` — редактирование текста сообщения (в чате или админке).
- `DELETE /api/messages/[id]` — удаление сообщения (в чате или админке).
- `GET /api/site-content` — получение всех секций контента сайта.
- `PUT /api/site-content` — обновление секции (только админ).
- `GET /api/services` — получение списка услуг (`?all=true` для админа).
- `POST /api/services`, `PATCH /api/services/[id]`, `DELETE /api/services/[id]` — CRUD услуг (только админ).
- `GET /api/qa`, `POST /api/qa`, `PATCH /api/qa/[id]`, `DELETE /api/qa/[id]` — CRUD базы знаний Q&A (только админ).
- `GET /api/admin/messages` — список последних диалогов и сообщений для админки (только админ).
- `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/session` — аутентификация администратора.

## 5. Безопасность админки
- Подписанный HMAC-SHA256 токен в `HttpOnly`, `SameSite=Lax` cookie `apex_admin_session`.
- Проверка сессии на сервере во всех защищённых API-маршрутах (`requireAdmin()`).
- В клиентских формах никогда не передавать и не логировать секреты (`GEMINI_API_KEY`, `GROQ_API_KEY`, `DATABASE_URL`).

## 6. Дизайн и анимации (учёт `design-taste-frontend` и `unslop`)
- Визуальная эстетика: тёмный индустриальный премиум-техцентр («графит + тёплый металлик + акцентный жёлто-оранжевый/медный калипер»), чёткая типографическая иерархия, отсутствие дешёвых радужных/фиолетовых AI-градиентов.
- **GSAP + ScrollTrigger**: поочерёдное появление блоков, параллакс технических элементов, плавная анимация числовых показателей, прогресс-линия этапов работы.
- **Motion**: микровзаимодействия карточек, плавная фильтрация категорий услуг, открытие/закрытие и сообщения виджета ИИ-ассистента.
- Соблюдение `prefers-reduced-motion` и корректный cleanup (`gsap.context()`).
