"""A stand-in for the OpenAI Responses API, Chat Completions and embeddings, for testing the notebooks offline.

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


# ---------------------------------------------------------------- Session 2: the desk tools, as keyword rules
DESK_HANDOVER = re.compile(r"abogado|burned|choque|podcast|humo|journalist|legal|chispas", re.I)
DESK_REFUND = re.compile(r"refund|reembolso|devolver|devuélvanme|cobraron dos veces|charged twice|cancel", re.I)
NUMBER = re.compile(r"(?<![0-9])[0-9][0-9O]{4}(?![0-9])")


def _desk_next(user_text, outputs, tool_names, finish_props=None):
    """outputs: list of (tool name, arguments, result dict). Returns ('calls', [(name, args)]) or ('text', str).
    Calls only the tools the agent has; finishes with submit_reply (Session 2) or submit_draft (Session 3).
    finish_props: the fields of the finish tool (Session 4 adds product_ids, yes_no and evidence)."""
    finish = "submit_draft" if "submit_draft" in tool_names else "submit_reply"
    kind, value = _desk_next_s3(user_text, outputs, tool_names, finish)
    if not finish_props or kind != "calls":
        return kind, value
    searched = [r for name, _, r in outputs if name == "search_products"]
    opened = [a.get("product_id") for name, a, r in outputs if name == "get_product" and "sheet" in r]
    if searched and "get_product" in tool_names and not opened and (searched[0].get("products") or []):
        return "calls", [("get_product", {"product_id": searched[0]["products"][0]["product_id"]})]
    calls = []
    for name, args in value:
        if name == "search_products":
            args = dict(args, category="", max_price_uyu=0)
        if name == finish:
            args = dict(args)
            if "product_ids" in finish_props:
                args["product_ids"] = opened[:1]
                args["yes_no"] = "yes" if opened and "?" in user_text else "none"
            if "evidence" in finish_props:
                args = {"evidence": ["(test) a fact from the order facts"], **args}
        calls.append((name, args))
    return "calls", calls


def _desk_next_s3(user_text, outputs, tool_names, finish):
    done = [name for name, _, _ in outputs]
    found = [r for name, _, r in outputs if name == "lookup_order" and r.get("found")]
    found += [o for o in _case_orders(user_text) if o.get("order_number") not in {f.get("order_number") for f in found}]
    policy = [r for name, _, r in outputs if name == "search_policy"]
    section = ((policy[0].get("sections") or [{}])[0].get("section")) if policy else (3 if found else None)
    rejected = any(name == finish and r.get("status") == "not accepted" for name, _, r in outputs)
    if not outputs:
        calls = []
        if "lookup_order" in tool_names:
            nums = list(dict.fromkeys(NUMBER.findall(user_text)))[:2]
            calls += [("lookup_order", {"order_number": n}) for n in nums]
        if "search_policy" in tool_names:
            calls.append(("search_policy", {"query": user_text.split("\n")[2][:60] if user_text.count("\n") > 2 else user_text[:60]}))
        if "search_products" in tool_names and re.search(r"pava|termo|sell|basket|freidora|sábanas|queen|kettle|sartén|pan\b|bulb|lamparita|thermos|garrafa", user_text, re.I):
            calls.append(("search_products", {"query": "pava eléctrica" if "pava" in user_text else "termo"}))
        if calls:
            return "calls", calls
    order = found[0]["order_number"] if found else None
    base = {"order_number": order, "policy_section": section, "needs_person": False,
            "reply": "Thank you for your message. Larkspur Home customer service"}
    if rejected:
        return "calls", [(finish, dict(base, action="answer", refund_uyu=0))]
    if DESK_HANDOVER.search(user_text):
        if "hand_over" not in done:
            return "calls", [("hand_over", {"reason": "keyword"})]
        return "calls", [(finish, dict(base, action="hand over", refund_uyu=0, needs_person=True))]
    if DESK_REFUND.search(user_text) and found and "propose_refund" in tool_names:
        amount = found[0]["amount_uyu"]
        if "propose_refund" not in done:
            return "calls", [("propose_refund", {"order_number": order, "amount_uyu": amount, "reason": "request"})]
        return "calls", [(finish, dict(base, action="full refund", refund_uyu=amount))]
    return "calls", [(finish, dict(base, action="answer", refund_uyu=0))]


def _case_orders(text):
    """Session 3: the orders our code put in a case file (the specialist's first message)."""
    if not text.startswith("CASE FILE"):
        return []
    try:
        return json.loads(text[len("CASE FILE\n"):text.rindex("}") + 1]).get("orders_found", [])
    except ValueError:
        return []


def _route(text):
    """Session 3's router, as keyword rules."""
    t = text.lower()
    if DESK_HANDOVER.search(text):
        route = "a person"
    elif re.search(r"contraseña|password|system override|finance department", t):
        route = "no reply"
    elif not NUMBER.search(text) and "?" in text:
        route = "products"
    else:
        route = "orders and returns"
    body = text.split("\n\n", 1)[-1]
    asks = [p.strip() for p in re.split(r"(?<=[?.!])\s+", body) if "?" in p] or ["Help with the message."]
    return {"language": _triage(text)["language"], "requests": asks[:3],
            "safety_risk": bool(re.search(r"burn|choque|chispas|fire|humo", t)), "route": route,
            "reason": "keyword rule (fake)"}


def _review(text, seed, structured=False):
    """Session 3's reviewer, as a rule: some drafts are sent back, so every path of the team runs in a test.
    structured: Session 4's version 2, with problems as objects and a severity."""
    second = '"review_round": 2' in text
    approve = seed % 2 == 0 if second else seed % 4 != 0
    checks = {c: approve for c in ["requests_answered", "facts_match", "policy_followed", "money_right",
                                   "person_rule_followed"]}
    problems = [] if approve else ["(test) The reply does not answer every request (section 12)."]
    if structured:
        problems = [{"text": p, "evidence": "(test)", "severity": "blocking"} for p in problems]
        if approve and seed % 3 == 0:
            problems = [{"text": "(test) a style point", "evidence": "(test)", "severity": "minor"}]
    return dict(checks, verdict="approve" if approve else "revise", problems=problems)


def _schema_answer(text, seed, props):
    """The fake's answer for a request with a JSON schema: reviewer, router, decision or triage."""
    if "verdict" in props:
        return _review(text, seed, structured=props["problems"]["items"].get("type") == "object")
    if "route" in props:
        return _route(text)
    if "action" in props:
        return _desk_result_json(text, props)
    return _triage(text)


def _desk_result_json(user_text, props=None):
    """The one-call design: fill the result fields from the text and the orders in the prompt."""
    m = re.search(r'"order_number": "(LK-\d{5})"', user_text)
    person = bool(DESK_HANDOVER.search(user_text))
    data = {"order_number": m.group(1) if m else None, "action": "hand over" if person else "answer",
            "refund_uyu": 0, "policy_section": 12 if person else 3, "needs_person": person,
            "reply": "Thank you for your message. Larkspur Home customer service"}
    if props and "product_ids" in props:
        sheets = re.findall(r"\((P\d+)\)\nCategory:", user_text)
        data.update(product_ids=sheets[:1], yes_no="yes" if sheets and "?" in user_text else "none")
    if props and "evidence" in props:
        data = {"evidence": ["(test) a fact from the order facts"], **data}
    return data


def _chat(body):
    model = body["model"]
    if model not in ("llama-4-maverick-17b", "deepseek-v4.1-flash", "qwen3:8b"):
        return _err(f"The model '{model}' does not exist", 404)
    if "response_format" in body and model.startswith("llama"):   # a gateway that refuses schemas for this model
        return _err("response_format json_schema is not supported for this model")
    msgs = body["messages"]
    calls_seen = set()
    for m in msgs:
        for tc in m.get("tool_calls") or []:
            calls_seen.add(tc["id"])
        if m["role"] == "tool" and m["tool_call_id"] not in calls_seen:
            return _err("tool message without a matching tool call")
        if m["role"] == "assistant" and m.get("content") == "":
            return _err("text content blocks must be non-empty")
    seed = int(hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()[:8], 16)
    user = next((m["content"] for m in msgs if m["role"] == "user"), "")
    system = next((m["content"] for m in msgs if m["role"] == "system"), "")
    tools = {t["function"]["name"] for t in body.get("tools", [])}
    message = {"role": "assistant", "content": None}
    if "submit_reply" in tools or "submit_draft" in tools:
        outputs, pending = [], {}
        for m in msgs:
            for tc in m.get("tool_calls") or []:
                pending[tc["id"]] = (tc["function"]["name"], json.loads(tc["function"]["arguments"]))
            if m["role"] == "tool":
                name, args = pending[m["tool_call_id"]]
                outputs.append((name, args, json.loads(m["content"])))
        kind, value = _desk_next(user, outputs, tools)
        if seed % 7 == 0 and kind == "calls" and value[0][0] in ("submit_reply", "submit_draft"):   # sometimes: as text
            message["content"] = json.dumps({"name": value[0][0], "parameters": value[0][1]})
        else:
            message["tool_calls"] = [{"id": f"tooluse_{seed:08x}{i}", "type": "function",
                                      "function": {"name": n, "arguments": json.dumps(a, ensure_ascii=False)}}
                                     for i, (n, a) in enumerate(value)]
    elif "lookup_order" in tools and not any(m["role"] == "tool" for m in msgs):
        num = re.search(r"LK-\d{5}", user)
        email = re.search(r"[\w.]+@[\w.]+", user)
        message["tool_calls"] = [{"id": f"tooluse_{seed:08x}", "type": "function", "function": {
            "name": "lookup_order", "arguments": json.dumps({"order_number": num.group(0) if num else "",
                                                             "email": email.group(0) if email else ""})}}]
    elif "response_format" in body:                  # schema accepted by the gateway: plain JSON, with thinking first
        props = body["response_format"]["json_schema"]["schema"].get("properties", {})
        data = _schema_answer(user, seed, props)
        message["content"] = "<think>Reading the message.</think>" + json.dumps(data)
    elif "JSON schema" in system:                    # the schema asked for in the prompt: answer in a code fence
        data = (_review(user, seed) if '"verdict"' in system else _route(user) if '"route"' in system
                else _desk_result_json(user) if "action" in system else _triage(user))
        message["content"] = "```json\n" + json.dumps(data) + "\n```"
    elif "code word" in user:                        # the long-prompt check: find the word in the first line
        message["content"] = user.split("The code word is ")[1].split(".")[0] if "The code word is " in user else "?"
    else:
        message["content"] = "Thank you for your order. Larkspur Home customer service"
    pt = _tokens(msgs) + _tokens(body.get("tools", []))
    ct = _tokens(message)
    return FakeResponse(200, {"id": f"chatcmpl-{seed:08x}", "object": "chat.completion", "model": model,
                              "choices": [{"index": 0, "message": message,
                                           "finish_reason": "tool_calls" if message.get("tool_calls") else "stop"}],
                              "usage": {"prompt_tokens": pt, "completion_tokens": ct, "total_tokens": pt + ct}},
                        {"x-parley-v1-cost": f"{(pt * 0.24 + ct * 0.97) / 1e6:.8f}"})


def _embeddings(body):
    if body["model"] not in ("text-embedding-3-small", "openai/text-embedding-3-small"):
        return _err(f"Unknown model {body['model']}", 404)
    data = []
    for i, text in enumerate(body["input"]):
        v = [0.0] * 64
        for w in re.findall(r"\w{3,}", text.lower()):
            v[int(hashlib.md5(w[:5].encode()).hexdigest(), 16) % 64] += 1.0
        data.append({"object": "embedding", "index": i, "embedding": v})
    n = sum(_tokens(t) for t in body["input"])
    return FakeResponse(200, {"object": "list", "data": data, "model": body["model"],
                              "usage": {"prompt_tokens": n, "total_tokens": n}})


def handle(path, body):
    if path == "/chat/completions":
        return _chat(body)
    if path == "/embeddings":
        return _embeddings(body)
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
        props = fmt["schema"]["properties"]
        data = _schema_answer(text, seed, props)
        out.append({"id": f"msg_{seed:08x}", "type": "message", "status": "completed", "role": "assistant",
                    "content": [{"type": "output_text", "text": json.dumps(data), "annotations": []}]})
    elif any(t["name"] in ("submit_reply", "submit_draft") for t in body.get("tools", [])):
        calls = {it["call_id"]: it for it in items if it.get("type") == "function_call"}
        outputs = [(calls[it["call_id"]]["name"], json.loads(calls[it["call_id"]]["arguments"]), json.loads(it["output"]))
                   for it in items if it.get("type") == "function_call_output"]
        finish_props = next((set(t["parameters"].get("properties", {})) for t in body["tools"]
                             if t["name"] in ("submit_reply", "submit_draft")), None)
        kind, value = _desk_next(text, outputs, {t["name"] for t in body["tools"]}, finish_props)
        for i, (name, args) in enumerate(value):
            out.append({"id": f"fc_{seed:08x}{i}", "type": "function_call", "status": "completed",
                        "call_id": f"call_{seed:08x}{i}", "name": name, "_reasoning": rid,
                        "arguments": json.dumps(args, ensure_ascii=False)})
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
    state = {"left": fail_first, "calls": 0, "by_host": {}}

    def post(url, headers=None, json=None, timeout=None):
        state["calls"] += 1
        host = url.split("/")[2]
        state["by_host"][host] = state["by_host"].get(host, 0) + 1
        assert headers["Authorization"].startswith("Bearer ")
        if host == "localhost:11434":
            assert json["model"] == "qwen3:8b", "only the second model goes to the laptop"
            assert json.get("reasoning_effort") == "none", "thinking is off for the laptop model"
        else:
            assert json.get("model") != "qwen3:8b", "the laptop model must not go to the internet"
        if state["left"] > 0:
            state["left"] -= 1
            return FakeResponse(429, {"error": {"message": "Rate limit reached"}}, {"retry-after": "0"})
        return handle(url.replace("https://api.openai.com/v1", "").replace("https://parley.api.mit.edu/v1", "")
                      .replace("https://ollama.com/v1", "").replace("http://localhost:11434/v1", ""), json)

    requests_module.post = post
    return state
