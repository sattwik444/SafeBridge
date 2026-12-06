import json
import math
import os
import random
import sqlite3
import string
from datetime import datetime

SEED_RESPONDERS = [
    {
        "id": "R1",
        "name": "A. Verma — Thakurpukur Unit",
        "zone": "Thakurpukur, Kolkata",
        "lat": 22.4648,
        "lng": 88.3088,
        "available": True,
    },
    {
        "id": "R2",
        "name": "K. Menon — Silpara Unit",
        "zone": "Silpara, Kolkata",
        "lat": 22.4822,
        "lng": 88.3137,
        "available": True,
    },
]

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SQLITE_PATH = os.path.join(ROOT_DIR, "safebridge.db")

try:
    import psycopg2
    import psycopg2.extras
except ImportError:
    psycopg2 = None


def _now_label():
    return datetime.now().strftime("%I:%M %p").lstrip("0")


def _gen_case_id():
    chars = string.ascii_uppercase + string.digits
    part = "".join(random.choices(chars, k=4))
    return f"SB-{part}"


SEED_GOVT_IDS = [
    {
        "govt_id": "GOV-SB-1001",
        "name": "A. Nair",
        "email": "coordinator.nair@partner.org",
        "aadhaar": "9012-4501-7833",
        "dob": "1989-04-12",
        "claimed": True,
    },
    {
        "govt_id": "GOV-SB-2048",
        "name": "A. Verma",
        "email": "verma.thakurpukur@partner.org",
        "aadhaar": "6482-1930-5512",
        "dob": "1992-07-19",
        "claimed": False,
    },
]

SEED_ACCOUNTS = [
    {
        "id": "ACC-MGR1",
        "role": "manager",
        "name": "A. Nair",
        "email": "coordinator.nair@partner.org",
        "dob": "1989-04-12",
        "aadhaar": "9012-4501-7833",
        "govt_id": "GOV-SB-1001",
        "passcode": "manager123",
    },
    {
        "id": "ACC-USR1",
        "role": "user",
        "name": "Aarav",
        "email": "aarav.child@example.org",
        "dob": "2018-05-10",
        "aadhaar": "3412-8891-4402",
        "govt_id": "",
        "passcode": "child123",
    },
    {
        "id": "ACC-USR2",
        "role": "user",
        "name": "Swastika",
        "email": "swastika.teen@example.org",
        "dob": "2012-03-18",
        "aadhaar": "5821-7743-1904",
        "govt_id": "",
        "passcode": "teen123",
    },
    {
        "id": "ACC-USR3",
        "role": "user",
        "name": "Maya Sharma",
        "email": "maya.sharma@example.org",
        "dob": "2000-08-22",
        "aadhaar": "7194-3320-8815",
        "govt_id": "",
        "passcode": "user123",
    },
]

SEED_PEOPLE = [
    {
        "id": "USR-2041",
        "display_name": "Maya Sharma",
        "person_type": "Adult",
        "safe_notes": "Safe contact: Through trusted contact or quiet notification only.",
    },
    {
        "id": "USR-1088",
        "display_name": "Child Referral #1088",
        "person_type": "Child",
        "safe_notes": "Requested quiet support without parent contact.",
    },
]

SEED_CASES = [
    {
        "id": "SB-7X42",
        "person_id": "USR-1088",
        "category": "Child protection",
        "priority": "Immediate",
        "status": "Responder assigned",
        "is_active_emergency": True,
        "location_hint": "Location available (Simulated)",
        "comm_preference": "App notification only — Do not call",
        "assigned_responder": "A. Nair — Child Safety Specialist",
        "delayed": True,
        "sensitive_summary": "Restricted Child Protection Note (Demo): Child requested quiet support from school corridor. No parent phone entered; trusted school counselor alerted in simulation.",
        "timeline": [
            {"label": "Request received", "time": "9:38 PM", "done": True},
            {"label": "Assessment started", "time": "9:39 PM", "done": True},
            {"label": "Responder contacted", "time": "9:40 PM", "done": True},
            {"label": "Follow-up pending", "time": "Awaiting acknowledgment (6m elapsed)", "done": False},
        ],
        "audit_log": [
            "9:38 PM — Request SB-7X42 created without login gate",
            "9:39 PM — Routed to Child Protection Support — Prototype",
            "9:40 PM — Responder A. Nair assigned",
        ],
    },
    {
        "id": "SB-8K19",
        "person_id": "USR-2041",
        "category": "Legal assistance",
        "priority": "Follow-up",
        "status": "Previously assisted",
        "is_active_emergency": False,
        "location_hint": "Location not shared (User choice)",
        "comm_preference": "SMS (Morning only)",
        "assigned_responder": "A. Nair & R. Verma — Legal Aid Partner",
        "delayed": False,
        "sensitive_summary": "Restricted Legal Note (Demo): 1st case from Maya Sharma. Requested independent advice regarding unlawful restriction and device seizure concerns.",
        "timeline": [
            {"label": "Request received", "time": "Nov 25, 2:10 PM", "done": True},
            {"label": "Assessment started", "time": "Nov 25, 2:20 PM", "done": True},
            {"label": "Responder contacted", "time": "Nov 25, 2:40 PM", "done": True},
            {"label": "First visit / help provided", "time": "Nov 25, 4:15 PM", "done": True},
        ],
        "audit_log": [
            "Nov 25, 2:10 PM — 1st case SB-8K19 initiated by Maya Sharma",
            "Nov 25, 4:15 PM — Manager A. Nair & R. Verma assisted person",
        ],
    },
    {
        "id": "SB-4P12",
        "person_id": "USR-2041",
        "category": "Domestic violence",
        "priority": "High priority",
        "status": "Awaiting response",
        "is_active_emergency": False,
        "location_hint": "Approximate area shared",
        "comm_preference": "Through trusted contact (Meera — Sister)",
        "assigned_responder": "Unassigned — Shelter Queue",
        "delayed": True,
        "sensitive_summary": "Restricted Safety Note (Demo): Repeat contact (2nd case from Maya Sharma). Seeking emergency shelter options for self and 1 child.",
        "timeline": [
            {"label": "Request received", "time": "8:55 PM", "done": True},
            {"label": "Assessment started", "time": "8:57 PM", "done": True},
            {"label": "Responder contacted", "time": "Pending", "done": False},
            {"label": "Follow-up pending", "time": "Pending", "done": False},
        ],
        "audit_log": [
            "8:55 PM — 2nd case SB-4P12 submitted by Maya Sharma (Repeat flag)",
            "8:57 PM — Marked High priority for Shelter Network",
        ],
    },
]

