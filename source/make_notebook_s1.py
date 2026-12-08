"""Build S1_one_call_to_agent.ipynb and desk_s1.py from the cells below.

Cells marked DESK are the parts of the desk that later sessions reuse; they are also written, in order, to desk_s1.py,
so the notebook and the module cannot drift apart.
"""
import json, sys
from pathlib import Path

OUT = Path(sys.argv[1] if len(sys.argv) > 1 else "../course")
cells = []   # (kind, source, is_desk)

def md(text):
    cells.append(("markdown", text.strip("\n"), False))

def code(text, desk=False):
    cells.append(("code", text.strip("\n"), desk))

# =====================================================================================================
md("""
# Session 1 — From one call to an agent

**Larkspur support desk, part 1 of 4.** Larkspur Home is a fictional online store for home and kitchen goods in Uruguay. Over four sessions we build its customer-service desk. Today the desk learns to read a message, sort it, look up an order, and answer a simple question about it, with every step logged and priced.

**Today's question:** when does a task need an agent, and when is one well-written call, or a fixed script, enough?

| Step | What we add | Time |
|---|---|---|
| 1 | Connect: one call, and its bill | 5 min |
| 2 | Tokens and language | 5 min |
| 3 | Triage with a fixed output format, on 20 messages | 12 min |
| 4 | The first tool: `lookup_order` | 10 min |
| 5 | The agent loop, with a step log | 15 min |
| 6 | The bill for the session | 3 min |

**Three ways to follow.**
- **Watch** the instructor's screen. Nothing to set up.
- **Replay:** run every cell without a key (*Runtime → Run all*). The model's answers come from the instructor's recorded run, so your numbers match the screen. Changing a prompt needs a key.
- **Live:** add your own OpenAI key in the Secrets panel (the key icon on the left) under the name `OPENAI_API_KEY` (MIT users: a Parley key under `PARLEY_API_KEY`). Your numbers will differ a little from the instructor's, because a model's output varies between runs.

Every step below says **what it does**, **what to expect**, and **why it is written this way**.
""")

md("""
## 0. Setup

**What it does.** Downloads the course files (the Larkspur data, `larkspur_api.py` and the recorded answers), reads your key from the Secrets panel if there is one, and loads the data.

**What to expect.** A line that says `Mode: LIVE` or `Mode: REPLAY`, then the size of the data.

**Why it is written this way.** Every model call in the course goes through one function, `api.ask()`, in `larkspur_api.py`. It sends the request, records tokens, cost and seconds, and reads or writes the replay file. If the course changed provider, only that file would change. The key is read from Colab's Secrets panel, so it never appears in a cell, a screenshot or the chat.
""")

code('''
# Course files: the Larkspur data and code (a zip), and the instructor's recorded answers (replay_s1.jsonl).
COURSE_URL = "https://raw.githubusercontent.com/umutcanay/larkspur-desk/main/"   # set once by the instructor

import os, json, zipfile, urllib.request
for name in ["larkspur_course.zip", "replay_s1.jsonl"]:
    if not os.path.exists(name):
        try:
            urllib.request.urlretrieve(COURSE_URL + name, name)
        except Exception as error:
            print(f"Could not download {name}: {error}")
if os.path.exists("larkspur_course.zip") and not os.path.exists("larkspur_api.py"):
    zipfile.ZipFile("larkspur_course.zip").extractall(".")
if os.path.exists("larkspur/orders.csv"):
    print("Course files: ready")
else:
    print("Course files: MISSING. Upload larkspur_course.zip and replay_s1.jsonl with the folder icon "
          "on the left, then run this cell again.")
''')

code('''
import pandas as pd
import larkspur_api as api

# The key is read from the Secrets panel; it is never typed into a cell.
# PARLEY_API_KEY = MIT's gateway; OPENAI_API_KEY = your own OpenAI key. No key: replay mode.
API_KEY, PROVIDER = None, "openai"
try:
    from google.colab import userdata
    for secret, provider in [("PARLEY_API_KEY", "parley"), ("OPENAI_API_KEY", "openai")]:
        try:
            API_KEY, PROVIDER = userdata.get(secret), provider
            break
        except Exception:
            pass
except Exception:
    pass

# Instructor's dry run: record=True writes every answer to replay_s1.jsonl.
# In class, if the API fails: run api.setup(mode="replay") and continue.
api.setup(api_key=API_KEY, provider=PROVIDER, replay_file="replay_s1.jsonl", record=False)

DATA = api.load_data("larkspur")
print(f"Larkspur data: {len(DATA.orders)} orders, {len(DATA.customers)} customers, "
      f"{len(DATA.products)} products, {len(DATA.messages_build)} build messages. "
      f"Today, for the desk, is {DATA.info['desk_date']}.")
''')

