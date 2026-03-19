// Supabase Edge Function: notify-telegram
// Triggered by Database Webhook on INSERT into "bookings" table.
// Deploy with: supabase functions deploy notify-telegram

import { serve } from "https://deno.land/std@0.177.0/http/server.ts"

const TELEGRAM_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN")!
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!

serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 })
  }

  const { record } = await req.json()
  // record comes from Supabase database webhook on INSERT

  const { id, court_id, booking_date, time_slot, apartment_number } = record

  // Fetch court + urbanization info
  const courtRes = await fetch(
    `${SUPABASE_URL}/rest/v1/courts?id=eq.${court_id}&select=name,urb_id,urbanizations(name,tg_chat_id)`,
    {
      headers: {
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      },
    }
  )
  const courts = await courtRes.json()
  const court = courts[0]

  if (!court) {
    return new Response("Court not found", { status: 404 })
  }

  const urb = court.urbanizations
  const tgChatId = urb?.tg_chat_id
  if (!tgChatId) {
    return new Response("No Telegram chat configured", { status: 200 })
  }

  // Format message
  const message =
    `🎾 *Новое бронирование!*\n\n` +
    `📍 ${urb.name}\n` +
    `🏟️ Корт: ${court.name}\n` +
    `📅 Дата: ${booking_date}\n` +
    `🕐 Время: ${time_slot}\n` +
    `🏠 Квартира: *${apartment_number}*`

  // Inline keyboard with Cancel button
  const inlineKeyboard = {
    inline_keyboard: [[
      {
        text: "❌ Отменить бронь",
        callback_data: `cancel:${id}`,
      },
    ]],
  }

  const tgRes = await fetch(
    `https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: tgChatId,
        text: message,
        parse_mode: "Markdown",
        reply_markup: inlineKeyboard,
      }),
    }
  )

  if (!tgRes.ok) {
    const err = await tgRes.text()
    return new Response(`Telegram error: ${err}`, { status: 500 })
  }

  return new Response(JSON.stringify({ ok: true }), {
    headers: { "Content-Type": "application/json" },
  })
})