SEED_MESSAGES = [
    {
        "case_id": "SB-4P12",
        "sender": "llm",
        "text": "You are connected to a simulated SafeBridge support guide. Take your time—short messages are completely fine.",
    }
]


def _get_db_mode():
    db_url = os.environ.get("DATABASE_URL", "").strip()
    if db_url and psycopg2 is not None:
        return "postgres", db_url
    return "sqlite", SQLITE_PATH


class _DBConn:
    def __init__(self):
        self.mode, self.target = _get_db_mode()
        if self.mode == "postgres":
            self.conn = psycopg2.connect(self.target)
        else:
            self.conn = sqlite3.connect(self.target, check_same_thread=False)
            self.conn.row_factory = sqlite3.Row

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc, tb):
        if exc_type:
            self.conn.rollback()
        else:
            self.conn.commit()
        self.conn.close()

    def ph(self):
        return "%s" if self.mode == "postgres" else "?"

    def execute(self, sql, params=()):
        cur = self.conn.cursor()
        if self.mode == "postgres":
            sql = sql.replace("?", "%s")
        cur.execute(sql, params)
        return cur

    def fetchall(self, sql, params=()):
        cur = self.execute(sql, params)
        cols = [d[0] for d in cur.description]
        return [dict(zip(cols, row)) for row in cur.fetchall()]

    def fetchone(self, sql, params=()):
        rows = self.fetchall(sql, params)
        return rows[0] if rows else None