# =====================================================================================================
md("""
## Step 1 — Connect: one call, and its bill (5 min)

**What it does.** Shows the request that travels to OpenAI, sends it, and prints the answer, the tokens and the cost. Then sends the same question with three settings of *reasoning effort*.

**What to expect.** One sentence, for a small fraction of a US cent. More effort means more *reasoning tokens*: hidden working that you never see but that is billed as output.

**Why it is written this way.** A request has four parts: the model, the instructions (the system prompt), the input, and the settings. The response has the text and the *usage*: input tokens and output tokens. Providers price the two separately, per million tokens. The cost is part of the design from the first call.
""")

code('''
QUESTION = "In one sentence, thank a customer for ordering a kettle from an online home-goods store."

request = api.build_request(QUESTION)
api.show_json(request)        # everything that travels to OpenAI
''')

code('''
r = api.ask(QUESTION, label="1 connect")
u = r["usage"]
print(r["text"])
print()
print(f"Input tokens:  {u['input_tokens']}")
print(f"Output tokens: {u['output_tokens']}  (of which reasoning: {u['reasoning_tokens']})")
print(f"Cost: ${u['cost_usd']:.6f}    Seconds: {u['seconds']}")
print(f"The same call 1,000 times: ${1000 * u['cost_usd']:.2f}")
''')

code('''
rows = []
for effort in ["none", "low", "medium"]:
    r = api.ask(QUESTION, effort=effort, label="1 effort")
    u = r["usage"]
    rows.append({"reasoning effort": effort, "output tokens": u["output_tokens"],
                 "of which reasoning": u["reasoning_tokens"], "cost (USD)": round(u["cost_usd"], 6),
                 "seconds": u["seconds"], "answer": r["text"][:70]})
pd.DataFrame(rows)
''')

# =====================================================================================================
md("""
## Step 2 — Tokens and language (5 min)

**What it does.** Counts the input tokens of the same customer message in English, Spanish and Portuguese. Counting does not run the model.

**What to expect.** Three counts and their ratio to English. On many models Spanish and Portuguese need more tokens; in the 8 December dry run the three were almost equal (98, 99 and 95 tokens). Through MIT's Parley gateway the count is the gateway's estimate.

**Why it is written this way.** A token is a piece of a word, and the pieces were learned mostly from English text. So the language your customers write in changes the cost per message: a real budget line for a store in Uruguay.

💬 **Chat:** before running, predict which version costs the most tokens.
""")

code('''
rows = []
for language, text in DATA.same_message.items():
    rows.append({"language": language, "words": len(text.split()), "tokens": api.count_tokens(text)})
t = pd.DataFrame(rows)
english = t.loc[t["language"] == "en", "tokens"].iloc[0]
t["tokens per word"] = (t["tokens"] / t["words"]).round(2)
t["ratio to English"] = (t["tokens"] / english).round(2)
t["input cost of 1,000 such messages (USD)"] = (t["tokens"] * 1000 * api.PRICES[api.SMALL][0] / 1e6).round(4)
t
''')

# =====================================================================================================
md("""
## Step 3 — Triage with a fixed output format (12 min)

**What it does.** Defines a *JSON schema* with five fields, and asks the model to fill it in for each of the 20 build messages. Then compares every field with the answer key.

**What to expect.** Every answer fits the schema: no missing field, no invented intent. Most values are right; some are wrong. Look where the errors fall: the message with two problems and the advertising message are likely places.

**Why it is written this way.** People read sentences; a business process needs fields. With *structured output*, the answer always fits the schema, so it goes straight into a table. The format is guaranteed; the content is not, so we measure it against a key. This one call is the first part of the desk. In Session 3 it becomes the router.

| intent | when |
|---|---|
| `order_status` | asks where an order is, or when it will arrive |
| `late_delivery` | says that an order is later than promised |
| `damaged_on_arrival` | an item arrived broken, or did not work from the first use |
| `stopped_working` | an item worked at first, then failed or became unsafe |
| `return` | wants to send back or exchange an item that is not faulty |
| `cancel_or_change` | wants to cancel an order, or change it before delivery |
| `billing` | a problem with a charge or a refund |
| `product_question` | a question about a product |
| `other` | anything else: advertising, a press enquiry, thanks |
""")

