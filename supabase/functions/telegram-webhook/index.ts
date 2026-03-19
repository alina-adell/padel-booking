// Supabase Edge Function: telegram-webhook
// Receives callback_query from Telegram when guard presses "Отменить бронь".
// Register webhook: 
//   https://api.telegram.org/bot<TOKEN>/setWebhook?url=<SUPABASE_FUNCTION_URL>/telegram-webhook

import { serve } from "https://deno.land/std@0.177.0/http/server.ts"

const TELEGRAM_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN")!
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!

serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("OK", { status: 200 })
  }

  const body = await req.json()
  const cb = body.callback_query
  if (!cb) return new Response("OK")

  const [action, bookingId] = cb.data.split(":")
  const chatId = cb.message.chat.id
  const messageId = cb.message.message_id

  if (action === "cancel" && bookingId) {
    // Delete booking from Supabase
    const delRes = await fetch(
      `${SUPABASE_URL}/rest/v1/bookings?id=eq.${bookingId}`,
      {
        method: "DELETE",
        headers: {
          apikey: SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        },
      }
    )

    const successText = delRes.ok
      ? "✅ Бронирование отменено."
      : "⚠️ Не удалось отменить. Попробуйте снова."

    // Edit the message to show cancellation
    await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/editMessageText`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        message_id: messageId,
        text: `${cb.message.text}\n\n${successText}`,
        parse_mode: "Markdown",
      }),
    })

    // Answer callback
    await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/answerCallbackQuery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ callback_query_id: cb.id, text: successText }),
    })
  }

  return new Response("OK")
})
