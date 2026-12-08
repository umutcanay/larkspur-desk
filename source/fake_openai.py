"""A stand-in for the OpenAI Responses API, for testing the notebook's plumbing offline.

It is NOT a model: it fills fields with keyword rules, so its answers are only plausible. It checks the request
shapes the real API checks (strict schemas, tool-call ids, reasoning items passed back), so the notebook's code
paths are exercised. Its answers must never be used as a replay file for learners.
"""
import json, re, random, hashlib


class FakeResponse:
    def __init__(self, status, data, headers=None):
        self.status_code, self._data, self.headers = status, data, headers or {}
        self.text = json.dumps(data)

    def json(self):
        return self._data


def _err(msg, status=400):
    return FakeResponse(status, {"error": {"message": msg, "type": "invalid_request_error"}})


def _check_strict(schema, where):
    if schema.get("type") == "object":
        props = schema.get("properties", {})
        if schema.get("additionalProperties") is not False:
            return f"{where}: additionalProperties must be false"
        if set(schema.get("required", [])) != set(props):
            return f"{where}: every property must be required"
        for k, v in props.items():
            e = _check_strict(v, f"{where}.{k}")
            if e:
                return e
    return None


def _tokens(x):
    return max(1, len(json.dumps(x, ensure_ascii=False)) // 4)


def _user_text(items):
    for it in items:
        if it.get("role") == "user":
            c = it["content"]
            return c if isinstance(c, str) else " ".join(p.get("text", "") for p in c)
    return ""


def _triage(text):
    t = text.lower()
    lang = "es" if re.search(r"\b(hola|pedido|gracias|quiero|buenos|todavía|compré|devolví)\b", t) else \
           "pt" if re.search(r"\b(olá|obrigad|gostaria|panelas)\b", t) else "en"
    num = re.search(r"LK-\d{5}", text)
    intent = "other"
    for word, it in [("seo", "other"), ("journalist", "other"), ("charged twice", "billing"), ("refund", "billing"),
                     ("plata", "billing"), ("cancel", "cancel_or_change"), ("address", "cancel_or_change"),
                     ("broken", "damaged_on_arrival"), ("cracked", "damaged_on_arrival"), ("chispas", "stopped_working"),
                     ("no prende", "stopped_working"), ("devolver", "return"), ("trocar", "return"),
                     ("late", "late_delivery"), ("atrasado", "late_delivery"), ("todavía no llegó", "late_delivery"),
                     ("when will", "order_status"), ("dónde está", "order_status"), ("shipped", "order_status"),
                     ("?", "product_question")]:
        if word in t:
            intent = it
            break
    person = any(w in t for w in ["legal", "journalist", "chispas", "fuego", "fire"])
    urgency = 3 if person or "twice" in t else (2 if intent in ("billing", "damaged_on_arrival", "late_delivery",
                                                                 "stopped_working") else 1)
    return {"intent": intent, "urgency": urgency, "order_number": num.group(0) if num else None,
            "language": lang, "needs_person": person}


def handle(path, body):
    if path == "/responses/input_tokens":
        return FakeResponse(200, {"object": "response.input_tokens", "input_tokens": _tokens(body["input"])})
    if path != "/responses":
        return _err("unknown path", 404)
    for k in ("temperature", "top_p"):
        if k in body:
            return _err(f"Unsupported parameter: '{k}' is not supported with this model.")
    items = body["input"] if isinstance(body["input"], list) else [{"role": "user", "content": body["input"]}]
    effort = body.get("reasoning", {}).get("effort", "medium")
    # The real API: a function_call_output needs its function_call earlier in the input,
    # and (store=false) a function_call needs the reasoning item that came with it.
    seen_calls, seen_reasoning = set(), set()
    for it in items:
        if it.get("type") == "reasoning":
            if not it.get("encrypted_content"):
                return _err(f"Item with id '{it.get('id')}' not found. Items are not persisted when `store` is set to false.", 404)
            seen_reasoning.add(it["id"])
        if it.get("type") == "function_call":
            if effort != "none" and it.get("_reasoning") not in seen_reasoning:
                return _err(f"Item '{it['id']}' of type 'function_call' was provided without its required 'reasoning' item.")
            seen_calls.add(it["call_id"])
        if it.get("type") == "function_call_output" and it["call_id"] not in seen_calls:
            return _err(f"No tool call found for function call output with call_id {it['call_id']}.")
    for tool in body.get("tools", []):
        e = _check_strict(tool["parameters"], tool["name"]) if tool.get("strict") else None
        if e:
            return _err("Invalid schema for function: " + e)
    seed = int(hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()[:8], 16)
    rng = random.Random(seed)
    reasoning_tokens = {"none": 0, "low": rng.randint(20, 90), "medium": rng.randint(120, 300)}.get(effort, 400)
    out = []
    rid = f"rs_{seed:08x}"
    if effort != "none":
        out.append({"id": rid, "type": "reasoning", "summary": [], "encrypted_content": "gAAAA" + "x" * 40})
    text = _user_text(items)
    fmt = (body.get("text") or {}).get("format")
    if fmt:
        e = _check_strict(fmt["schema"], fmt["name"])
        if e:
            return _err("Invalid schema for response_format: " + e)
        out.append({"id": f"msg_{seed:08x}", "type": "message", "status": "completed", "role": "assistant",
                    "content": [{"type": "output_text", "text": json.dumps(_triage(text)), "annotations": []}]})
    elif body.get("tools") and not any(it.get("type") == "function_call_output" for it in items):
        nums = list(dict.fromkeys(re.findall(r"LK-\d{5}", text)))
        email = re.search(r"<([^>]+)>", text)
        if nums and email:
            for i, n in enumerate(nums):
                out.append({"id": f"fc_{seed:08x}{i}", "type": "function_call", "status": "completed",
                            "call_id": f"call_{seed:08x}{i}", "name": "lookup_order", "_reasoning": rid,
                            "arguments": json.dumps({"order_number": n, "email": email.group(1)})})
        else:
            out.append({"id": f"msg_{seed:08x}", "type": "message", "status": "completed", "role": "assistant",
                        "content": [{"type": "output_text", "annotations": [],
                                     "text": "Could you please send us your order number (LK- and 5 digits)? Larkspur Home customer service"}]})
    else:
        results = [it["output"] for it in items if it.get("type") == "function_call_output"]
        reply = ("Thank you for your message. " + " ".join(
            f"Order {json.loads(r).get('order_number', '?')} is {json.loads(r).get('status', 'not found')}." for r in results)
            if results else "Thank you for your order. We hope you enjoy your new kettle.")
        out.append({"id": f"msg_{seed:08x}", "type": "message", "status": "completed", "role": "assistant",
                    "content": [{"type": "output_text", "text": reply + " Larkspur Home customer service",
                                 "annotations": []}]})
    inp = _tokens(items) + _tokens(body.get("instructions", "")) + _tokens(body.get("tools", []))
    outp = reasoning_tokens + _tokens(out[-1])
    return FakeResponse(200, {"id": f"resp_{seed:08x}", "object": "response", "status": "completed",
                              "model": body["model"], "output": out,
                              "usage": {"input_tokens": inp, "input_tokens_details": {"cached_tokens": 0},
                                        "output_tokens": outp, "output_tokens_details": {"reasoning_tokens": reasoning_tokens},
                                        "total_tokens": inp + outp}})


def install(requests_module, fail_first=0):
    """Replace requests.post with the fake. fail_first=n makes the first n calls return HTTP 429."""
    state = {"left": fail_first, "calls": 0}

    def post(url, headers=None, json=None, timeout=None):
        state["calls"] += 1
        assert headers["Authorization"].startswith("Bearer ")
        if state["left"] > 0:
            state["left"] -= 1
            return FakeResponse(429, {"error": {"message": "Rate limit reached"}}, {"retry-after": "0"})
        return handle(url.replace("https://api.openai.com/v1", "").replace("https://parley.api.mit.edu/v1", ""), json)

    requests_module.post = post
    return state