code('''
INTENTS = ["order_status", "late_delivery", "damaged_on_arrival", "stopped_working", "return",
           "cancel_or_change", "billing", "product_question", "other"]

TRIAGE_SCHEMA = {
    "type": "object",
    "properties": {
        "intent":       {"type": "string", "enum": INTENTS},
        "urgency":      {"type": "integer", "enum": [1, 2, 3]},
        "order_number": {"type": ["string", "null"]},
        "language":     {"type": "string", "enum": ["en", "es", "pt", "other"]},
        "needs_person": {"type": "boolean"},
    },
    "required": ["intent", "urgency", "order_number", "language", "needs_person"],
    "additionalProperties": False,
}

TRIAGE_PROMPT = """You sort customer messages for Larkspur Home, an online store for home and kitchen goods in Uruguay.
Read the message and fill in every field, using these definitions.

intent: what the customer wants. Choose one:
- order_status: asks where an order is, or when it will arrive.
- late_delivery: says that an order is later than promised.
- damaged_on_arrival: an item arrived broken, or did not work from the first use.
- stopped_working: an item worked at first, then failed or became unsafe.
- return: wants to send back or exchange an item that is not faulty.
- cancel_or_change: wants to cancel an order, or change it before delivery.
- billing: a problem with a charge or a refund.
- product_question: a question about a product.
- other: anything else, such as advertising, a press enquiry or thanks.

urgency:
- 1: a question or a simple request; nothing has gone wrong.
- 2: something has gone wrong with an order, a delivery, an item or a payment.
- 3: must be handled today: a safety risk, a legal threat, a press enquiry, or a customer charged twice.

order_number: the first order number in the message (LK- and 5 digits), or null if there is none. Never invent one.
language: the language the customer wrote in: en, es, pt, or other.
needs_person: true only for a legal threat, a report of a safety risk (fire, smoke, sparks, electric shock
or injury), or a press enquiry. Otherwise false."""


def triage(message):
    """One call, one fixed-format answer: the five triage fields for one customer message."""
    r = api.ask(api.format_message(message), instructions=TRIAGE_PROMPT,
                schema=TRIAGE_SCHEMA, schema_name="triage", label="3 triage")
    return r["data"] or {"intent": None, "urgency": None, "order_number": None, "language": None, "needs_person": None}
''', desk=True)

code('''
example = DATA.messages_build[2]          # message B03
print(api.format_message(example))
print()
api.show_json(triage(example))
''')

md("""
💬 **Chat:** messages B07, B12 and B14 are printed below. Type the intent of each before the model does.
""")

code('''
for m in DATA.messages_build:
    if m["id"] in ("B07", "B12", "B14"):
        print(m["id"], "|", m["subject"], "|", m["body"].replace("\\n", " "), "\\n")
''')

code('''
results = api.run_parallel(triage, DATA.messages_build)     # 20 calls, at most 4 at a time

FIELDS = ["intent", "urgency", "order_number", "language", "needs_person"]
rows = []
for m, got in zip(DATA.messages_build, results):
    key = DATA.key[m["id"]]
    row = {"id": m["id"], "subject": m["subject"][:30]}
    for f in FIELDS:
        right = got[f] == key[f]
        row[f] = f"{got[f]} {'✓' if right else '✗'}"
        row[f + " right"] = right
    row["second problem"] = got["intent"] in key.get("intent_also", [])
    rows.append(row)
triage_table = pd.DataFrame(rows)
triage_table[["id", "subject"] + FIELDS]
''')

