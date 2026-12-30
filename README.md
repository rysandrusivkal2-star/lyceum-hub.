# LYCEUM HUB — Telegram Mini App + GitHub Pages

Це фронтенд сайту, який відкривається всередині Telegram як Mini App.

## Публікація сайту безкоштовно на GitHub Pages
1. Створіть репозиторій `lyceum-hub` на GitHub.
2. Завантажте в корінь репозиторію вміст папки `site` (index.html, styles.css, app.js).
3. Відкрийте Settings → Pages.
4. У Build and deployment виберіть Deploy from a branch.
5. Branch: `main`, folder: `/ (root)`, натисніть Save.
6. Через кілька хвилин сайт матиме адресу `https://ВАШ-ЛОГІН.github.io/lyceum-hub/`.

## Підключення до Telegram
1. У BotFather відкрийте `/mybots` → оберіть LYCEUM HUB → Bot Settings → Menu Button → Configure menu button.
2. Вкажіть назву кнопки, наприклад `Відкрити портал`, і URL GitHub Pages.
3. Альтернатива — налаштувати Main Mini App у BotFather, якщо цей пункт доступний для бота.
4. Користувач натискає кнопку в чаті з ботом і відкриває сайт усередині Telegram.

## Підключення даних
У `site/app.js` замініть `API_BASE` на адресу опублікованого Cloudflare Worker.
Поточний макет сайту очікує API:
- `GET /api/news` → `{ "items": [{ "body": "...", "created_at": "...", "title": "..." }] }`
- `GET /api/polls` → `{ "items": [{ "id": 1, "question": "...", "is_closed": false, "voted": false, "options": [{ "option_index": 0, "label": "Так", "votes": 0 }] }] }`
- `POST /api/vote` із JSON `{ "poll_id": 1, "option_index": 0 }`

Це пакет фронтенду та інструкція. Для живих даних потрібен API на Cloudflare Worker і D1, який перевіряє Telegram WebApp initData на сервері. Не довіряйте user ID, надісланому браузером без криптографічної перевірки initData.
