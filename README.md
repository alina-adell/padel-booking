# Padel Booking — Panorama Mar (Punta Prima)

PWA для бронирования падел-кортов для жильцов урбанизации Panorama Mar.

## Стек

- **Next.js 14** (App Router)
- **Tailwind CSS**
- **Supabase** (PostgreSQL + Auth + Edge Functions)

## Запуск локально

```bash
# 1. Установи зависимости
npm install

# 2. Создай файл переменных окружения
cp .env.local.example .env.local
# Заполни NEXT_PUBLIC_SUPABASE_URL и NEXT_PUBLIC_SUPABASE_ANON_KEY

# 3. Запусти dev-сервер
npm run dev
```

Открой [http://localhost:3000](http://localhost:3000) — тебя перенаправит на `/panorama-mar`.

---

## Настройка Supabase

### 1. Создай проект

- Зайди на [supabase.com](https://supabase.com) → **New Project**
- Регион: Frankfurt или London

### 2. Создай таблицы

- В Supabase Dashboard → **SQL Editor**
- Вставь содержимое файла `supabase/schema.sql` и нажми **Run**

### 3. Добавь переменные

В файле `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
```

### 4. Staff (охрана) — регистрация

- Supabase → **Authentication** → **Users** → **Add user**
- Email: `security@panorama-mar.com`
- Password: придумай надёжный

### 5. Фото урбанизации

- Supabase → **Storage** → создай bucket `photos` (public)
- Загрузи фото → скопируй URL
- В SQL Editor:
  ```sql
  update urbanizations
  set photo_url = 'https://xxxx.supabase.co/storage/v1/object/public/photos/panorama-mar.jpg'
  where slug = 'panorama-mar';
  ```

---

## Telegram-уведомления для охраны

### 1. Создай бота

- Напиши [`@BotFather`](https://t.me/BotFather) → `/newbot`
- Скопируй **токен**

### 2. Получи ID группы охраны

- Добавь бота в группу → напиши `/start`
- Открой: `https://api.telegram.org/bot<TOKEN>/getUpdates`
- Найди `"chat":{"id": -xxxxxxxxxx}` → это и есть `tg_chat_id`

### 3. Добавь chat_id в базу

```sql
update urbanizations
set tg_chat_id = '-100xxxxxxxxxx'
where slug = 'panorama-mar';
```

### 4. Задеплой Edge Functions

```bash
# Установи Supabase CLI
npm install -g supabase

supabase login
supabase link --project-ref your-project-ref

# Задай секреты
supabase secrets set TELEGRAM_BOT_TOKEN=your-token

# Задеплой
supabase functions deploy notify-telegram
supabase functions deploy telegram-webhook
```

### 5. Настрой Database Webhook

- Supabase → **Database** → **Webhooks** → **Create webhook**
- Table: `bookings` | Event: `INSERT`
- URL: `https://<project-ref>.supabase.co/functions/v1/notify-telegram`

### 6. Зарегистрируй Telegram Webhook

```
https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<project-ref>.supabase.co/functions/v1/telegram-webhook
```

---

## Структура URL

| URL             | Описание                                 |
| --------------- | ---------------------------------------- |
| `/panorama-mar` | Страница бронирования Panorama Mar       |
| `/login`        | Вход для охраны                          |
| `/admin`        | Панель охраны (список броней + удаление) |

Для другой урбанизации: добавь запись в таблицу `urbanizations` с новым `slug` — и URL `/new-slug` заработает автоматически.

---

## Deploy на Vercel

```bash
# Установи Vercel CLI
npm install -g vercel

vercel --prod
```

Добавь переменные окружения в Vercel Dashboard:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