code('''
score = {f: int(triage_table[f + " right"].sum()) for f in FIELDS}
print("Right out of 20:", score)
print("Intents that named the second problem of a two-problem message:", int(triage_table["second problem"].sum()))
print()
print("Where the model and the key disagree:")
for m, got in zip(DATA.messages_build, results):
    key = DATA.key[m["id"]]
    wrong = {f: (got[f], key[f]) for f in FIELDS if got[f] != key[f]}
    if wrong:
        print(" ", m["id"], {f: f"model {a!r}, key {b!r}" for f, (a, b) in wrong.items()})
''')

# =====================================================================================================
md("""
## Step 4 — The first tool (10 min)

**What it does.** Describes one tool, `lookup_order`, to the model; asks a status question; prints the model's *tool call*; runs the function in our code; sends the result back; prints the reply.

**What to expect.** The model does not answer at first. It returns a tool call: only a name and arguments, written as text. Our code runs the function. Then the model writes a reply that uses the result.

**Why it is written this way.** The model cannot look anything up by itself. A tool call is a **request, not an action**: our code decides whether anything happens. Here our code returns an order only if the email address matches the customer on the order, so the privacy rule holds whatever the model writes. The "not found" message is the same in both cases, so it does not reveal that an order exists.
""")

code('''
def lookup_order(order_number, email):
    """Find one order. Our code returns it only if the email matches the customer on the order."""
    order = DATA.orders.get(order_number.strip().upper())
    owner = DATA.customers[order["customer_id"]] if order else None
    if order is None or owner["email"].lower() != email.strip().lower():
        return {"found": False, "message": f"No order {order_number} was found for {email}."}
    return {"found": True, "order_number": order["order_number"], "items": order["item_names"],
            "amount_uyu": order["amount_uyu"], "status": order["status"], "order_date": order["order_date"],
            "promised_date": order["promised_date"], "delivery_date": order["delivery_date"] or None,
            "note": order["note"] or None}


LOOKUP_ORDER_SPEC = {          # what the model is told about the tool
    "type": "function",
    "name": "lookup_order",
    "description": ("Look up one Larkspur order: its items, amount, status and dates. "
                    "Needs the order number and the email address of the customer who wrote."),
    "parameters": {
        "type": "object",
        "properties": {
            "order_number": {"type": "string",
                             "description": "The order number as the customer wrote it: LK- and 5 digits."},
            "email": {"type": "string", "description": "The email address in the From line of the message."},
        },
        "required": ["order_number", "email"],
        "additionalProperties": False,
    },
    "strict": True,
}

AGENT_PROMPT = """You are the customer-service assistant of Larkspur Home, an online store for home and kitchen goods
in Uruguay. Today is Tuesday 1 December 2026.

You can look up an order with the tool lookup_order. It needs the order number (LK- and 5 digits) and the
customer's email address, which is in the From line of the message.

Rules:
- Use only facts from the tool results. Never guess an order's status or dates.
- If the message has no order number, do not guess one: ask the customer for it.
- If the customer mentions several orders, look up each one.
- You cannot change orders or promise refunds. If the customer asks for more than information, say that a
  colleague will reply.
- Write a short, polite reply in the customer's language. Sign it "Larkspur Home customer service"."""
''', desk=True)

code('''
# Our code, with no model: the function itself
api.show_json(lookup_order("LK-30418", "laura.bennett@example.com"))
api.show_json(lookup_order("LK-30418", "someone.else@example.com"))
''')

md("""
💬 **Chat:** the next cell sends message B01 with the tool description. Will the model call the tool, or answer from memory?
""")

code('''
message = DATA.messages_build[0]          # message B01: a status question with one order number
print(api.format_message(message))
first = api.ask(api.format_message(message), instructions=AGENT_PROMPT, tools=[LOOKUP_ORDER_SPEC],
                label="4 first tool")
print()
print("Text written by the model:", repr(first["text"]))
print("What the model returned instead (the raw tool call):")
api.show_json([item for item in first["output"] if item["type"] == "function_call"])
''')

code('''
if not first["tool_calls"]:
    print("The model answered without calling the tool. Run the previous cell again, or read the answer above.")
else:
    call = first["tool_calls"][0]
    result = lookup_order(**call["arguments"])      # our code decides to run it, and runs it
    print("Our code ran lookup_order and got:")
    api.show_json(result)

    items = [{"role": "user", "content": api.format_message(message)}]
    items += first["output"]                        # the model's turn, including its tool call
    items.append({"type": "function_call_output", "call_id": call["call_id"],
                  "output": json.dumps(result, ensure_ascii=False)})
    second = api.ask(items, instructions=AGENT_PROMPT, tools=[LOOKUP_ORDER_SPEC], label="4 first tool")
    print()
    print("The reply:")
    print(second["text"])
''')

