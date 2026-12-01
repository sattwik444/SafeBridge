import os
import requests

SYSTEM_PROMPT = """You are SafeBridge Support Guide, a calm, trauma-informed safety assistant inside a Women's & Child Safety Assistance prototype.

Core safety & communication rules:
1. Keep replies short (2 to 4 brief sentences), calm, clear, and non-judgmental.
2. NEVER ask "What crime was committed?" Instead focus on "What help do you need right now?" and immediate physical safety.
3. NEVER advise physical confrontation with police, authorities, or an abusive person. When an authority figure is involved, remind calmly that independent legal and oversight help exists.
4. If the user is a child (age 3-8 or 9-12) or sounds young/scared, use very simple, reassuring words with zero jargon and remind them they are not in trouble.
5. If silent mode is active, acknowledge that you will keep everything quiet and text-only.
6. Be honest when relevant that SafeBridge is a competition prototype simulation (not connected to live 112/911 emergency dispatch)."""


def _fallback_reply(user_text, context):
    txt = (user_text or "").lower()
    silent = context.get("silentMode", False)
    age = context.get("ageGroup")
    lang = context.get("language", "en")

    if age in ("3-5", "6-8"):
        return "You are safe to talk here and you are not in trouble. Stay somewhere safe if you can—our prototype child-safety helper is listening."
    if "police" in txt or "authority" in txt or "detained" in txt:
        return "Stay calm and avoid any physical confrontation. You have the right to independent legal support, and you can use our Rights or Legal pathway here."
    if "shelter" in txt or "safe place" in txt or "home" in txt:
        return "I hear that you need a safe place. A simulated shelter coordinator has your request—share only what feels safe right now."
    if silent or "speak" in txt or "quiet" in txt:
        return "Understood—staying quiet and text-only. You do not have to explain everything at once; short words are completely fine."
    if lang == "hi":
        return "आपका संदेश सुरक्षित रूप से मिल गया है। शांत रहें—आपको सब कुछ एक साथ बताने की ज़रूरत नहीं है।"
    if lang == "es":
        return "Tu mensaje fue recibido de forma segura. Tómate tu tiempo; no necesitas explicarlo todo ahora."
    return "Your message is noted safely. Take your time—you do not need to repeat details, and a simulated support responder can guide your next step."


def has_llm_key():
    return bool(os.environ.get("GEMINI_API_KEY", "").strip() or os.environ.get("GROQ_API_KEY", "").strip())


def generate_support_reply(user_text, history=None, context=None):
    history = history or []
    context = context or {}
    ctx_note = (
        f"[Context: language={context.get('language', 'en')}, "
        f"silentMode={context.get('silentMode', False)}, "
        f"ageGroup={context.get('ageGroup') or 'unspecified'}, "
        f"category={context.get('category') or 'General'}]"
    )

    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if gemini_key:
        try:
            contents = []
            for h in history[-8:]:
                role = "model" if h.get("sender") in ("llm", "manager", "responder") else "user"
                contents.append({"role": role, "parts": [{"text": h.get("text", "")}]})
            contents.append({"role": "user", "parts": [{"text": f"{ctx_note}\n{user_text}"}]})

            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={gemini_key}"
            resp = requests.post(
                url,
                json={
                    "systemInstruction": {"parts": [{"text": SYSTEM_PROMPT}]},
                    "contents": contents,
                    "generationConfig": {"temperature": 0.4, "maxOutputTokens": 180},
                },
                timeout=15,
            )
            resp.raise_for_status()
            data = resp.json()
            text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
            if text:
                return {"reply": text, "provider": "gemini-2.5-flash"}
        except Exception:
            pass

    groq_key = os.environ.get("GROQ_API_KEY", "").strip()
    if groq_key:
        try:
            msgs = [{"role": "system", "content": SYSTEM_PROMPT}]
            for h in history[-8:]:
                role = "assistant" if h.get("sender") in ("llm", "manager", "responder") else "user"
                msgs.append({"role": role, "content": h.get("text", "")})
            msgs.append({"role": "user", "content": f"{ctx_note}\n{user_text}"})

            resp = requests.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={"Authorization": f"Bearer {groq_key}", "Content-Type": "application/json"},
                json={"model": "llama-3.3-70b-versatile", "messages": msgs, "temperature": 0.4, "max_tokens": 180},
                timeout=15,
            )
            resp.raise_for_status()
            text = resp.json()["choices"][0]["message"]["content"].strip()
            if text:
                return {"reply": text, "provider": "groq-llama-3.3-70b"}
        except Exception:
            pass

    return {"reply": _fallback_reply(user_text, context), "provider": "prototype-fallback"}
