// ЖИВА — бот-приёмщик заявок и вопросов (Cloudflare Worker, без сервера).
// Маршруты:
//   POST /lead  — заявка/вопрос с сайта
//   POST /tg    — вебхук Telegram
//   GET  /      — проверка живости
// Секреты: BOT_TOKEN, OWNER_ID, WEBHOOK_SECRET (wrangler secret put ...)
// KV: STATE (для связи «сообщение-подсказка → кому отвечаем»)

const TG = (env, method) => `https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`

async function api(env, method, payload) {
  const r = await fetch(TG(env, method), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return r.json()
}

const cors = (origin) => ({
  'Access-Control-Allow-Origin': origin || '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
})

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const origin = env.ALLOWED_ORIGIN || '*'

    if (request.method === 'OPTIONS') return new Response(null, { headers: cors(origin) })

    if (url.pathname === '/' ) {
      return new Response('zhiva bot ok', { headers: cors(origin) })
    }

    // ---- заявка с сайта ----
    if (url.pathname === '/lead' && request.method === 'POST') {
      let data = {}
      try { data = await request.json() } catch { /* ignore */ }
      const type = data.type === 'ask' ? 'Вопрос' : 'Запись'
      const name = (data.name || '—').toString().slice(0, 120)
      const contact = (data.contact || '—').toString().slice(0, 120)
      const message = (data.message || '').toString().slice(0, 1200)
      const page = (data.page || '').toString().slice(0, 200)

      const text =
        `${type === 'Вопрос' ? '💬' : '🟢'} <b>${type} с сайта ЖИВА</b>\n\n` +
        `<b>Имя:</b> ${name}\n` +
        `<b>Контакт:</b> ${contact}` +
        (message ? `\n<b>Сообщение:</b> ${message}` : '') +
        (page ? `\n\n<i>${page}</i>` : '')

      const res = await api(env, 'sendMessage', {
        chat_id: env.OWNER_ID,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      })
      if (!res.ok) return new Response(JSON.stringify({ ok: false }), { status: 502, headers: cors(origin) })
      return new Response(JSON.stringify({ ok: true }), { headers: { ...cors(origin), 'Content-Type': 'application/json' } })
    }

    // ---- вебхук Telegram ----
    if (url.pathname === '/tg' && request.method === 'POST') {
      if (env.WEBHOOK_SECRET && request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== env.WEBHOOK_SECRET) {
        return new Response('forbidden', { status: 403 })
      }
      let update = {}
      try { update = await request.json() } catch { /* ignore */ }
      await handleUpdate(update, env)
      return new Response('ok')
    }

    return new Response('not found', { status: 404 })
  },
}

async function handleUpdate(u, env) {
  const owner = String(env.OWNER_ID)

  // нажата кнопка «Ответить»
  if (u.callback_query) {
    const data = u.callback_query.data || ''
    const cq = u.callback_query
    if (data.startsWith('reply:')) {
      const uid = data.slice(6)
      const prompt = await api(env, 'sendMessage', {
        chat_id: owner,
        text: `✍️ Напишите ответ для этого человека — он уйдёт ему в Telegram.`,
        reply_markup: { force_reply: true, selective: true, input_field_placeholder: 'Ваш ответ' },
      })
      if (prompt.ok) await env.STATE.put(`p:${prompt.result.message_id}`, uid, { expirationTtl: 86400 })
    }
    await api(env, 'answerCallbackQuery', { callback_query_id: cq.id })
    return
  }

  const msg = u.message
  if (!msg || !msg.text) return
  const fromId = String(msg.from.id)
  const text = msg.text.trim()

  // ответ владельца на подсказку
  if (fromId === owner && msg.reply_to_message) {
    const key = `p:${msg.reply_to_message.message_id}`
    const target = await env.STATE.get(key)
    if (target) {
      await api(env, 'sendMessage', { chat_id: target, text: `Ответ клуба ЖИВА:\n\n${text}` })
      await api(env, 'sendMessage', { chat_id: owner, text: '✅ Ответ отправлен.' })
      await env.STATE.delete(key)
      return
    }
  }

  // владелец пишет боту напрямую — подсказываем, что делать
  if (fromId === owner) {
    await api(env, 'sendMessage', {
      chat_id: owner,
      text: 'Чтобы ответить человеку, нажмите кнопку «Ответить» под его сообщением.',
    })
    return
  }

  // сообщение от человека — пересылаем владельцу
  const who = msg.from.username ? `@${msg.from.username}` : [msg.from.first_name, msg.from.last_name].filter(Boolean).join(' ')
  const sent = await api(env, 'sendMessage', {
    chat_id: owner,
    text: `💬 <b>Сообщение от ${escapeHtml(who || 'гостя')}</b>\n${escapeHtml(text)}`,
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [[{ text: 'Ответить', callback_data: `reply:${fromId}` }]],
    },
  })

  if (text === '/start') {
    await api(env, 'sendMessage', {
      chat_id: fromId,
      text: 'Здравствуйте! Это клуб ЖИВА 🌿\n\nНапишите вопрос — ответим здесь. Записаться на встречу можно на сайте.',
    })
  }
  return sent
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
