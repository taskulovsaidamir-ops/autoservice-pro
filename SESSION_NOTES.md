# SESSION_NOTES — Памятка состояния проекта

Файл используется для фиксации всех критических решений, состояния задач и прогресса перед выполнением команды `/compact` (при приближении контекста к 200k токенов).

## Текущий статус
- **Этап**: Все 6 этапов из `TASKS.md` полностью выполнены и протестированы (`lint`, `tsc`, `build`, `playwright test`: 3/3 passed). Проект синхронизирован с GitHub и Neon PostgreSQL.
- **Папка проекта**: `d:\Saidamir\autoservice-pro`
- **Локализация**: Узбекистан — цены в **узбекских сумах (`сум` / `UZS`)**, телефоны в формате **`+998 (XX) XXX-XX-XX`**.
- **Порядок дальнейших шагов**:
  - Шаг 3: Визуальная часть (лендинг + виджет ИИ-ассистента + UI админ-панели) с опорой на `.agents/skills/design-taste-frontend` и `.agents/skills/unslop`.
  - Шаг 4: Работа с БД через Neon CLI + обновление схемы (`feedback_requests`, UZS, `+998`) + Backend API + Gemini 3.1 Flash-Lite / Groq.
  - Шаг 5: Telegram Mini App + отправка заявок обратной связи в того же Telegram-бота и отображение в админке.
  - Шаг 6: Финальные E2E тесты Playwright, линтеры, сборка.

## Принятые архитектурные решения
1. Локальные скиллы: `.agents/skills/design-taste-frontend`, `unslop`, `remotion`, `remotion-render`, `hyperframes`, `motion-doctrine`, `seam-craft`.
2. Фоновое видео Hero: бесшовная 8-секундная композиция `src/remotion/HeroBgComposition.tsx`, отрендерена через Remotion и оптимизирована через `ffmpeg-static` в `public/hero-bg.mp4` (728 КБ, 1280×720, 30 fps) + постер `public/hero-bg-poster.jpg`.
3. Приоритет ответа ассистента: сначала поиск в `qa_entries` (БД админки), при отсутствии релевантного ответа — запрос в LLM (`gemini-3.1-flash-lite` или Groq) с автоматическим сохранением пары `(question, answer, source='ai')` в `qa_entries`.
3. Сообщения чата поддерживают редактирование и удаление как из виджета, так и из админ-панели.
4. Заявки обратной связи (с сайта и из Telegram Mini App) сохраняются в `feedback_requests`, видны в `/admin` и отправляются в того же Telegram-бота.
5. Все операции с БД Neon выполняются через **Neon CLI** (`neon.cmd`) и Drizzle.
6. Особенности Windows PowerShell: всегда использовать `npm.cmd`, `npx.cmd`, `neon.cmd`.

## Внешние подключения
- GitHub: `https://github.com/taskulovsaidamir-ops/autoservice-pro.git`
- Neon Project: `shy-hall-94137803` (name `"222"`, org `org-divine-base-73965764`, branch `production`, region `aws-eu-central-1`)
- `.env.local`: настроены `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `GEMINI_API_KEY`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`.
- Для Шага 5 понадобятся `TELEGRAM_BOT_TOKEN` и `TELEGRAM_ADMIN_CHAT_ID`.
