"""Страховка для бота ЖИВИ.

GitHub Actions не гарантирует расписание: cron '0 * * * *' на практике
пропускается часами, и бот может не опрашивать Telegram по 10-15 часов.
Этот скрипт раз в 15 минут смотрит, есть ли живой запуск bot.yml, и если
нет — запускает его через workflow_dispatch.

Запускается планировщиком Windows, к сайту и данным не обращается.
"""

import json
import os
import subprocess
import sys
import time
import urllib.request
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

GH = r"C:\Users\RX 550\AppData\Local\gh\bin\gh.exe"
REPO = "WAYVE0707/WAYVE0707.github.io"
WORKFLOW = "bot.yml"
LOG = os.path.join(os.path.dirname(os.path.abspath(__file__)), "keepalive.log")
# если запуск идёт дольше 70 минут — считаем его зависшим
STALE_MIN = 70


def log(msg: str) -> None:
    line = f"{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}  {msg}\n"
    try:
        with open(LOG, "a", encoding="utf-8") as f:
            f.write(line)
    except OSError:
        pass
    print(line, end="")


def gh(args: list[str]) -> tuple[int, str]:
    try:
        p = subprocess.run([GH] + args, capture_output=True, text=True, timeout=60, cwd=os.path.dirname(os.path.abspath(__file__)))
        return p.returncode, (p.stdout or "") + (p.stderr or "")
    except Exception as e:  # noqa: BLE001
        return 1, str(e)


def clock_drift_min() -> float | None:
    """На сколько минут локальные часы расходятся с часами GitHub.

    27.12.2026 часы Windows ушли на сутки вперёд: keepalive решил, что бот
    висит 24 часа, и поднял лишний запуск. Если часы врут — цикл пропускаем.
    """
    try:
        req = urllib.request.Request("https://api.github.com", method="HEAD")
        with urllib.request.urlopen(req, timeout=15) as r:
            server = parsedate_to_datetime(r.headers.get("Date", ""))
        if server.tzinfo is None:
            server = server.replace(tzinfo=timezone.utc)
        return (datetime.now(timezone.utc) - server).total_seconds() / 60
    except Exception:  # noqa: BLE001
        return None


def main() -> int:
    drift = clock_drift_min()
    if drift is not None and abs(drift) > 10:
        log(f"часы расходятся с GitHub на {drift:.0f} мин — пропускаю цикл, жду синхронизации времени")
        return 0
    code, out = gh(["api", f"repos/{REPO}/actions/workflows/{WORKFLOW}/runs?per_page=3"])
    if code != 0:
        log(f"не смог прочитать список запусков: {out.strip()[:200]}")
        return 1
    try:
        runs = json.loads(out).get("workflow_runs", [])
    except json.JSONDecodeError:
        log("ответ GitHub не разобрать")
        return 1

    now = datetime.now(timezone.utc)
    for r in runs:
        status = r.get("status")
        started = r.get("run_started_at") or r.get("created_at")
        if status in ("in_progress", "queued"):
            try:
                t = datetime.fromisoformat(started.replace("Z", "+00:00"))
                mins = (now - t).total_seconds() / 60
            except Exception:  # noqa: BLE001
                mins = 0
            if mins < STALE_MIN:
                log(f"бот уже работает ({mins:.0f} мин) — ничего не делаю")
                return 0
            log(f"запуск висит {mins:.0f} мин — запускаю новый")
            break
        # последний завершённый: если закончился меньше 3 минут назад, не дёргаем
        if status == "completed":
            try:
                t = datetime.fromisoformat(started.replace("Z", "+00:00"))
                mins = (now - t).total_seconds() / 60
            except Exception:  # noqa: BLE001
                mins = 999
            if mins < 3:
                log(f"только что завершился ({mins:.0f} мин) — жду следующего цикла")
                return 0
            log(f"последний запуск завершился {mins:.0f} мин назад — поднимаю бота")
            break

    code, out = gh(["workflow", "run", WORKFLOW, "--ref", "main", "-R", REPO])
    if code == 0:
        log("бот запущен вручную (workflow_dispatch)")
        return 0
    log(f"не удалось запустить: {out.strip()[:200]}")
    return 1


if __name__ == "__main__":
    sys.exit(main())
