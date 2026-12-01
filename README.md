# Афиша клуба ЖИВА

Отдельный сайт-афиша: ближайшие живые встречи, запись, переход в Telegram-канал.

## Структура

```
app/                 — Vite + React + TS
  src/content.ts     — ВСЁ наполнение: тексты, даты, темы, контакты, FAQ
  src/styles.css     — тёмная дизайн-система (палитра от логотипа: слива → бирюза)
  src/components/    — Nav, Hero, Afisha, Practice, HowItGoes, Signup, Faq, Footer
  public/            — логотип (logo-mark.png, logo-full.png)
.github/workflows/   — автодеплой на GitHub Pages
```

## Как менять контент

1. Править `app/src/content.ts` — даты встреч, темы, телефон, ссылку на канал.
2. `npm run dev` — локальный просмотр на http://localhost:5175
3. `git push` — сайт обновится сам за минуту.

## Адрес

https://wayve0707.github.io/zhiva-afisha/

## Дальше

- свой домен (zhiva-anapa.ru) вместо github.io
- личный кабинет + статистика (нужен бэкенд)