def init_db(force_reseed=False):
    with _DBConn() as db:
        id_col = "SERIAL PRIMARY KEY" if db.mode == "postgres" else "INTEGER PRIMARY KEY AUTOINCREMENT"
        bool_true = "TRUE" if db.mode == "postgres" else "1"
        bool_false = "FALSE" if db.mode == "postgres" else "0"

        db.execute(
            """
            CREATE TABLE IF NOT EXISTS people (
                id TEXT PRIMARY KEY,
                display_name TEXT NOT NULL,
                person_type TEXT NOT NULL DEFAULT 'Adult',
                safe_notes TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL
            )
            """
        )
        db.execute(
            f"""
            CREATE TABLE IF NOT EXISTS cases (
                id TEXT PRIMARY KEY,
                person_id TEXT NOT NULL,
                category TEXT NOT NULL,
                priority TEXT NOT NULL,
                status TEXT NOT NULL,
                is_active_emergency BOOLEAN NOT NULL DEFAULT {bool_false},
                location_hint TEXT NOT NULL DEFAULT '',
                comm_preference TEXT NOT NULL DEFAULT '',
                assigned_responder TEXT NOT NULL DEFAULT '',
                delayed BOOLEAN NOT NULL DEFAULT {bool_false},
                sensitive_summary TEXT NOT NULL DEFAULT '',
                timeline_json TEXT NOT NULL DEFAULT '[]',
                audit_log_json TEXT NOT NULL DEFAULT '[]',
                created_at TEXT NOT NULL
            )
            """
        )
        db.execute(
            f"""
            CREATE TABLE IF NOT EXISTS messages (
                id {id_col},
                case_id TEXT NOT NULL,
                sender TEXT NOT NULL,
                text TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        db.execute(
            f"""
            CREATE TABLE IF NOT EXISTS calls (
                id TEXT PRIMARY KEY,
                case_id TEXT NOT NULL,
                caller_label TEXT NOT NULL DEFAULT 'Child (3–10 years)',
                status TEXT NOT NULL DEFAULT 'ringing',
                direction TEXT NOT NULL DEFAULT 'victim-to-responder',
                caller_lat DOUBLE PRECISION,
                caller_lng DOUBLE PRECISION,
                target_responder_id TEXT NOT NULL DEFAULT 'R1',
                backup_responder_id TEXT NOT NULL DEFAULT 'R2',
                escalated BOOLEAN NOT NULL DEFAULT {bool_false},
                sms_sent BOOLEAN NOT NULL DEFAULT {bool_false},
                offer_sdp TEXT NOT NULL DEFAULT '',
                answer_sdp TEXT NOT NULL DEFAULT '',
                caller_ice_json TEXT NOT NULL DEFAULT '[]',
                callee_ice_json TEXT NOT NULL DEFAULT '[]',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        # Safe schema migration for existing DBs (SQLite or Neon Postgres)
        for col_name, col_def in [
            ("direction", "TEXT NOT NULL DEFAULT 'victim-to-responder'"),
            ("caller_lat", "DOUBLE PRECISION"),
            ("caller_lng", "DOUBLE PRECISION"),
            ("target_responder_id", "TEXT NOT NULL DEFAULT 'R1'"),
            ("backup_responder_id", "TEXT NOT NULL DEFAULT 'R2'"),
            ("escalated", f"BOOLEAN NOT NULL DEFAULT {bool_false}"),
            ("sms_sent", f"BOOLEAN NOT NULL DEFAULT {bool_false}"),
        ]:
            try:
                if db.mode == "postgres":
                    db.execute(f"ALTER TABLE calls ADD COLUMN IF NOT EXISTS {col_name} {col_def}")
                else:
                    cols = [r["name"] for r in db.fetchall("PRAGMA table_info(calls)")]
                    if col_name not in cols:
                        db.execute(f"ALTER TABLE calls ADD COLUMN {col_name} {col_def}")
            except Exception:
                pass

        db.execute(
            f"""
            CREATE TABLE IF NOT EXISTS responders (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                zone TEXT NOT NULL DEFAULT '',
                lat DOUBLE PRECISION NOT NULL,
                lng DOUBLE PRECISION NOT NULL,
                available BOOLEAN NOT NULL DEFAULT {bool_true},
                updated_at TEXT NOT NULL
            )
            """
        )
        db.execute(
            f"""
            CREATE TABLE IF NOT EXISTS sms_alerts (
                id {id_col},
                case_id TEXT NOT NULL,
                call_id TEXT NOT NULL DEFAULT '',
                recipient TEXT NOT NULL,
                message TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        db.execute(
            """
            CREATE TABLE IF NOT EXISTS locations (
                case_id TEXT PRIMARY KEY,
                lat DOUBLE PRECISION NOT NULL,
                lng DOUBLE PRECISION NOT NULL,
                accuracy_m REAL NOT NULL DEFAULT 0,
                label TEXT NOT NULL DEFAULT '',
                sos_type TEXT NOT NULL DEFAULT '',
                source TEXT NOT NULL DEFAULT 'gps',
                updated_at TEXT NOT NULL
            )
            """
        )
        db.execute(
            f"""
            CREATE TABLE IF NOT EXISTS govt_ids (
                govt_id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                aadhaar TEXT NOT NULL,
                dob TEXT NOT NULL,
                claimed BOOLEAN NOT NULL DEFAULT {bool_false},
                created_at TEXT NOT NULL
            )
            """
        )
        db.execute(
            """
            CREATE TABLE IF NOT EXISTS accounts (
                id TEXT PRIMARY KEY,
                role TEXT NOT NULL DEFAULT 'user',
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                dob TEXT NOT NULL DEFAULT '',
                aadhaar TEXT NOT NULL DEFAULT '',
                govt_id TEXT NOT NULL DEFAULT '',
                passcode TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL
            )
            """
        )

        if force_reseed:
            db.execute("DELETE FROM sms_alerts")
            db.execute("DELETE FROM locations")
            db.execute("DELETE FROM calls")
            db.execute("DELETE FROM responders")
            db.execute("DELETE FROM accounts")
            db.execute("DELETE FROM govt_ids")
            db.execute("DELETE FROM messages")
            db.execute("DELETE FROM cases")
            db.execute("DELETE FROM people")

        now_r = datetime.utcnow().isoformat() + "Z"
        existing_g = db.fetchone("SELECT COUNT(*) AS cnt FROM govt_ids")
        if not existing_g or existing_g["cnt"] == 0:
            for g in SEED_GOVT_IDS:
                db.execute(
                    "INSERT INTO govt_ids (govt_id, name, email, aadhaar, dob, claimed, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                    (g["govt_id"], g["name"], g["email"], g["aadhaar"], g["dob"], bool(g["claimed"]), now_r),
                )
        existing_acc = db.fetchone("SELECT COUNT(*) AS cnt FROM accounts")
        if not existing_acc or existing_acc["cnt"] == 0:
            for a in SEED_ACCOUNTS:
                db.execute(
                    "INSERT INTO accounts (id, role, name, email, dob, aadhaar, govt_id, passcode, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                    (a["id"], a["role"], a["name"], a["email"], a["dob"], a["aadhaar"], a["govt_id"], a["passcode"], now_r),
                )
        existing_r = db.fetchone("SELECT COUNT(*) AS cnt FROM responders")
        if not existing_r or existing_r["cnt"] == 0:
            for r in SEED_RESPONDERS:
                db.execute(
                    "INSERT INTO responders (id, name, zone, lat, lng, available, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                    (r["id"], r["name"], r["zone"], r["lat"], r["lng"], bool(r["available"]), now_r),
                )

        existing = db.fetchone("SELECT COUNT(*) AS cnt FROM people")
        if existing and existing["cnt"] > 0:
            return

        now = datetime.utcnow().isoformat()
        for p in SEED_PEOPLE:
            db.execute(
                "INSERT INTO people (id, display_name, person_type, safe_notes, created_at) VALUES (?, ?, ?, ?, ?)",
                (p["id"], p["display_name"], p["person_type"], p["safe_notes"], now),
            )
        for idx, c in enumerate(SEED_CASES):
            ts = f"2026-11-30T10:0{idx}:00Z"
            db.execute(
                """
                INSERT INTO cases (
                    id, person_id, category, priority, status, is_active_emergency,
                    location_hint, comm_preference, assigned_responder, delayed,
                    sensitive_summary, timeline_json, audit_log_json, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    c["id"],
                    c["person_id"],
                    c["category"],
                    c["priority"],
                    c["status"],
                    bool(c["is_active_emergency"]),
                    c["location_hint"],
                    c["comm_preference"],
                    c["assigned_responder"],
                    bool(c["delayed"]),
                    c["sensitive_summary"],
                    json.dumps(c["timeline"]),
                    json.dumps(c["audit_log"]),
                    ts,
                ),
            )
        for m in SEED_MESSAGES:
            db.execute(
                "INSERT INTO messages (case_id, sender, text, created_at) VALUES (?, ?, ?, ?)",
                (m["case_id"], m["sender"], m["text"], _now_label()),
            )


def _format_occurrence(n):
    if n == 1:
        return "1st case"
    if n == 2:
        return "2nd case"
    if n == 3:
        return "3rd case"
    return f"{n}th case"


def list_cases_and_people():
    init_db()
    with _DBConn() as db:
        people_rows = db.fetchall("SELECT * FROM people ORDER BY created_at DESC")
        case_rows = db.fetchall("SELECT * FROM cases ORDER BY created_at DESC")
        msg_rows = db.fetchall("SELECT * FROM messages ORDER BY id ASC")
        loc_rows = db.fetchall("SELECT * FROM locations ORDER BY updated_at DESC")
        resp_rows = db.fetchall("SELECT * FROM responders ORDER BY id ASC")
        missed_rows = db.fetchall("SELECT * FROM calls WHERE status = 'missed' ORDER BY created_at DESC LIMIT 20")
        sms_rows = db.fetchall("SELECT * FROM sms_alerts ORDER BY id DESC LIMIT 20")

    locs_by_case = {
        r["case_id"]: {
            "caseId": r["case_id"],
            "lat": float(r["lat"]),
            "lng": float(r["lng"]),
            "accuracy": float(r["accuracy_m"] or 0),
            "label": r["label"],
            "sosType": r["sos_type"],
            "source": r["source"],
            "updatedAt": r["updated_at"],
        }
        for r in loc_rows
    }

    msgs_by_case = {}
    for m in msg_rows:
        msgs_by_case.setdefault(m["case_id"], []).append(
            {"id": m["id"], "sender": m["sender"], "text": m["text"], "time": m["created_at"]}
        )

    people_map = {}
    for p in people_rows:
        people_map[p["id"]] = {
            "id": p["id"],
            "name": p["display_name"],
            "personType": p["person_type"],
            "notes": p["safe_notes"],
            "history": [],
        }

    # Build chronological occurrence labels per person
    cases_asc = list(reversed(case_rows))
    occ_counter = {}
    occ_by_case = {}
    for c in cases_asc:
        pid = c["person_id"]
        occ_counter[pid] = occ_counter.get(pid, 0) + 1
        occ_by_case[c["id"]] = _format_occurrence(occ_counter[pid])

    formatted_cases = []
    for c in case_rows:
        pid = c["person_id"]
        person_obj = people_map.get(pid)
        person_name = person_obj["name"] if person_obj else "Caller"
        person_type = person_obj["personType"] if person_obj else "Adult"
        timeline = json.loads(c["timeline_json"] or "[]")
        audit_log = json.loads(c["audit_log_json"] or "[]")

        case_dict = {
            "id": c["id"],
            "personId": pid,
            "personName": person_name,
            "personType": person_type,
            "category": c["category"],
            "priority": c["priority"],
            "status": c["status"],
            "isActiveEmergency": bool(c["is_active_emergency"]),
            "locationStatus": c["location_hint"] or "Location not shared",
            "liveLocation": locs_by_case.get(c["id"]),
            "commPreference": c["comm_preference"] or "App notification only",
            "responder": c["assigned_responder"] or "Unassigned — Triage Queue",
            "delayed": bool(c["delayed"]),
            "sensitiveSummary": c["sensitive_summary"],
            "timeline": timeline,
            "auditLog": audit_log,
            "messages": msgs_by_case.get(c["id"], []),
            "occurrence": occ_by_case.get(c["id"], "1st case"),
            "createdAt": c["created_at"],
        }
        formatted_cases.append(case_dict)

        if person_obj is not None:
            person_obj["history"].append(
                {
                    "caseId": c["id"],
                    "occurrence": occ_by_case.get(c["id"], "1st case"),
                    "date": timeline[0]["time"] if timeline else "Just now",
                    "category": c["category"],
                    "status": c["status"],
                    "assistedBy": c["assigned_responder"] or "Awaiting assignment",
                }
            )

    people_list = sorted(
        people_map.values(),
        key=lambda p: len(p["history"]),
        reverse=True,
    )

    responders_out = [
        {
            "id": r["id"],
            "name": r["name"],
            "zone": r["zone"],
            "lat": float(r["lat"]),
            "lng": float(r["lng"]),
            "available": bool(r["available"]),
            "updatedAt": r["updated_at"],
        }
        for r in resp_rows
    ]
    missed_out = [_format_call_row(r) for r in missed_rows]
    sms_out = [
        {
            "id": s["id"],
            "caseId": s["case_id"],
            "callId": s["call_id"],
            "recipient": s["recipient"],
            "message": s["message"],
            "time": s["created_at"],
        }
        for s in sms_rows
    ]

    summary = {
        "active": len(formatted_cases) + 21,  # Prototype baseline + live cases
        "liveTotal": len(formatted_cases),
        "immediate": sum(1 for c in formatted_cases if c["priority"] == "Immediate"),
        "high": sum(1 for c in formatted_cases if c["priority"] == "High priority"),
        "followup": sum(1 for c in formatted_cases if "follow" in c["status"].lower() or "previously" in c["status"].lower()),
        "awaiting": sum(1 for c in formatted_cases if "awaiting" in c["status"].lower()),
    }
    return {
        "cases": formatted_cases,
        "people": people_list,
        "summary": summary,
        "responders": responders_out,
        "missedCalls": missed_out,
        "smsAlerts": sms_out,
    }


def create_case(payload):
    init_db()
    case_id = (payload.get("id") or _gen_case_id()).strip()
    person_id = (payload.get("personId") or "USR-GUEST").strip()
    person_name = (payload.get("personName") or ("Maya Sharma" if person_id == "USR-2041" else "Anonymous Caller")).strip()
    person_type = (payload.get("personType") or "Adult").strip()
    category = (payload.get("category") or "Emergency Support").strip()
    priority = (payload.get("priority") or "Immediate").strip()
    status = (payload.get("status") or "Awaiting response").strip()
    is_emergency = bool(payload.get("isActiveEmergency", True))
    location_hint = (payload.get("locationStatus") or "Location available (Simulated)").strip()
    comm_pref = (payload.get("commPreference") or "App notification only").strip()
    responder = (payload.get("responder") or "Unassigned — Triage Queue").strip()
    now_lbl = _now_label()
    now_iso = datetime.utcnow().isoformat() + "Z"

    with _DBConn() as db:
        person = db.fetchone("SELECT * FROM people WHERE id = ?", (person_id,))
        if not person:
            db.execute(
                "INSERT INTO people (id, display_name, person_type, safe_notes, created_at) VALUES (?, ?, ?, ?, ?)",
                (person_id, person_name, person_type, f"Safe contact rule: {comm_pref}", now_iso),
            )

        prev_cnt_row = db.fetchone("SELECT COUNT(*) AS cnt FROM cases WHERE person_id = ?", (person_id,))
        occ_num = (prev_cnt_row["cnt"] if prev_cnt_row else 0) + 1
        occ_lbl = _format_occurrence(occ_num)

        existing = db.fetchone("SELECT id FROM cases WHERE id = ?", (case_id,))
        if existing:
            case_id = _gen_case_id()

        timeline = [
            {"label": "Request received", "time": now_lbl, "done": True},
            {"label": "Situation assessed", "time": now_lbl, "done": True},
            {"label": "Responder contacted", "time": "Pending", "done": False},
        ]
        audit_log = [
            f"{now_lbl} — {occ_lbl} {case_id} received from {person_name} ({category})",
            f"{now_lbl} — Safe contact preference: {comm_pref}",
        ]
        sensitive = payload.get("sensitiveSummary") or (
            f"Recorded in Manager Response Center ({occ_lbl} from {person_name}). "
            f"Channel rule: {comm_pref}."
        )

        db.execute(
            """
            INSERT INTO cases (
                id, person_id, category, priority, status, is_active_emergency,
                location_hint, comm_preference, assigned_responder, delayed,
                sensitive_summary, timeline_json, audit_log_json, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                case_id,
                person_id,
                category,
                priority,
                status,
                is_emergency,
                location_hint,
                comm_pref,
                responder,
                False,
                sensitive,
                json.dumps(timeline),
                json.dumps(audit_log),
                now_iso,
            ),
        )

        if payload.get("lat") is not None and payload.get("lng") is not None:
            lat = float(payload["lat"])
            lng = float(payload["lng"])
            acc = float(payload.get("accuracy") or 0)
            src = (payload.get("locationSource") or "gps").strip()
            sos_t = (payload.get("sosType") or category).strip()
            lbl = (payload.get("locationLabel") or location_hint).strip()
            db.execute(
                """
                INSERT INTO locations (case_id, lat, lng, accuracy_m, label, sos_type, source, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (case_id, lat, lng, acc, lbl, sos_t, src, now_iso),
            )

    data = list_cases_and_people()
    created = next((c for c in data["cases"] if c["id"] == case_id), None)
    return {"case": created, "occurrence": occ_lbl, "people": data["people"]}


def update_case(case_id, patch):
    init_db()
    now_lbl = _now_label()
    with _DBConn() as db:
        row = db.fetchone("SELECT * FROM cases WHERE id = ?", (case_id,))
        if not row:
            return None

        status = patch.get("status", row["status"])
        assigned = patch.get("responder", row["assigned_responder"])
        delayed = patch["delayed"] if "delayed" in patch else bool(row["delayed"])
        is_em = patch["isActiveEmergency"] if "isActiveEmergency" in patch else bool(row["is_active_emergency"])
        audit_log = json.loads(row["audit_log_json"] or "[]")
        timeline = json.loads(row["timeline_json"] or "[]")

        if patch.get("auditNote"):
            audit_log.append(f"{now_lbl} — {patch['auditNote']}")
        elif "status" in patch and patch["status"] != row["status"]:
            audit_log.append(f"{now_lbl} — Status updated to \"{status}\"")
        elif "responder" in patch and patch["responder"] != row["assigned_responder"]:
            audit_log.append(f"{now_lbl} — Assigned to {assigned}")

        if patch.get("timelineNote"):
            timeline.append({"label": patch["timelineNote"], "time": now_lbl, "done": True})

        db.execute(
            """
            UPDATE cases
            SET status = ?, assigned_responder = ?, delayed = ?, is_active_emergency = ?,
                timeline_json = ?, audit_log_json = ?
            WHERE id = ?
            """,
            (status, assigned, bool(delayed), bool(is_em), json.dumps(timeline), json.dumps(audit_log), case_id),
        )

        if patch.get("managerMessage"):
            db.execute(
                "INSERT INTO messages (case_id, sender, text, created_at) VALUES (?, ?, ?, ?)",
                (case_id, "manager", patch["managerMessage"].strip(), now_lbl),
            )

    data = list_cases_and_people()
    return next((c for c in data["cases"] if c["id"] == case_id), None)


def list_messages(case_id):
    init_db()
    with _DBConn() as db:
        rows = db.fetchall("SELECT id, case_id, sender, text, created_at FROM messages WHERE case_id = ? ORDER BY id ASC", (case_id,))
    return [{"id": r["id"], "sender": r["sender"], "text": r["text"], "time": r["created_at"]} for r in rows]


def add_message(case_id, sender, text):
    init_db()
    now_lbl = _now_label()
    with _DBConn() as db:
        db.execute(
            "INSERT INTO messages (case_id, sender, text, created_at) VALUES (?, ?, ?, ?)",
            (case_id, sender, text, now_lbl),
        )
    return {"sender": sender, "text": text, "time": now_lbl}


def _haversine_km(lat1, lng1, lat2, lng2):
    r_km = 6371.0
    d_lat = math.radians(lat2 - lat1)
    d_lng = math.radians(lng2 - lng1)
    a = (
        math.sin(d_lat / 2) ** 2
        + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * (math.sin(d_lng / 2) ** 2)
    )
    return r_km * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def list_responders():
    init_db()
    with _DBConn() as db:
        rows = db.fetchall("SELECT * FROM responders ORDER BY id ASC")
    return {
        "responders": [
            {
                "id": r["id"],
                "name": r["name"],
                "zone": r["zone"],
                "lat": float(r["lat"]),
                "lng": float(r["lng"]),
                "available": bool(r["available"]),
                "updatedAt": r["updated_at"],
            }
            for r in rows
        ]
    }


def upsert_responder(payload):
    init_db()
    rid = (payload.get("id") or "R1").strip()
    now_iso = datetime.utcnow().isoformat() + "Z"
    with _DBConn() as db:
        row = db.fetchone("SELECT * FROM responders WHERE id = ?", (rid,))
        if row:
            name = (payload.get("name") or row["name"]).strip()
            zone = (payload.get("zone") or row["zone"]).strip()
            lat = float(payload["lat"]) if payload.get("lat") is not None else float(row["lat"])
            lng = float(payload["lng"]) if payload.get("lng") is not None else float(row["lng"])
            avail = bool(payload["available"]) if "available" in payload else bool(row["available"])
            db.execute(
                "UPDATE responders SET name = ?, zone = ?, lat = ?, lng = ?, available = ?, updated_at = ? WHERE id = ?",
                (name, zone, lat, lng, avail, now_iso, rid),
            )
        else:
            name = (payload.get("name") or f"Responder {rid}").strip()
            zone = (payload.get("zone") or "Kolkata").strip()
            lat = float(payload.get("lat", 22.4648))
            lng = float(payload.get("lng", 88.3088))
            avail = bool(payload.get("available", True))
            db.execute(
                "INSERT INTO responders (id, name, zone, lat, lng, available, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (rid, name, zone, lat, lng, avail, now_iso),
            )
    return list_responders()


def _format_call_row(r):
    if not r:
        return None
    return {
        "id": r["id"],
        "caseId": r["case_id"],
        "callerLabel": r["caller_label"],
        "status": r["status"],
        "direction": r.get("direction") or "victim-to-responder",
        "callerLat": float(r["caller_lat"]) if r.get("caller_lat") is not None else None,
        "callerLng": float(r["caller_lng"]) if r.get("caller_lng") is not None else None,
        "targetResponderId": r.get("target_responder_id") or "R1",
        "backupResponderId": r.get("backup_responder_id") or "R2",
        "escalated": bool(r.get("escalated")),
        "smsSent": bool(r.get("sms_sent")),
        "offerSdp": r["offer_sdp"],
        "answerSdp": r["answer_sdp"],
        "callerIce": json.loads(r["caller_ice_json"] or "[]"),
        "calleeIce": json.loads(r["callee_ice_json"] or "[]"),
        "createdAt": r["created_at"],
        "updatedAt": r["updated_at"],
    }


def create_call(payload):
    init_db()
    call_id = (payload.get("id") or f"CALL-{_gen_case_id()[3:]}").strip()
    case_id = (payload.get("caseId") or _gen_case_id()).strip()
    caller_label = (payload.get("callerLabel") or "Child (3–10 years)").strip()
    direction = (payload.get("direction") or "victim-to-responder").strip()
    caller_lat = float(payload["callerLat"]) if payload.get("callerLat") is not None else 22.4660
    caller_lng = float(payload["callerLng"]) if payload.get("callerLng") is not None else 88.3095
    offer_sdp = payload.get("offerSdp") or ""
    caller_ice = payload.get("callerIce") or []
    now_iso = datetime.utcnow().isoformat() + "Z"

    with _DBConn() as db:
        resp_rows = db.fetchall("SELECT * FROM responders ORDER BY id ASC")
        avail = [r for r in resp_rows if bool(r["available"])] or resp_rows
        ordered = sorted(
            avail,
            key=lambda r: _haversine_km(caller_lat, caller_lng, float(r["lat"]), float(r["lng"])),
        )
        target_id = (payload.get("targetResponderId") or (ordered[0]["id"] if ordered else "R1")).strip()
        backup_id = (payload.get("backupResponderId") or (ordered[1]["id"] if len(ordered) > 1 else target_id)).strip()

        db.execute(
            "UPDATE calls SET status = 'ended', updated_at = ? WHERE status = 'ringing' AND direction = ?",
            (now_iso, direction),
        )
        db.execute(
            """
            INSERT INTO calls (
                id, case_id, caller_label, status, direction, caller_lat, caller_lng,
                target_responder_id, backup_responder_id, escalated, sms_sent,
                offer_sdp, answer_sdp, caller_ice_json, callee_ice_json, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                call_id,
                case_id,
                caller_label,
                "ringing",
                direction,
                caller_lat,
                caller_lng,
                target_id,
                backup_id,
                False,
                False,
                offer_sdp,
                "",
                json.dumps(caller_ice),
                "[]",
                now_iso,
                now_iso,
            ),
        )
        if direction == "victim-to-responder":
            case_row = db.fetchone("SELECT audit_log_json FROM cases WHERE id = ?", (case_id,))
            if case_row:
                nearest_name = next((r["name"] for r in ordered if r["id"] == target_id), target_id)
                dist_km = _haversine_km(
                    caller_lat, caller_lng,
                    float(ordered[0]["lat"]), float(ordered[0]["lng"])
                ) if ordered else 0.0
                audit_log = json.loads(case_row["audit_log_json"] or "[]")
                audit_log.append(f"{_now_label()} — Auto-routed to nearest unit: {nearest_name} ({dist_km:.2f} km)")
                db.execute(
                    "UPDATE cases SET assigned_responder = ?, audit_log_json = ? WHERE id = ?",
                    (nearest_name, json.dumps(audit_log), case_id),
                )
        row = db.fetchone("SELECT * FROM calls WHERE id = ?", (call_id,))
    return {"call": _format_call_row(row)}


def get_call(call_id=None, direction=None):
    init_db()
    with _DBConn() as db:
        if call_id:
            row = db.fetchone("SELECT * FROM calls WHERE id = ?", (call_id,))
            return {"call": _format_call_row(row)}
        if direction:
            row = db.fetchone(
                "SELECT * FROM calls WHERE status IN ('ringing', 'accepted') AND direction = ? ORDER BY created_at DESC LIMIT 1",
                (direction,),
            )
            return {"call": _format_call_row(row)}
        row = db.fetchone(
            "SELECT * FROM calls WHERE status IN ('ringing', 'accepted') ORDER BY created_at DESC LIMIT 1"
        )
    return {"call": _format_call_row(row)}


def update_call(call_id, patch):
    init_db()
    now_iso = datetime.utcnow().isoformat() + "Z"
    now_lbl = _now_label()
    with _DBConn() as db:
        row = db.fetchone("SELECT * FROM calls WHERE id = ?", (call_id,))
        if not row:
            return None
        status = patch.get("status", row["status"])
        offer_sdp = patch.get("offerSdp", row["offer_sdp"])
        answer_sdp = patch.get("answerSdp", row["answer_sdp"])
        target_id = row.get("target_responder_id") or "R1"
        backup_id = row.get("backup_responder_id") or "R2"
        escalated = bool(row.get("escalated"))
        sms_sent = bool(row.get("sms_sent"))

        if patch.get("escalate") and not escalated:
            escalated = True
            if backup_id and backup_id != target_id:
                target_id = backup_id
            backup_row = db.fetchone("SELECT name FROM responders WHERE id = ?", (target_id,))
            b_name = backup_row["name"] if backup_row else target_id
            case_row = db.fetchone("SELECT audit_log_json FROM cases WHERE id = ?", (row["case_id"],))
            if case_row:
                audit_log = json.loads(case_row["audit_log_json"] or "[]")
                audit_log.append(f"{now_lbl} — Escalated unanswered call to backup unit: {b_name}")
                db.execute(
                    "UPDATE cases SET assigned_responder = ?, audit_log_json = ? WHERE id = ?",
                    (b_name, json.dumps(audit_log), row["case_id"]),
                )

        if status == "missed" and not sms_sent:
            sms_sent = True
            sms_msg = (
                f"URGENT MISSED CALL SMS (Simulated): Child (3–10 yrs) tried to reach SafeBridge Voice "
                f"(Case {row['case_id']}). No responder picked up — open Manager PC Portal to Call Back Victim."
            )
            db.execute(
                "INSERT INTO sms_alerts (case_id, call_id, recipient, message, created_at) VALUES (?, ?, ?, ?, ?)",
                (row["case_id"], call_id, "Manager Command Portal & Duty Responders", sms_msg, now_lbl),
            )
            case_row = db.fetchone("SELECT audit_log_json FROM cases WHERE id = ?", (row["case_id"],))
            if case_row:
                audit_log = json.loads(case_row["audit_log_json"] or "[]")
                audit_log.append(f"{now_lbl} — Missed call; automated SMS alert dispatched to Manager Portal")
                db.execute(
                    "UPDATE cases SET status = ?, delayed = ?, audit_log_json = ? WHERE id = ?",
                    ("Missed call — SMS sent", True, json.dumps(audit_log), row["case_id"]),
                )

        if status == "accepted" and row["status"] != "accepted":
            case_row = db.fetchone("SELECT audit_log_json FROM cases WHERE id = ?", (row["case_id"],))
            if case_row:
                audit_log = json.loads(case_row["audit_log_json"] or "[]")
                audit_log.append(f"{now_lbl} — Responder accepted live 2-way voice call")
                db.execute(
                    "UPDATE cases SET status = ?, delayed = ?, audit_log_json = ? WHERE id = ?",
                    ("Connected — Live Voice", False, json.dumps(audit_log), row["case_id"]),
                )

        caller_ice = json.loads(row["caller_ice_json"] or "[]")
        callee_ice = json.loads(row["callee_ice_json"] or "[]")
        if patch.get("callerIce"):
            caller_ice.extend(patch["callerIce"])
        if patch.get("calleeIce"):
            callee_ice.extend(patch["calleeIce"])
        db.execute(
            """
            UPDATE calls
            SET status = ?, target_responder_id = ?, escalated = ?, sms_sent = ?,
                offer_sdp = ?, answer_sdp = ?, caller_ice_json = ?, callee_ice_json = ?, updated_at = ?
            WHERE id = ?
            """,
            (
                status,
                target_id,
                escalated,
                sms_sent,
                offer_sdp,
                answer_sdp,
                json.dumps(caller_ice),
                json.dumps(callee_ice),
                now_iso,
                call_id,
            ),
        )
        updated = db.fetchone("SELECT * FROM calls WHERE id = ?", (call_id,))
    return {"call": _format_call_row(updated)}


def upsert_location(payload):
    init_db()
    case_id = (payload.get("caseId") or "LIVE-PREVIEW").strip()
    lat = float(payload.get("lat", 22.5726))
    lng = float(payload.get("lng", 88.3639))
    acc = float(payload.get("accuracy") or 0)
    lbl = (payload.get("label") or f"{lat:.4f}° N, {lng:.4f}° E").strip()
    sos_type = (payload.get("sosType") or "").strip()
    source = (payload.get("source") or "gps").strip()
    now_iso = datetime.utcnow().isoformat() + "Z"
    with _DBConn() as db:
        row = db.fetchone("SELECT case_id FROM locations WHERE case_id = ?", (case_id,))
        if row:
            db.execute(
                """
                UPDATE locations
                SET lat = ?, lng = ?, accuracy_m = ?, label = ?, sos_type = ?, source = ?, updated_at = ?
                WHERE case_id = ?
                """,
                (lat, lng, acc, lbl, sos_type, source, now_iso, case_id),
            )
        else:
            db.execute(
                """
                INSERT INTO locations (case_id, lat, lng, accuracy_m, label, sos_type, source, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (case_id, lat, lng, acc, lbl, sos_type, source, now_iso),
            )
        if case_id != "LIVE-PREVIEW":
            db.execute("UPDATE cases SET location_hint = ? WHERE id = ?", (lbl, case_id))
        saved = db.fetchone("SELECT * FROM locations WHERE case_id = ?", (case_id,))
    return {
        "location": {
            "caseId": saved["case_id"],
            "lat": float(saved["lat"]),
            "lng": float(saved["lng"]),
            "accuracy": float(saved["accuracy_m"] or 0),
            "label": saved["label"],
            "sosType": saved["sos_type"],
            "source": saved["source"],
            "updatedAt": saved["updated_at"],
        }
    }


def list_locations():
    init_db()
    with _DBConn() as db:
        rows = db.fetchall("SELECT * FROM locations ORDER BY updated_at DESC")
    return {
        "locations": [
            {
                "caseId": r["case_id"],
                "lat": float(r["lat"]),
                "lng": float(r["lng"]),
                "accuracy": float(r["accuracy_m"] or 0),
                "label": r["label"],
                "sosType": r["sos_type"],
                "source": r["source"],
                "updatedAt": r["updated_at"],
            }
            for r in rows
        ]
    }


def get_storage_mode():
    mode, _ = _get_db_mode()
    return mode


def _compute_age(dob_str):
    if not dob_str:
        return None
    try:
        parts = [int(p) for p in dob_str.strip()[:10].split("-")]
        if len(parts) != 3:
            return None
        by, bm, bd = parts
        today = datetime.now()
        age = today.year - by - ((today.month, today.day) < (bm, bd))
        return max(0, age)
    except Exception:
        return None


def _age_band_for_age(age):
    if age is None:
        return "18+"
    if age <= 10:
        return "3-10"
    if age <= 17:
        return "11-17"
    return "18+"


def _clean_aadhaar(raw):
    digits = "".join(ch for ch in str(raw or "") if ch.isdigit())
    if len(digits) == 12:
        return f"{digits[:4]}-{digits[4:8]}-{digits[8:12]}"
    return digits


def _mask_aadhaar(aadhaar):
    digits = "".join(ch for ch in str(aadhaar or "") if ch.isdigit())
    if len(digits) >= 4:
        return f"XXXX-XXXX-{digits[-4:]}"
    return "XXXX-XXXX-XXXX"


def _format_account(row):
    if not row:
        return None
    age = _compute_age(row["dob"])
    return {
        "id": row["id"],
        "role": row["role"],
        "name": row["name"],
        "email": row["email"],
        "dob": row["dob"],
        "age": age,
        "ageBand": _age_band_for_age(age) if row["role"] == "user" else "manager",
        "aadhaarMasked": _mask_aadhaar(row["aadhaar"]),
        "govtId": row["govt_id"] or "",
        "hasPasscode": bool(row["passcode"]),
        "createdAt": row["created_at"],
    }


def list_accounts():
    init_db()
    with _DBConn() as db:
        acc_rows = db.fetchall("SELECT * FROM accounts ORDER BY created_at ASC")
        gid_rows = db.fetchall("SELECT * FROM govt_ids ORDER BY created_at DESC")
    accounts = [_format_account(r) for r in acc_rows]
    govt_ids = [
        {
            "govtId": g["govt_id"],
            "name": g["name"],
            "email": g["email"],
            "dob": g["dob"],
            "aadhaarMasked": _mask_aadhaar(g["aadhaar"]),
            "claimed": bool(g["claimed"]),
            "createdAt": g["created_at"],
        }
        for g in gid_rows
    ]
    user_count = sum(1 for a in accounts if a["role"] == "user")
    mgr_count = sum(1 for a in accounts if a["role"] == "manager")
    return {
        "accounts": accounts,
        "govtIds": govt_ids,
        "counts": {
            "total": len(accounts),
            "users": user_count,
            "managers": mgr_count,
            "authorizedGovtIds": len(govt_ids),
        },
    }


def issue_govt_id(payload):
    init_db()
    name = (payload.get("name") or "").strip()
    email = (payload.get("email") or "").strip()
    dob = (payload.get("dob") or "").strip()
    aadhaar = _clean_aadhaar(payload.get("aadhaar") or "")
    if not name or not email or not dob or len("".join(c for c in aadhaar if c.isdigit())) != 12:
        return {"error": "Name, Email, 12-digit Aadhaar ID, and Date of Birth are required to issue a Government ID."}
    now_iso = datetime.utcnow().isoformat() + "Z"
    digits = "".join(random.choices(string.digits, k=4))
    govt_id = f"GOV-SB-{digits}"
    with _DBConn() as db:
        while db.fetchone("SELECT govt_id FROM govt_ids WHERE govt_id = ?", (govt_id,)):
            govt_id = f"GOV-SB-{''.join(random.choices(string.digits, k=4))}"
        db.execute(
            "INSERT INTO govt_ids (govt_id, name, email, aadhaar, dob, claimed, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (govt_id, name, email, aadhaar, dob, False, now_iso),
        )
    return {
        "govtId": govt_id,
        "record": {
            "govtId": govt_id,
            "name": name,
            "email": email,
            "dob": dob,
            "aadhaarMasked": _mask_aadhaar(aadhaar),
            "claimed": False,
        },
    }


def register_account(payload):
    init_db()
    role = (payload.get("role") or "user").strip().lower()
    name = (payload.get("name") or "").strip()
    email = (payload.get("email") or "").strip()
    dob = (payload.get("dob") or "").strip()
    aadhaar = _clean_aadhaar(payload.get("aadhaar") or "")
    passcode = (payload.get("passcode") or "").strip()
    govt_id = (payload.get("govtId") or "").strip().upper()
    if not name or not email or not dob or len("".join(c for c in aadhaar if c.isdigit())) != 12:
        return {"error": "Name, Email, 12-digit Aadhaar ID, and Date of Birth are required."}

    now_iso = datetime.utcnow().isoformat() + "Z"
    acc_id = f"ACC-{''.join(random.choices(string.ascii_uppercase + string.digits, k=5))}"

    with _DBConn() as db:
        if role == "manager":
            if not govt_id:
                return {"error": "Government ID is required for Manager registration."}
            gid_row = db.fetchone("SELECT * FROM govt_ids WHERE UPPER(govt_id) = UPPER(?)", (govt_id,))
            if not gid_row:
                return {"error": f"Government ID '{govt_id}' is not registered in our system yet. Pre-register first to generate a Government ID."}
            if _clean_aadhaar(gid_row["aadhaar"]) != aadhaar:
                return {"error": "Aadhaar ID does not match the pre-registered Government ID record."}
            db.execute("UPDATE govt_ids SET claimed = ? WHERE govt_id = ?", (True, gid_row["govt_id"]))
            govt_id = gid_row["govt_id"]

        db.execute(
            "INSERT INTO accounts (id, role, name, email, dob, aadhaar, govt_id, passcode, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (acc_id, role, name, email, dob, aadhaar, govt_id, passcode, now_iso),
        )
        row = db.fetchone("SELECT * FROM accounts WHERE id = ?", (acc_id,))
    return {"account": _format_account(row), "counts": list_accounts()["counts"]}


def login_account(payload):
    init_db()
    role = (payload.get("role") or "user").strip().lower()
    identifier = (payload.get("identifier") or payload.get("email") or "").strip().lower()
    passcode = (payload.get("passcode") or "").strip()
    govt_id = (payload.get("govtId") or "").strip().upper()
    if not identifier:
        return {"error": "Enter your email or username."}

    with _DBConn() as db:
        row = db.fetchone(
            "SELECT * FROM accounts WHERE role = ? AND (LOWER(email) = ? OR LOWER(name) = ?) ORDER BY created_at DESC LIMIT 1",
            (role, identifier, identifier),
        )
        if not row:
            return {"error": f"No {role} account found matching '{identifier}'."}
        if role == "manager":
            if not govt_id:
                return {"error": "Government ID is required for Manager login."}
            if (row["govt_id"] or "").upper() != govt_id:
                return {"error": "Government ID does not match this Manager account."}
        if passcode and passcode != "••••••••" and row["passcode"] and row["passcode"] != passcode:
            return {"error": "Incorrect passcode."}
    return {"account": _format_account(row), "counts": list_accounts()["counts"]}


def update_account_dob(payload):
    init_db()
    acc_id = (payload.get("id") or "").strip()
    dob = (payload.get("dob") or "").strip()
    if not acc_id or not dob:
        return {"error": "Account ID and Date of Birth required."}
    with _DBConn() as db:
        db.execute("UPDATE accounts SET dob = ? WHERE id = ?", (dob, acc_id))
        row = db.fetchone("SELECT * FROM accounts WHERE id = ?", (acc_id,))
    if not row:
        return {"error": "Account not found."}
    return {"account": _format_account(row)}
