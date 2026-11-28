#!/usr/bin/env python3
"""Store the mailbox App password in outreach/.env without echoing it."""
from __future__ import annotations

import getpass
import os
import stat
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ENV_PATH = ROOT / ".env"


def main() -> int:
    if not ENV_PATH.exists():
        print("missing %s - copy .env.example to .env first" % ENV_PATH, file=sys.stderr)
        return 1
    print("Paste the 16-character Gmail App password for prescriviosolutions@gmail.com.")
    print("The input is hidden, spaces are ignored and nothing is written to the terminal.")
    try:
        raw = getpass.getpass("App password: ")
    except (KeyboardInterrupt, EOFError):
        print("\ncancelled - nothing changed", file=sys.stderr)
        return 130
    password = "".join(raw.split())
    if not password:
        print("no password entered - nothing changed", file=sys.stderr)
        return 1
    if len(password) != 16:
        print("note: that is %d characters; Gmail App passwords are 16 - saving anyway"
              % len(password))
    lines = [line for line in ENV_PATH.read_text(encoding="utf-8").splitlines()
             if not line.startswith("SMTP_PASSWORD=")]
    lines.append("SMTP_PASSWORD=" + password)
    ENV_PATH.write_text("\n".join(lines) + "\n", encoding="utf-8")
    try:
        os.chmod(str(ENV_PATH), stat.S_IRUSR | stat.S_IWUSR)
    except OSError:
        pass
    print("saved SMTP_PASSWORD (%d characters) to %s" % (len(password), ENV_PATH))
    print("next: python3 agent.py verify --send")
    return 0


if __name__ == "__main__":
    sys.exit(main())
