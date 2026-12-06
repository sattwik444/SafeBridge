import os
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from backend import llm, storage

load_dotenv()

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))

app = FastAPI(title="SafeBridge Prototype API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def _startup():
    storage.init_db()


@app.get("/api/health")
def api_health():
    return {
        "ok": True,
        "db": storage.get_storage_mode(),
        "llmConfigured": llm.has_llm_key(),
    }


@app.get("/api/cases")
def api_get_cases():
    return storage.list_cases_and_people()


@app.post("/api/cases")
async def api_post_case(req: Request):
    payload = await req.json()
    return storage.create_case(payload)


@app.patch("/api/cases")
async def api_patch_case_query(req: Request, id: str = ""):
    if not id:
        raise HTTPException(status_code=400, detail="Missing case id")
    patch = await req.json()
    updated = storage.update_case(id, patch)
    if not updated:
        raise HTTPException(status_code=404, detail="Case not found")
    return {"case": updated}


@app.patch("/api/cases/{case_id}")
async def api_patch_case(case_id: str, req: Request):
    patch = await req.json()
    updated = storage.update_case(case_id, patch)
    if not updated:
        raise HTTPException(status_code=404, detail="Case not found")
    return {"case": updated}


@app.get("/api/people")
def api_get_people():
    data = storage.list_cases_and_people()
    return {"people": data["people"]}


@app.get("/api/locations")
def api_get_locations():
    return storage.list_locations()


@app.post("/api/locations")
async def api_post_location(req: Request):
    payload = await req.json()
    return storage.upsert_location(payload)


@app.get("/api/rtc-config")
def api_rtc_config():
    servers = [
        {"urls": "stun:stun.l.google.com:19302"},
        {"urls": "stun:stun1.l.google.com:19302"},
        {"urls": "stun:stun.cloudflare.com:3478"},
    ]
    turn_url = os.environ.get("TURN_URL", "").strip()
    turn_user = os.environ.get("TURN_USERNAME", "").strip()
    turn_cred = os.environ.get("TURN_CREDENTIAL", "").strip()
    if turn_url:
        entry = {"urls": [u.strip() for u in turn_url.split(",") if u.strip()]}
        if turn_user:
            entry["username"] = turn_user
        if turn_cred:
            entry["credential"] = turn_cred
        servers.append(entry)
    return {"iceServers": servers, "turnConfigured": bool(turn_url)}


@app.get("/api/responders")
def api_get_responders():
    return storage.list_responders()


@app.post("/api/responders")
async def api_post_responder(req: Request):
    payload = await req.json()
    return storage.upsert_responder(payload)


@app.get("/api/accounts")
def api_get_accounts():
    return storage.list_accounts()


@app.post("/api/accounts")
async def api_post_accounts(req: Request):
    payload = await req.json()
    action = (payload.get("action") or "login").strip().lower()
    if action == "issue-govt-id":
        res = storage.issue_govt_id(payload)
    elif action == "register":
        res = storage.register_account(payload)
    elif action == "update-dob":
        res = storage.update_account_dob(payload)
    else:
        res = storage.login_account(payload)
    if res.get("error"):
        raise HTTPException(status_code=400, detail=res["error"])
    return res


@app.get("/api/calls")
def api_get_calls(id: str | None = None, direction: str | None = None):
    return storage.get_call(id, direction)


@app.post("/api/calls")
async def api_post_call(req: Request):
    payload = await req.json()
    return storage.create_call(payload)


@app.patch("/api/calls")
async def api_patch_call_query(req: Request, id: str = ""):
    if not id:
        raise HTTPException(status_code=400, detail="Missing call id")
    patch = await req.json()
    updated = storage.update_call(id, patch)
    if not updated:
        raise HTTPException(status_code=404, detail="Call not found")
    return updated


@app.patch("/api/calls/{call_id}")
async def api_patch_call(call_id: str, req: Request):
    patch = await req.json()
    updated = storage.update_call(call_id, patch)
    if not updated:
        raise HTTPException(status_code=404, detail="Call not found")
    return updated


@app.get("/api/chat")
def api_get_chat(case_id: str = "SB-4P12"):
    return {"messages": storage.list_messages(case_id)}


@app.post("/api/chat")
async def api_post_chat(req: Request):
    payload = await req.json()
    case_id = (payload.get("caseId") or "SB-4P12").strip()
    user_text = (payload.get("text") or "").strip()
    context = payload.get("context") or {}
    if not user_text:
        raise HTTPException(status_code=400, detail="Empty message")

    history = storage.list_messages(case_id)
    storage.add_message(case_id, "user", user_text)
    result = llm.generate_support_reply(user_text, history=history, context=context)
    storage.add_message(case_id, "llm", result["reply"])
    return {
        "reply": result["reply"],
        "provider": result["provider"],
        "error": result.get("error"),
        "messages": storage.list_messages(case_id),
    }


@app.post("/api/reset")
def api_reset():
    storage.init_db(force_reseed=True)
    return storage.list_cases_and_people()


@app.get("/")
def serve_index():
    return FileResponse(os.path.join(ROOT_DIR, "index.html"))


app.mount("/", StaticFiles(directory=ROOT_DIR, html=True), name="static")
