from __future__ import annotations
import json
from pathlib import Path
from threading import Lock
from typing import Any
from uuid import uuid4
from datetime import datetime, timezone

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
DB_FILE = DATA_DIR / "db.json"
LOCK = Lock()


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _default_db() -> dict[str, Any]:
    return {
        "doctors": {}, 
        "cases": {}, 
        "patients": {}, 
        "sessions": {}, 
        "system_reports": {}, 
        "doctor_reports": {},
        "reports": {}
    }


def load_db() -> dict[str, Any]:
    with LOCK:
        if not DB_FILE.exists():
            DATA_DIR.mkdir(parents=True, exist_ok=True)
            data = _default_db()
            DB_FILE.write_text(json.dumps(data, indent=2), encoding="utf-8")
            return data
        try:
            data = json.loads(DB_FILE.read_text(encoding="utf-8"))
        except Exception:
            data = _default_db()
        
        # Ensure all required keys exist
        for key in ["doctors", "cases", "patients", "sessions", "system_reports", "doctor_reports", "reports"]:
            data.setdefault(key, {})
            
        return data


def save_db(data: dict[str, Any]) -> None:
    with LOCK:
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        DB_FILE.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")


def new_id(prefix: str) -> str:
    return f"{prefix}_{uuid4().hex[:12]}"
