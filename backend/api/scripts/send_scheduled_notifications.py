#!/usr/bin/env python3
"""Send due Bix Rio push notifications; run once per minute from cron."""

import json
import os
import sqlite3
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

API_URL = os.environ.get(
    "PUSH_API_URL",
    "http://localhost:3000/api/push/send",
)
ADMIN_TOKEN = os.environ.get("PUSH_ADMIN_TOKEN")
CONFIG_FILE = Path(__file__).resolve().parents[1] / "notifications" / "schedule.json"
STATE_FILE = Path(__file__).resolve().parents[1] / "data" / "notification_schedule.sqlite3"


def load_config():
    with CONFIG_FILE.open(encoding="utf-8") as file:
        config = json.load(file)
    if not isinstance(config.get("notifications"), list):
        raise ValueError("schedule.json precisa conter uma lista 'notifications'.")
    timezone = ZoneInfo(config.get("timezone", "America/Sao_Paulo"))
    return config["notifications"], timezone


def ensure_state():
    STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(STATE_FILE) as connection:
        connection.execute(
            "CREATE TABLE IF NOT EXISTS sent (notification_id TEXT NOT NULL, local_date TEXT NOT NULL, PRIMARY KEY (notification_id, local_date))"
        )


def already_sent(notification_id, local_date):
    with sqlite3.connect(STATE_FILE) as connection:
        row = connection.execute(
            "SELECT 1 FROM sent WHERE notification_id = ? AND local_date = ?",
            (notification_id, local_date),
        ).fetchone()
    return row is not None


def mark_sent(notification_id, local_date):
    with sqlite3.connect(STATE_FILE) as connection:
        connection.execute(
            "INSERT OR IGNORE INTO sent (notification_id, local_date) VALUES (?, ?)",
            (notification_id, local_date),
        )


def send_notification(notification):
    payload = {
        "title": notification["title"],
        "body": notification["body"],
        "url": notification.get("url", "/"),
    }
    request = urllib.request.Request(
        API_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {ADMIN_TOKEN}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            result = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:
        detail = error.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Push API returned HTTP {error.code}: {detail}") from error
    print(f"Sent notification: {result}")


def main():
    if not ADMIN_TOKEN:
        raise RuntimeError("PUSH_ADMIN_TOKEN is required.")
    ensure_state()
    notifications, timezone = load_config()
    now = datetime.now(timezone)
    local_date = now.date().isoformat()

    for notification in notifications:
        required = ("id", "time", "title", "body")
        if any(not notification.get(field) for field in required):
            raise ValueError(f"Invalid scheduled notification; required fields: {required}.")
        if notification.get("enabled", True) is not True:
            continue
        if notification["time"] != now.strftime("%H:%M"):
            continue
        if already_sent(notification["id"], local_date):
            continue
        send_notification(notification)
        mark_sent(notification["id"], local_date)


if __name__ == "__main__":
    main()
