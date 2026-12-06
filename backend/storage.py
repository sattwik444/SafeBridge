import json
import os
import random
import sqlite3
import string
from datetime import datetime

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
            """
            CREATE TABLE IF NOT EXISTS calls (
                id TEXT PRIMARY KEY,
                case_id TEXT NOT NULL,
                caller_label TEXT NOT NULL DEFAULT 'Child (3–7 years)',
                status TEXT NOT NULL DEFAULT 'ringing',
                offer_sdp TEXT NOT NULL DEFAULT '',
                answer_sdp TEXT NOT NULL DEFAULT '',
                caller_ice_json TEXT NOT NULL DEFAULT '[]',
                callee_ice_json TEXT NOT NULL DEFAULT '[]',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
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

        if force_reseed:
            db.execute("DELETE FROM locations")
            db.execute("DELETE FROM calls")
            db.execute("DELETE FROM messages")
            db.execute("DELETE FROM cases")
            db.execute("DELETE FROM people")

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

    summary = {
        "active": len(formatted_cases) + 21,  # Prototype baseline + live cases
        "liveTotal": len(formatted_cases),
        "immediate": sum(1 for c in formatted_cases if c["priority"] == "Immediate"),
        "high": sum(1 for c in formatted_cases if c["priority"] == "High priority"),
        "followup": sum(1 for c in formatted_cases if "follow" in c["status"].lower() or "previously" in c["status"].lower()),
        "awaiting": sum(1 for c in formatted_cases if "awaiting" in c["status"].lower()),
    }
    return {"cases": formatted_cases, "people": people_list, "summary": summary}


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


def _format_call_row(r):
    if not r:
        return None
    return {
        "id": r["id"],
        "caseId": r["case_id"],
        "callerLabel": r["caller_label"],
        "status": r["status"],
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
    caller_label = (payload.get("callerLabel") or "Child (3–7 years)").strip()
    offer_sdp = payload.get("offerSdp") or ""
    caller_ice = payload.get("callerIce") or []
    now_iso = datetime.utcnow().isoformat()
    with _DBConn() as db:
        db.execute("UPDATE calls SET status = 'ended', updated_at = ? WHERE status = 'ringing'", (now_iso,))
        db.execute(
            """
            INSERT INTO calls (
                id, case_id, caller_label, status, offer_sdp, answer_sdp,
                caller_ice_json, callee_ice_json, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                call_id,
                case_id,
                caller_label,
                "ringing",
                offer_sdp,
                "",
                json.dumps(caller_ice),
                "[]",
                now_iso,
                now_iso,
            ),
        )
        row = db.fetchone("SELECT * FROM calls WHERE id = ?", (call_id,))
    return {"call": _format_call_row(row)}


def get_call(call_id=None):
    init_db()
    with _DBConn() as db:
        if call_id:
            row = db.fetchone("SELECT * FROM calls WHERE id = ?", (call_id,))
            return {"call": _format_call_row(row)}
        row = db.fetchone(
            "SELECT * FROM calls WHERE status IN ('ringing', 'accepted') ORDER BY created_at DESC LIMIT 1"
        )
    return {"call": _format_call_row(row)}


def update_call(call_id, patch):
    init_db()
    now_iso = datetime.utcnow().isoformat()
    with _DBConn() as db:
        row = db.fetchone("SELECT * FROM calls WHERE id = ?", (call_id,))
        if not row:
            return None
        status = patch.get("status", row["status"])
        offer_sdp = patch.get("offerSdp", row["offer_sdp"])
        answer_sdp = patch.get("answerSdp", row["answer_sdp"])
        caller_ice = json.loads(row["caller_ice_json"] or "[]")
        callee_ice = json.loads(row["callee_ice_json"] or "[]")
        if patch.get("callerIce"):
            caller_ice.extend(patch["callerIce"])
        if patch.get("calleeIce"):
            callee_ice.extend(patch["calleeIce"])
        db.execute(
            """
            UPDATE calls
            SET status = ?, offer_sdp = ?, answer_sdp = ?,
                caller_ice_json = ?, callee_ice_json = ?, updated_at = ?
            WHERE id = ?
            """,
            (status, offer_sdp, answer_sdp, json.dumps(caller_ice), json.dumps(callee_ice), now_iso, call_id),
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
