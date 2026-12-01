#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Бот клуба ЖИВА: заявки и вопросы с сайта + личные сообщения.

Работает без сервера: сайт кладёт заявку в публичный канал ntfy.sh,
бот забирает её оттуда и присылает владельцу в Telegram.
Владелец отвечает кнопкой «Ответить» — ответ уходит человеку в бота.

Запуск: python jiva_bot.py
"""
import json
import os
import re
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

HERE = os.path.dirname(os.path.abspath(__file__))
CONFIG = os.path.join(HERE, "config.json")
STATE = os.environ.get("STATE_FILE") or os.path.join(HERE, "state.json")
LOG = os.path.join(HERE, "bot.log")

if os.path.exists(CONFIG):
    with open(CONFIG, encoding="utf-8") as f:
        CFG = json.load(f)
else:
    CFG = {
        "token": os.environ.get("BOT_TOKEN", ""),
        "owner_id": os.environ.get("OWNER_ID", "0"),
        "ntfy_topic": os.environ.get("NTFY_TOPIC", ""),
    }

TOKEN = CFG["token"]
OWNER = int(CFG["owner_id"])
# сколько секунд работать (0 = бесконечно). На GitHub Actions — 5 ч 40 мин на запуск.
RUN_SECONDS = int(os.environ.get("RUN_SECONDS", "0"))
STARTED_AT = time.time()
START_TS = int(STARTED_AT)
OWNER_LOCK = threading.Lock()
TOPIC = CFG["ntfy_topic"]
API = f"https://api.telegram.org/bot{TOKEN}/"
NTFY = f"https://ntfy.sh/{TOPIC}/json"

_lock = threading.Lock()


def log(msg):
    line = time.strftime("%Y-%m-%d %H:%M:%S") + "  " + str(msg)
    print(line, flush=True)
    try:
        with open(LOG, "a", encoding="utf-8") as f:
            f.write(line + "\n")
    except Exception:
        pass


def load_state():
    try:
        with open(STATE, encoding="utf-8") as f:
            st = json.load(f)
    except Exception:
        st = {"offset": 0, "ntfy_id": "", "pending": {}}
    return st


def save_state(st):
    with _lock:
        try:
            with open(STATE, "w", encoding="utf-8") as f:
                json.dump(st, f, ensure_ascii=False)
        except Exception as e:
            log("state save failed: %s" % e)


STATE_DATA = load_state()


def api(method, **params):
    params = {k: v for k, v in params.items() if v is not None}
    data = json.dumps(params).encode("utf-8")
    req = urllib.request.Request(API + method, data=data,
                                 headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "ignore")
        log("api %s HTTP %s %s" % (method, e.code, body[:200]))
        try:
            return json.loads(body)
        except Exception:
            return {"ok": False}
    except Exception as e:
        log("api %s error: %s" % (method, e))
        return {"ok": False}


def esc(s):
    return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


# ---------- Telegram: сообщения от людей ----------

def handle_update(u):
    global OWNER
    # нажатие кнопки «Ответить»
    if "callback_query" in u:
        cq = u["callback_query"]
        data = cq.get("data", "")
        if data.startswith("reply:"):
            uid = int(data.split(":", 1)[1])
            prompt = api("sendMessage", chat_id=OWNER,
                         text="✍️ Напишите ответ — он уйдёт этому человеку в Telegram.",
                         reply_markup={"force_reply": True, "input_field_placeholder": "Ваш ответ"})
            if prompt.get("ok"):
                mid = str(prompt["result"]["message_id"])
                STATE_DATA["pending"][mid] = uid
                save_state(STATE_DATA)
        api("answerCallbackQuery", callback_query_id=cq["id"])
        return

    msg = u.get("message") or u.get("edited_message")
    if not msg:
        return
    text = (msg.get("text") or "").strip()
    from_id = msg["from"]["id"]
    log("update: from=%s chat=%s text=%r" % (from_id, msg.get("chat", {}).get("id"), text[:50]))

    if from_id != OWNER and not STATE_DATA.get("owner"):
        # первый запуск бота: человек, нажавший «Старт», становится админом
        with OWNER_LOCK:
            if STATE_DATA.get("owner") != from_id:
                STATE_DATA["owner"] = from_id
                save_state(STATE_DATA)
                OWNER = from_id
                log("owner установлен: %s" % from_id)
                api("sendMessage", chat_id=from_id,
                    text="✅ Готово. Теперь вы администратор: сюда будут приходить заявки с сайта и вопросы людей.")

    # ответ владельца: на подсказку или прямо на пересланное сообщение
    if from_id == OWNER and msg.get("reply_to_message"):
        mid = str(msg["reply_to_message"]["message_id"])
        target = STATE_DATA["pending"].get(mid) or STATE_DATA.get("fwd", {}).get(mid)
        if target:
            api("sendMessage", chat_id=target,
                text="Ответ клуба ЖИВА:\n\n" + text)
            api("sendMessage", chat_id=OWNER, text="✅ Ответ отправлен.")
            STATE_DATA["pending"].pop(mid, None)
            save_state(STATE_DATA)
            return

    if from_id == OWNER:
        api("sendMessage", chat_id=OWNER,
            text="Чтобы ответить человеку — нажмите «Ответить» под его сообщением.\n"
                 "Заявки с сайта приходят сюда автоматически.")
        return

    if text == "/start":
        api("sendMessage", chat_id=from_id,
            text="Здравствуйте! Это клуб ЖИВА 🌿\n\n"
                 "Напишите свой вопрос — ответим здесь же.\n"
                 "Записаться на живую встречу: https://wayve0707.github.io/zhiva-afisha/")

    who = ("@" + msg["from"]["username"]) if msg["from"].get("username") else \
          " ".join(filter(None, [msg["from"].get("first_name"), msg["from"].get("last_name")]))
    sent = api("sendMessage", chat_id=OWNER,
        text=f"💬 <b>Вопрос от {esc(who)}</b>\n{esc(text)}\n\n<i>Ответьте на это сообщение или нажмите кнопку.</i>",
        parse_mode="HTML",
        reply_markup={"inline_keyboard": [[{"text": "Ответить", "callback_data": f"reply:{from_id}"}]]})
    if sent.get("ok"):
        fwd = STATE_DATA.setdefault("fwd", {})
        fwd[str(sent["result"]["message_id"])] = from_id
        if len(fwd) > 300:
            for k in list(fwd.keys())[:100]:
                fwd.pop(k, None)
        save_state(STATE_DATA)


def telegram_loop():
    while True:
        if RUN_SECONDS and time.time() - STARTED_AT > RUN_SECONDS:
            log("время работы вышло, завершаемся")
            os._exit(0)
        try:
            res = api("getUpdates", offset=STATE_DATA["offset"] + 1, timeout=40,
                      allowed_updates=["message", "callback_query"])
            if not res.get("ok"):
                time.sleep(3)
                continue
            for u in res.get("result", []):
                STATE_DATA["offset"] = max(STATE_DATA["offset"], u["update_id"])
                save_state(STATE_DATA)
                try:
                    handle_update(u)
                except Exception as e:
                    log("handle_update: %s" % e)
        except Exception as e:
            log("telegram_loop: %s" % e)
            time.sleep(5)


# ---------- ntfy: заявки с сайта ----------

def ntfy_loop():
    first = not STATE_DATA.get("ntfy_id")
    while True:
        if RUN_SECONDS and time.time() - STARTED_AT > RUN_SECONDS:
            return
        try:
            params = {"poll": "1", "since": "all"}
            if STATE_DATA.get("ntfy_id"):
                params = {"poll": "1", "since": STATE_DATA["ntfy_id"]}
            url = NTFY + "?" + urllib.parse.urlencode(params)
            req = urllib.request.Request(url, headers={"User-Agent": "jiva-bot"})
            with urllib.request.urlopen(req, timeout=40) as r:
                raw = r.read().decode("utf-8", "ignore")
            if first:
                # первый запуск: запоминаем последнее сообщение, старое не пересылаем
                last_id = ""
                for line in raw.splitlines():
                    line = line.strip()
                    if not line:
                        continue
                    try:
                        ev = json.loads(line)
                    except Exception:
                        continue
                    if ev.get("event") == "message" and ev.get("id"):
                        last_id = ev["id"]
                if last_id:
                    STATE_DATA["ntfy_id"] = last_id
                    save_state(STATE_DATA)
                    log("ntfy: старт с id %s, старые сообщения пропущены" % last_id)
                first = False
                time.sleep(3)
                continue
            for line in raw.splitlines():
                line = line.strip()
                if not line:
                    continue
                try:
                    ev = json.loads(line)
                except Exception:
                    continue
                if ev.get("event") != "message":
                    continue
                if RUN_SECONDS and int(ev.get("time") or 0) < START_TS - 5:
                    continue
                mid = ev.get("id", "")
                if not mid or mid == STATE_DATA.get("ntfy_id"):
                    continue
                STATE_DATA["ntfy_id"] = mid
                save_state(STATE_DATA)
                title = ev.get("title") or "Заявка с сайта"
                body = ev.get("message") or ""
                contact = ""
                m = re.search(r"@[A-Za-z0-9_]{4,}", body)
                if m:
                    contact = m.group(0)
                buttons = [[{"text": "Написать в Telegram", "url": "https://t.me/" + contact[1:]}]] if contact else None
                icon = "🟢" if "заявка" in title.lower() else "💬"
                sent = api("sendMessage", chat_id=OWNER,
                    text=f"{icon} <b>{esc(title)}</b>\n\n{esc(body)}",
                    parse_mode="HTML",
                    disable_web_page_preview=True,
                    reply_markup={"inline_keyboard": buttons} if buttons else None)
                if sent.get("ok"):
                    log("ntfy lead forwarded: %s" % title)
                else:
                    log("НЕ ДОСТАВЛЕНО владельцу %s: %s — нажмите /start в боте" % (OWNER, sent.get("description")))
        except Exception as e:
            log("ntfy_loop: %s" % e)
        time.sleep(5)


if __name__ == "__main__":
    if STATE_DATA.get("owner"):
        OWNER = int(STATE_DATA["owner"])
    log("bot started, owner=%s, topic=%s" % (OWNER, TOPIC))
    threading.Thread(target=ntfy_loop, daemon=True).start()
    telegram_loop()
