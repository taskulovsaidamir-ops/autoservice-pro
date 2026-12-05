import { expect, test } from "@playwright/test";
import { config as loadEnv } from "dotenv";

loadEnv({ path: ".env.local" });
loadEnv();

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD?.trim() || "apex-admin-2026";

test.describe("APEX AUTO — E2E сценарии", () => {
  test("1. Публичный сайт: цены в UZS, номера +998, фильтры услуг и калькулятор", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { level: 1 })
    ).toBeVisible();

    const heroVideo = page.getByTestId("hero-bg-video");
    await expect(heroVideo).toBeVisible();
    await expect(heroVideo.locator("source")).toHaveAttribute(
      "src",
      "/hero-bg.mp4"
    );

    const videoRes = await page.request.get("/hero-bg.mp4");
    expect(videoRes.status()).toBe(200);
    expect(videoRes.headers()["content-type"]).toContain("video/mp4");

    const posterRes = await page.request.get("/hero-bg-poster.jpg");
    expect(posterRes.status()).toBe(200);

    await expect(page.getByText("+998 (71) 200-48-30").first()).toBeVisible();
    await expect(page.getByText(/сум/).first()).toBeVisible();

    const engineTab = page.getByRole("tab", { name: "Двигатель и КПП" });
    await engineTab.click();
    await expect(
      page.getByRole("heading", { name: /Замена масла в АКПП/i })
    ).toBeVisible();

    const allTab = page.getByRole("tab", { name: "Все услуги" });
    await allTab.click();
    await expect(
      page.getByRole("heading", { name: /Компьютерная диагностика/i })
    ).toBeVisible();

    // Переход в мини-игру по отдельной кнопке в шапке
    const headerGameBtn = page.getByTestId("header-game-button");
    await expect(headerGameBtn).toBeVisible();
    await headerGameBtn.click();
    await expect(page).toHaveURL(/\/game$/);

    // Проверка мини-игры Perfect Shift на странице /game
    await expect(page.getByRole("link", { name: "На главную" })).toBeVisible();
    const gameSection = page.getByRole("main").getByTestId("perfect-shift-game");
    await expect(gameSection).toBeVisible();
    await gameSection
      .getByRole("button", { name: /Старт — поймать скидку/i })
      .click();
    const shiftBtn = gameSection.getByRole("button", {
      name: /ПЕРЕКЛЮЧИТЬ/i,
    });
    await expect(shiftBtn).toBeVisible();
    await shiftBtn.click();
    await shiftBtn.click();
    await shiftBtn.click();
    await expect(
      gameSection.getByRole("button", {
        name: /Улучшить результат|Сыграть ещё раз/i,
      })
    ).toBeVisible();
  });

  test("2. ИИ-ассистент + 3. Обратная связь + Админка CRUD и автосохранение Q&A", async ({
    page,
  }) => {
    const uniqueId = `E2E-${Date.now()}`;
    const newQuestion = `${uniqueId} Сколько стоит замена лобового стекла с калибровкой камеры?`;
    const feedbackComment = `${uniqueId} Нужна запись на диагностику ходовой завтра утром.`;

    await page.goto("/");

    // Открыть фиксированный виджет ИИ-ассистента
    await page.getByRole("button", { name: "Открыть ИИ-ассистента" }).click();
    const assistantPanel = page.getByRole("region", {
      name: "ИИ-ассистент автосервиса",
    });
    await expect(assistantPanel).toBeVisible();

    // Вопрос из базы админки
    const chatInput = assistantPanel.getByLabel("Вопрос ИИ-ассистенту");
    await chatInput.fill("Сколько стоит компьютерная диагностика?");
    await assistantPanel.getByRole("button", { name: "Отправить вопрос" }).click();

    await expect(assistantPanel.getByText("База админки").nth(1)).toBeVisible();
    await expect(assistantPanel.getByText(/220 000 сум/)).toBeVisible();

    // Новый вопрос -> уходит в ИИ / fallback и автосохраняется в qa_entries
    await chatInput.fill(newQuestion);
    await assistantPanel.getByRole("button", { name: "Отправить вопрос" }).click();

    await expect(assistantPanel.getByText("ИИ-ассистент").first()).toBeVisible({
      timeout: 20_000,
    });

    // Редактирование сообщения пользователя
    const messageCountBefore = await assistantPanel
      .getByTestId("chat-message-item")
      .count();

    const editButtons = assistantPanel.getByRole("button", {
      name: "Редактировать сообщение",
    });
    await editButtons.first().click();

    const editTextarea = assistantPanel.getByLabel(
      "Редактировать текст сообщения"
    );
    await editTextarea.fill("Сколько стоит компьютерная диагностика? (уточнено)");
    await assistantPanel.getByRole("button", { name: "Сохранить" }).click();

    await expect(assistantPanel.getByText("(изменено)").first()).toBeVisible();

    // Удаление сообщения в чате
    const deleteButtons = assistantPanel.getByRole("button", {
      name: "Удалить сообщение",
    });
    await deleteButtons.first().click();

    await expect(assistantPanel.getByTestId("chat-message-item")).toHaveCount(
      messageCountBefore - 1
    );

    // Закрыть ассистент и отправить форму обратной связи
    await assistantPanel
      .getByRole("button", { name: "Свернуть чат ассистента" })
      .click();

    const contactsSection = page.locator("#contacts");
    await contactsSection.getByLabel(/Ваше имя/i).fill("Тест Клиент");
    await contactsSection.getByLabel(/Телефон \(UZ\)/i).fill("907778899");
    await contactsSection.getByLabel(/Марка и модель авто/i).fill("Chevrolet Cobalt");
    await contactsSection.getByLabel(/Комментарий или вопрос/i).fill(feedbackComment);
    await contactsSection.getByRole("button", { name: "Отправить заявку" }).click();

    await expect(contactsSection.getByText("Заявка принята!")).toBeVisible();

    // Перейти в админ-панель и проверить сохранённые данные + cleanup
    await page.goto("/admin");
    await page.getByLabel("Пароль администратора").fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Войти в панель управления" }).click();

    await expect(page.getByText("APEX AUTO · Admin")).toBeVisible();

    // Проверить сохранение контента
    await page.getByRole("button", { name: "Сохранить Hero" }).click();
    await expect(page.getByRole("button", { name: "Сохранено" })).toBeVisible();

    // Проверить, что новый вопрос от ИИ записался в Базу Q&A, и удалить его
    await page.getByRole("button", { name: "База Q&A" }).click();
    const qaSearch = page.getByPlaceholder("Поиск по вопросам и ответам...");
    await qaSearch.fill(uniqueId);
    await expect(page.getByText(newQuestion)).toBeVisible();
    await page.getByRole("button", { name: "Удалить Q&A" }).first().click();
    await expect(page.getByText(newQuestion)).toHaveCount(0);

    // Проверить вкладку Заявки -> сменить статус и удалить тестовую заявку
    await page.getByRole("button", { name: "Заявки" }).click();
    await expect(page.getByText(feedbackComment)).toBeVisible();
    const statusSelect = page.getByLabel("Статус заявки Тест Клиент").first();
    await statusSelect.selectOption("in_progress");
    await expect(statusSelect).toHaveValue("in_progress");

    await page
      .getByRole("button", { name: "Удалить заявку Тест Клиент" })
      .first()
      .click();
    await expect(page.getByText(feedbackComment)).toHaveCount(0);
  });

  test("4. Telegram Mini App: распознавание WebApp и предзаполнение имени", async ({
    page,
  }) => {
    await page.route("https://telegram.org/js/telegram-web-app.js", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/javascript",
        body: "/* mocked telegram-web-app.js */",
      })
    );

    await page.addInitScript(() => {
      window.Telegram = {
        WebApp: {
          initData: "query_id=e2e-test",
          initDataUnsafe: {
            user: {
              id: 987654321,
              first_name: "Alisher",
              last_name: "Telegram",
              username: "alisher_uz",
            },
          },
          platform: "tdesktop",
          ready: () => {},
          expand: () => {},
        },
      };
    });

    await page.goto("/");

    await expect(page.getByTestId("telegram-mini-app-badge")).toBeVisible();
    await expect(
      page.locator("#contacts").getByLabel(/Ваше имя/i)
    ).toHaveValue("Alisher Telegram");
  });
});