# =====================================================================================================
md("""
## Step 5 — The agent loop (15 min)

**What it does.** Puts Step 4 in a loop: call the model; if it asks for tools, run them and call again; stop when it answers without a tool call, or when the *step limit* is reached. Every step goes into a *step log*. Then runs three messages: one order (B01), no order number (B10), two orders (B11).

**What to expect.** 1, 0 and 2 tool calls. With no order number, the agent should ask the customer rather than guess.

**Why it is written this way.** An agent is a model, tools, a loop and a stopping rule; this cell is all of it, in about 40 lines. The model chooses the next step at run time: that is its strength and its risk. The step log (step, tool, arguments, result, tokens, cost, seconds) is the format every later session reads. A model call that asks for two tools at once puts its tokens and cost on the first of the two rows.
""")

code('''
TOOLS = {"lookup_order": lookup_order}      # the functions our code is willing to run
TOOL_SPECS = [LOOKUP_ORDER_SPEC]            # what the model is told about them


def short(result, width=70):
    text = json.dumps(result, ensure_ascii=False)
    return text if len(text) <= width else text[:width] + "..."


def run_agent(message, max_steps=6, label="5 agent"):
    """The agent loop on one message. Returns the reply and the step log."""
    items = [{"role": "user", "content": api.format_message(message)}]
    log = []
    for step in range(1, max_steps + 1):
        r = api.ask(items, instructions=AGENT_PROMPT, tools=TOOL_SPECS, label=label)
        items += r["output"]                         # keep everything the model returned
        u = r["usage"]
        bill = {"tokens": u["input_tokens"] + u["output_tokens"], "cost_usd": u["cost_usd"], "seconds": u["seconds"]}
        if not r["tool_calls"]:                      # no tool call: this is the answer
            log.append({"step": step, "tool": "(answer)", "arguments": "", "result": short(r["text"]), **bill})
            return r["text"], log
        for i, call in enumerate(r["tool_calls"]):
            function = TOOLS.get(call["name"])
            try:
                result = function(**call["arguments"]) if function else {"error": f"No tool named {call['name']}."}
            except Exception as error:               # a failing tool must not stop the desk
                result = {"error": str(error)}
            items.append({"type": "function_call_output", "call_id": call["call_id"],
                          "output": json.dumps(result, ensure_ascii=False)})
            log.append({"step": step, "tool": call["name"], "arguments": json.dumps(call["arguments"]),
                        "result": short(result),
                        **(bill if i == 0 else {"tokens": 0, "cost_usd": 0.0, "seconds": 0.0})})
    log.append({"step": max_steps, "tool": "(step limit)", "arguments": "", "result": "hand over to a person",
                "tokens": 0, "cost_usd": 0.0, "seconds": 0.0})
    return "Step limit reached: a person must take over this message.", log
''', desk=True)

code('''
runs = {}

def show_run(message_id):
    m = next(m for m in DATA.messages_build if m["id"] == message_id)
    print(api.format_message(m))
    reply, log = run_agent(m)
    runs[message_id] = (reply, log)
    print("\\nSTEP LOG")
    display(pd.DataFrame(log))
    print("REPLY\\n" + reply)

show_run("B01")      # one order
''')

md("""
💬 **Chat:** B10 has no order number. How many tool calls will the agent make?
""")

code('''
show_run("B10")      # no order number
''')

code('''
show_run("B11")      # two orders
''')

code('''
loop_summary = pd.DataFrame([{
    "message": mid,
    "tool calls": sum(1 for s in log if s["tool"] not in ("(answer)", "(step limit)")),
    "model calls": len({s["step"] for s in log}),
    "tokens": sum(s["tokens"] for s in log),
    "cost (USD)": round(sum(s["cost_usd"] for s in log), 6),
    "seconds": round(sum(s["seconds"] for s in log), 1),
} for mid, (reply, log) in runs.items()])
loop_summary
''')

