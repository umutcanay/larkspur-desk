# Larkspur support desk · course files

Four Colab notebooks build one customer-service desk for Larkspur Home, a fictional online store for home and kitchen goods in Uruguay. All data is invented and generated with a fixed seed.

| File | What it is |
|---|---|
| `S1_one_call_to_agent.ipynb` | Session 1 notebook: one call, triage with a fixed format, the first tool, the agent loop |
| `runs/S2_dry_run_2026-12-10.ipynb` | The instructor's Session 2 dry run with every output, to read, not to run |
| `S2_one_agent.ipynb` | Session 2 notebook: 40 harder test messages, order numbers fixed in code, policy search (keywords against embeddings), one agent with six tools and rules in code, the agent against one well-prepared call, and the same desk on Llama 4 Maverick |
| `larkspur_course.zip` | What the notebooks download: `larkspur/` (the data), `larkspur_api.py` (every model call, the cost log, replay mode, the Chat Completions adapter for non-OpenAI models, embeddings), `desk_s1.py` and `desk_s2.py` (the desk at the end of each session) |
| `replay_s1.jsonl`, `replay_s2.jsonl` | Added after the instructor's dry runs: recorded answers, so learners can run every cell with no key |
| `source/make_larkspur.py` | Generates `larkspur/` from a fixed seed: 120 orders, 80 customers, 60 products, the policy, 20 build, 40 test and 20 unseen messages with their answer key, and 20 policy questions |
| `source/make_notebook_s1.py`, `source/make_notebook_s2.py` | Build each notebook and its `desk_sN.py` from the same cells, so they cannot drift apart |
| `source/make_deck_s1.js`, `source/make_deck_s2.js` | Build the slides. The Session 2 deck reads `results_s2.json` (saved by the notebook's last cells) to fill the results slides |
| `source/fake_openai.py`, `source/run_notebook.py` | Offline test: run a notebook against a stand-in API (Responses, Chat Completions, embeddings), record, then replay with no network. The stand-in is not a model; never publish its answers as a replay file |

## Publishing

1. Push this folder to a public repository (for example `larkspur-desk`).
2. In each notebook's first code cell, `COURSE_URL` is `https://raw.githubusercontent.com/<account>/larkspur-desk/main/`.
3. Dry run in Colab with `record=True` (second code cell), download `replay_sN.jsonl` (Session 2: also `results_s2.json`), commit the replay file, set `record=False` again.
4. Learner links: `https://colab.research.google.com/github/<account>/larkspur-desk/blob/main/S1_one_call_to_agent.ipynb` and `.../S2_one_agent.ipynb`

## Models and prices

`gpt-6-luna` for every agent ($0.10 / $0.50 per million input / output tokens); `gpt-6.2-sol` for the Session 4 judge and one comparison ($2 / $10). OpenAI list prices, checked 7 December 2026. Session 2 also uses `text-embedding-3-small` for search ($0.02 per million tokens), and, in Step 7, `qwen3:8b` (Alibaba's Qwen3 8B, open weights, Apache 2.0) running on the instructor's laptop with Ollama, thinking off, context window set to 32,768 tokens. Learners get Qwen's answers from the recording. To run it yourself: install Ollama, `ollama pull qwen3:8b`, set the context length to 32k, then run the notebook locally (not in Colab), with your API key in an environment variable. Pin these IDs; if the provider changes them, rerun the dry run before trusting old numbers.
