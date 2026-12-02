# TASKS — План реализации проекта «APEX AUTO»

> **Правила ведения задач:**
> - После каждого завершённого большого шага проверяем `npm.cmd run lint`, `npx.cmd tsc --noEmit`, `npm.cmd run build`.
> - После каждого завершённого шага делаем `git commit` и `git push` в GitHub.
> - Перед приближением контекста к 200k токенов фиксируем все ключевые детали в `SESSION_NOTES.md` и выполняем `/compact`.
> - E2E тесты Playwright и финальная проверка — в последнем шаге.

---

## Шаг 1 — Инициализация проекта, локальные скиллы, документация и Git
- [x] Создать Next.js проект в `d:\Saidamir\autoservice-pro` (App Router, TypeScript, Tailwind CSS, ESLint, `src/`).
- [x] Установить зависимости: `motion`, `gsap`, `lucide-react`, `drizzle-orm`, `@neondatabase/serverless`, `@google/genai`, `groq-sdk`, `zod`, `dotenv`, `drizzle-kit`, `tsx`, `@playwright/test`.
- [x] Подключить локальные скиллы в `.agents/skills/`: `design-taste-frontend` (`tasteskill.dev`) и `unslop`.
- [x] Создать `PRD.md`, `SPEC.md`, `TASKS.md`, `SESSION_NOTES.md`, `.env.example`.
- [x] Проверить `lint`, `tsc`, `build` и сделать первый локальный коммит.
- [x] Привязать удалённый репозиторий GitHub и выполнить `git push` Шага 1.

## Шаг 2 — База данных Neon + Drizzle ORM и начальный сид
- [x] Настроить `src/db/index.ts` (подключение `@neondatabase/serverless` + `drizzle-orm/neon-http`) и `drizzle.config.ts`.
- [x] Описать схему таблиц `site_content`, `services`, `qa_entries`, `chat_sessions`, `chat_messages` в `src/db/schema.ts`.
- [x] Написать идемпотентный скрипт/модуль сидирования (`src/db/seed.ts`) с реалистичным контентом автосервиса и стартовой базой вопросов-ответов.
- [x] Применить схему в Neon (`npx.cmd drizzle-kit push`) и запустить сид.
- [x] Проверить `lint`, `tsc`, `build` -> `git commit` & `git push`.

## Шаг 3 — Backend API, поиск по БД админки, интеграция Gemini 3.1 Flash-Lite / Groq и авторизация
- [ ] Реализовать сервис нормализации текста и поиска по `qa_entries` (`src/lib/qa-matcher.ts`).
- [ ] Реализовать ИИ-провайдер (`src/lib/ai.ts`) с поддержкой `gemini-3.1-flash-lite` (`@google/genai`) и Groq (`groq-sdk`).
- [ ] Реализовать API чата `GET/POST /api/chat` (сначала БД админки -> иначе ИИ + автозапись в `qa_entries`).
- [ ] Реализовать `PATCH/DELETE /api/messages/[id]` для редактирования и удаления сообщений.
- [ ] Реализовать авторизацию админа (`src/lib/auth.ts`, `/api/admin/login`, `/api/admin/logout`, `/api/admin/session`).
- [ ] Реализовать CRUD API для `site_content`, `services`, `qa_entries` и просмотра сообщений `/api/admin/messages`.
- [ ] Проверить `lint`, `tsc`, `build` -> `git commit` & `git push`.

## Шаг 4 — Публичный сайт автосервиса (Motion + GSAP, скиллы tasteskill + unslop)
- [ ] Прочитать локальные `.agents/skills/design-taste-frontend/SKILL.md` и `.agents/skills/unslop/SKILL.md` перед проектированием UI.
- [ ] Разработать дизайн-систему в `src/app/globals.css` и `src/app/layout.tsx` (шрифты, палитра, токены).
- [ ] Реализовать секции лендинга на основе данных из БД (`Hero`, `Services`, `Stats`, `Process`, `Testimonials`, `Contacts/Booking`, `Header/Footer`).
- [ ] Проработать живую хореографию анимаций через `gsap` (`ScrollTrigger`) и `motion`.
- [ ] Проверить `lint`, `tsc`, `build` -> `git commit` & `git push`.

## Шаг 5 — Фиксированный ИИ-ассистент (справа внизу) и Админ-панель (`/admin`)
- [ ] Реализовать виджет ИИ-ассистента `src/components/AiAssistantWidget.tsx` (`fixed bottom-5 right-5`, история, индикатор источника ответа, редактирование и удаление сообщений прямо в чате).
- [ ] Реализовать страницу `/admin` (`src/app/admin/page.tsx` и модули вкладок):
  - [ ] Авторизация администратора.
  - [ ] Редактирование контента сайта.
  - [ ] Управление услугами и ценами.
  - [ ] Управление базой знаний Q&A (метки `Admin` / `AI`, добавление, редактирование, удаление).
  - [ ] Модерация сообщений чата (просмотр, редактирование, удаление).
- [ ] Проверить `lint`, `tsc`, `build` -> `git commit` & `git push`.

## Шаг 6 — Финальное E2E тестирование (Playwright), линтеры, сборка и релиз
- [ ] Настроить `playwright.config.ts` и написать E2E-тесты (`tests/e2e/autoservice.spec.ts`):
  - [ ] Главная страница, секции и загрузка услуг из БД.
  - [ ] Виджет ИИ-ассистента: ответ из БД админки, новый вопрос -> автосохранение в БД, редактирование и удаление сообщения.
  - [ ] Админ-панель: логин, изменение контента сайта -> отображение на главной, CRUD Q&A, редактирование/удаление сообщений.
- [ ] Запустить полную проверку: `npm.cmd run lint`, `npx.cmd tsc --noEmit`, `npm.cmd run build`, `npx.cmd playwright test`.
- [ ] Визуальная проверка и финальный аудит.
- [ ] Финальный `git commit` и `git push` в GitHub.
