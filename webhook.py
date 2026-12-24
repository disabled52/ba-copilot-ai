"""Register the webhook for a dedicated Telegram test bot."""
import getpass
import json
import re
from urllib.request import Request, urlopen

host = input("Worker URL (https://...workers.dev): ").strip().rstrip("/")
if not re.fullmatch(r"https://[a-zA-Z0-9.-]+[.]workers[.]dev", host):
    raise SystemExit("Expected an HTTPS workers.dev address")
token = getpass.getpass("BOT_TOKEN: ")
secret = getpass.getpass("WEBHOOK_SECRET: ")
if not re.fullmatch(r"[a-fA-F0-9]{64}", secret):
    raise SystemExit("Expected 64 hexadecimal characters")
payload = json.dumps(dict(url=host + "/telegram", secret_token=secret)).encode()
try:
    req = Request("https://api.telegram.org/bot" + token + "/setWebhook",
                  data=payload, headers={"Content-Type": "application/json"})
    with urlopen(req, timeout=20) as response:
        ok = json.load(response)["ok"]
except Exception:
    raise SystemExit("Check connection and bot credentials") from None
print("Webhook ready" if ok else "Registration failed")