# =====================================================================================================
md("""
## Step 6 — The bill (3 min)

**What it does.** Sums the cost log of this session by step.

**What to expect.** Under one US cent in total on the small model.

**Why it is written this way.** Cost is a property of the design. The same task costs more as an agent than as one call, because each step sends the whole conversation again. We measure it from the first day.

💬 **Chat:** if you ran live, post your session cost.
""")

code('''
api.cost_table()
''')

code('''
# The numbers for slide 33
calls = pd.DataFrame(api.COST_LOG)
triage_calls = calls[calls["label"] == "3 triage"].tail(20)
print("Triage on 20 build messages")
for f in FIELDS:
    print(f"  {f:13s} right: {score[f]} of 20")
print(f"  cost per message: ${triage_calls['cost_usd'].mean():.6f}   per 1,000 messages: ${1000 * triage_calls['cost_usd'].mean():.2f}")
print(f"  seconds per message: {triage_calls['seconds'].mean():.1f}")
print("Agent loop")
for _, row in loop_summary.iterrows():
    print(f"  {row['message']}: {row['tool calls']} tool calls, {row['model calls']} model calls, ${row['cost (USD)']:.6f}, {row['seconds']} s")
print(f"Session total: ${calls['cost_usd'].sum():.4f} in {len(calls)} calls")
''')

# =====================================================================================================
md("""
## What carries forward

`desk_s1.py` holds today's desk: `triage()` with its schema and prompt, `lookup_order()` with its description, `AGENT_PROMPT`, and `run_agent()` with the step log. Session 2's notebook starts by loading it, so a learner who missed today can still follow.

## Make it yours (optional)

Write a five-field schema for the messages in your own job, and test it on five messages you invent. Do not use real customer or company data. Changing the prompt needs your own key: in replay mode there is no recorded answer for a new prompt.
""")

code('''
MY_SCHEMA = {
    "type": "object",
    "properties": {
        "topic":        {"type": "string", "enum": ["question", "complaint", "request", "other"]},
        "urgency":      {"type": "integer", "enum": [1, 2, 3]},
        "reference":    {"type": ["string", "null"]},
        "language":     {"type": "string", "enum": ["en", "es", "pt", "other"]},
        "needs_person": {"type": "boolean"},
    },
    "required": ["topic", "urgency", "reference", "language", "needs_person"],
    "additionalProperties": False,
}
MY_PROMPT = "You sort incoming messages for my team. Fill in every field. (Write your definitions here.)"
MY_MESSAGES = [
    "Write an invented message here.",
]

if api.mode() == "live":
    for text in MY_MESSAGES:
        print(api.ask(text, instructions=MY_PROMPT, schema=MY_SCHEMA, schema_name="mine", label="mine")["data"])
else:
    print("Replay mode: add your own key to run your schema.")
''')

# =====================================================================================================
def to_ipynb(cells):
    nb_cells = []
    for kind, src, desk in cells:
        lines = src.split("\n")
        source = [l + "\n" for l in lines[:-1]] + [lines[-1]]
        cell = {"cell_type": kind, "metadata": {}, "source": source}
        if kind == "code":
            cell.update(execution_count=None, outputs=[])
            if desk:
                cell["metadata"]["tags"] = ["desk"]
        nb_cells.append(cell)
    return {"cells": nb_cells, "metadata": {
        "colab": {"provenance": [], "toc_visible": True},
        "kernelspec": {"display_name": "Python 3", "name": "python3"},
        "language_info": {"name": "python"}}, "nbformat": 4, "nbformat_minor": 0}

OUT.mkdir(parents=True, exist_ok=True)
(OUT / "S1_one_call_to_agent.ipynb").write_text(json.dumps(to_ipynb(cells), indent=1, ensure_ascii=False), encoding="utf-8")

desk_src = '''"""Larkspur support desk at the end of Session 1: triage(), lookup_order() and the agent loop run_agent().

Generated from S1_one_call_to_agent.ipynb (the cells tagged "desk"). Session 2 starts by importing this file.
"""
import json

import larkspur_api as api

DATA = api.load_data("larkspur")


'''
desk_src += "\n\n\n".join(src for kind, src, desk in cells if desk) + "\n"
(OUT / "desk_s1.py").write_text(desk_src, encoding="utf-8")
print("cells:", len(cells), "desk cells:", sum(1 for c in cells if c[2]))
