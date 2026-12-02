# TASKS — План реализации проекта «APEX AUTO»

> **Правила ведения задач:**
> - Работаем строго поэтапно по этому файлу.
> - Все цены на сайте, в БД, ИИ-ассистенте и админке — в **узбекских сумах (`сум` / `UZS`)**, телефоны — в формате **`+998 (XX) XXX-XX-XX`**.
> - После каждого завершённого большого шага: `npm.cmd run lint`, `npx.cmd tsc --noEmit`, `npm.cmd run build`, затем `git commit` и `git push` в GitHub.
> - При работе с БД (Neon) используем **Neon CLI** (`neon.cmd`).
> - Перед приближением контекста к 200k токенов фиксируем всё важное в `SESSION_NOTES.md` и выполняем `/compact`.
> - E2E-тесты Playwright и финальный прогон — в самом последнем шаге.

---

## Шаг 1 — Инициализация проекта, локальные скиллы, документация и Git
- [x] Создать Next.js проект в `d:\Saidamir\autoservice-pro` (App Router, TypeScript, Tailwind CSS, ESLint, `src/`).
- [x] Установить зависимости: `motion`, `gsap`, `lucide-react`, `drizzle-orm`, `@neondatabase/serverless`, `@google/genai`, `groq-sdk`, `zod`, `dotenv`, `drizzle-kit`, `tsx`, `@playwright/test`.
- [x] Подключить локальные скиллы в `.agents/skills/`: `design-taste-frontend` (`tasteskill.dev`) и `unslop`.
- [x] Создать `PRD.md`, `SPEC.md`, `TASKS.md`, `SESSION_NOTES.md`, `.env.example`.
- [x] Проверить `lint`, `tsc`, `build`, сделать первый коммит и `git push` в GitHub.

## Шаг 2 — Первичное подключение Neon CLI и проверка среды
- [x] Установить `neon@latest`, выполнить `neon init` и `neon deploy` (подключён проект `still-night-12291663`, ветка `production`).
- [x] Настроить `src/db/index.ts`, `drizzle.config.ts`, базовую схему `src/db/schema.ts`, сид и `/api/health`.
- [x] Проверить `lint`, `tsc`, `build`, `/api/health` -> `git commit` & `git push`.

## Шаг 3 — Визуальная часть (Публичный сайт + Виджет ИИ-ассистента + UI Админ-панели)
- [x] Прочитать локальные `.agents/skills/design-taste-frontend/SKILL.md` и `.agents/skills/unslop/SKILL.md` перед проектированием UI.
- [x] Настроить дизайн-систему в `src/app/globals.css` и `src/app/layout.tsx` (шрифты, цветовая система, без шаблонных AI-градиентов).
- [x] Разработать типизированные клиентские компоненты публичного лендинга «APEX AUTO» (все цены в **UZS / сум**, телефоны **`+998`**):
  - [x] Header / Navigation (адаптив + быстрый скролл + ссылка в `/admin`).
  - [x] Hero-секция с GSAP/Motion хореографией.
  - [x] Секция услуг и цен в **UZS** с фильтрацией по категориям.
  - [x] Секция статистики и преимуществ (анимированные счётчики GSAP).
  - [x] Секция этапов работы (ScrollTrigger-линия прогресса) и отзывов.
  - [x] Секция контактов (Ташкент, `+998`) и форма обратной связи / записи на сервис.
- [x] Реализовать UI фиксированного ИИ-ассистента снизу справа (`fixed bottom-5 right-5`, история сообщений, метки источника `База админки` / `ИИ`, кнопки редактирования и удаления сообщений).
- [x] Реализовать UI админ-панели (`/admin`): экран входа и вкладки («Контент сайта», «Услуги и цены (UZS)», «База Q&A», «Сообщения чата», «Заявки / Обратная связь»).
- [x] Проверить `lint`, `tsc`, `build` -> `git commit` & `git push`.

## Шаг 4 — База данных через Neon CLI + Backend API + ИИ (Gemini 3.1 Flash-Lite / Groq)
- [ ] Добавить таблицу `feedback_requests` в `src/db/schema.ts`, обновить `src/db/seed-data.ts` (цены в **UZS**, телефоны **`+998`**, адрес Ташкент, Q&A про цены в сумах).
- [ ] Применить изменения в Neon через **Neon CLI** (`neon.cmd` + `npx.cmd drizzle-kit push --force`) и перезапустить/обновить сид в Neon.
- [ ] Реализовать поиск по базе админки `src/lib/qa-matcher.ts` и интеграцию ИИ `src/lib/ai.ts` (`gemini-3.1-flash-lite` + Groq fallback).
- [ ] Реализовать API чата `GET/POST /api/chat` (сначала БД админки -> иначе ИИ + автозапись пары вопрос-ответ в `qa_entries`) и `PATCH/DELETE /api/messages/[id]`.
- [ ] Реализовать авторизацию админа (`src/lib/auth.ts`, `/api/admin/login`, `/api/admin/logout`, `/api/admin/session`) и CRUD API (`site-content`, `services`, `qa`, `admin/messages`, `feedback`).
- [ ] Связать весь UI (главная страница, виджет ИИ-ассистента, форма обратной связи, `/admin`) с реальными данными и API Neon.
- [ ] Проверить `lint`, `tsc`, `build` -> `git commit` & `git push`.

## Шаг 5 — Telegram Mini App и отправка заявок обратной связи в Telegram-бота
- [ ] Подключить Telegram WebApp SDK (`https://telegram.org/js/telegram-web-app.js`) и реализовать `TelegramMiniAppProvider` (`ready()`, `expand()`, тема/safe-area, автоопределение запуска внутри Telegram, предзаполнение данных пользователя).
- [ ] Реализовать `src/lib/telegram.ts`:
  - [ ] Валидация Telegram `initData` (HMAC-SHA256).
  - [ ] Отправка всех заявок обратной связи (и с сайта, и из Telegram Mini App) в одного и того же Telegram-бота (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_CHAT_ID`) с сохранением статуса доставки `telegramSent` в БД и отображением в `/admin`.
- [ ] Добавить в админ-панель отображение источника заявки (`Сайт` / `Telegram Mini App`), статус отправки в Telegram и кнопку повторной отправки при ошибке.
- [ ] Подготовить пошаговую инструкцию подключения бота через `@BotFather` (токен + Web App Menu Button).
- [ ] Проверить `lint`, `tsc`, `build` -> `git commit` & `git push`.

## Шаг 6 — Финальное E2E-тестирование (Playwright), аудит `unslop`, линтеры и сборка
- [ ] Настроить `playwright.config.ts` и написать E2E-тесты (`tests/e2e/autoservice.spec.ts`):
  - [ ] Главная страница: цены в UZS, номера `+998`, анимации и переключение категорий услуг.
  - [ ] Виджет ИИ-ассистента: ответ из БД админки, новый вопрос -> автосохранение в БД, редактирование и удаление сообщения.
  - [ ] Форма обратной связи: отправка заявки -> сохранение в БД и отображение в админ-панели.
  - [ ] Админ-панель: вход, обновление контента сайта и проверка на главной, CRUD Q&A, управление заявками.
  - [ ] Режим Telegram Mini App: проверка эмуляции `window.Telegram.WebApp` и отправки заявки с источником `telegram_mini_app`.
- [ ] Запустить `npm.cmd run lint`, `npx.cmd tsc --noEmit`, `npm.cmd run build`, `npx.cmd playwright test`.
- [ ] Проверить `unslop` / визуально через Playwright и выполнить финальный `git commit` & `git push`.
