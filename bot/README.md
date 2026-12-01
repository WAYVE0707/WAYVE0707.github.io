# Бот клуба ЖИВА

Принимает заявки и вопросы с сайта, присылает их в Telegram, ответы уходят человеку в бота.
Работает на Cloudflare Workers — **без сервера, бесплатно, всегда онлайн**.

## Что делает

- `POST /lead` — сайт отправляет заявку → владельцу приходит сообщение в Telegram.
- `POST /tg` — вебхук Telegram:
  - человек пишет боту → владелец получает сообщение с кнопкой «Ответить»;
  - владелец нажимает «Ответить», печатает текст → человек получает ответ.

## Установка (10 минут, один раз)

1. **Бот.** В Telegram: `@BotFather` → `/newbot` → имя `ЖИВА` → юзернейм, например `zhiva_anapa_bot`.
   Пришлите токен вида `1234567890:AA...` — он нужен для деплоя.
2. **Cloudflare** (бесплатно): https://dash.cloudflare.com/sign-up → Workers & Pages.
3. Деплой:

```bash
npm i -g wrangler
wrangler login
cd bot
wrangler kv namespace create STATE      # скопировать id в wrangler.toml
wrangler secret put BOT_TOKEN           # вставить токен
wrangler secret put WEBHOOK_SECRET      # любой пароль, например zhiva-2026
wrangler deploy
```

4. Вебхук:

```bash
curl "https://api.telegram.org/bot<ТОКЕН>/setWebhook?url=https://<worker>.workers.dev/tg&secret_token=zhiva-2026"
```

5. В `app/src/content.ts` вписать:

```ts
botUsername: 'zhiva_anapa_bot',
formEndpoint: 'https://<worker>.workers.dev/lead',
```

и запушить — заявки с сайта пойдут прямо в Telegram.

## Проверка

```bash
curl -X POST https://<worker>.workers.dev/lead \
  -H "Content-Type: application/json" \
  -d '{"type":"book","name":"Тест","contact":"@test","message":"проверка"}'
```

В Telegram владельцу должно прийти сообщение «🟢 Запись с сайта ЖИВА».
