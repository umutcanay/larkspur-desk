# Larkspur support desk · course files

Four Colab notebooks build one customer-service desk for Larkspur Home, a fictional online store for home and kitchen goods in Uruguay. All data is invented and generated with a fixed seed.

| File | What it is |
|---|---|
| `S1_one_call_to_agent.ipynb` | Session 1 notebook: one call, triage with a fixed format, the first tool, the agent loop |
| `runs/S2_dry_run_2026-12-10.ipynb`, `runs/S3_dry_run_2026-12-12.ipynb`, `runs/S4_dry_run_2026-12-15.ipynb` | The instructor's dry runs, to read, not to run. Session 4's copy lost the outputs from Step 6 on in the browser; `runs/S4_results_2026-12-15.json` holds every number |
| `S2_one_agent.ipynb` | Session 2 notebook: 40 harder test messages, order numbers fixed in code, policy search (keywords against embeddings), one agent with six tools and rules in code, the agent against one well-prepared call, and the same desk on Qwen3 8B |
| `S3_team_of_agents.ipynb` | Session 3 notebook: Session 2's three fixes, a case file, a router, two specialists and a reviewer with a stopping rule; one call, the single agent and the team on the 40 test messages, each difference with a bootstrap range, tokens per message and the share of the context window; the same three designs on Qwen3 8B, and a stronger reviewer for Qwen's drafts |
| `S4_complete_system.ipynb` | Session 4 notebook: a bigger Larkspur (3,000 products, about 1.2 million tokens of product sheets, 6,000 orders), a search index, 140 new test messages with product checks, prompts in two versions measured on 40 development and 140 test messages, the three designs with ranges, repeated runs (pass^3), a student router trained on the teacher's labels with a cascade and Qwen3 8B as a third router, the approval gate and a system card |
| `larkspur_course.zip` | What the notebooks download: `larkspur/` (the data), `larkspur_api.py` (every model call, the cost log, replay mode and `use_recording()`, the Chat Completions adapter for non-OpenAI models, embeddings), `desk_s1.py` … `desk_s4.py` (the desk at the end of each session); since Session 4 also `larkspur4/` (the bigger data) |
| `replay_s1.jsonl`, `replay_s2.jsonl`, `replay_s3.jsonl`, `replay_s4.jsonl.gz` | Added after the instructor's dry runs: recorded answers, so learners can run every cell with no key. Session 4's is gzipped and stores no request bodies |
| `product_vectors_s4.npy` | Session 4's search index: one embedding per product (3,000 × 1,536, float16), built in the dry run |
| `source/make_larkspur.py` | Generates `larkspur/` from a fixed seed: 120 orders, 80 customers, 60 products, the policy, 20 build, 40 test and 20 unseen messages with their answer key, and 20 policy questions |
| `source/make_larkspur4.py` | `python make_larkspur4.py larkspur larkspur4`: grows `larkspur/` into `larkspur4/` (seed 20261214) without changing anything of Sessions 1 to 3: 3,000 products with full sheets, 2,495 customers, 6,000 orders, 120 new test messages with product keys, and a pool of 1,500 unlabelled messages for the student |
| `source/make_notebook_s1.py` … `source/make_notebook_s4.py` | Build each notebook and its `desk_sN.py` from the same cells, so they cannot drift apart. `make_notebook_s3.py` and `make_notebook_s4.py` with `--dry-run` also write the instructor's recording copy |
| `source/make_deck_s1.js` … `source/make_deck_s4.js` | Build the slides. The Session 2 to 4 decks read `results_sN.json` (saved by the notebook's last cells) to fill the results slides; ranges are native error bars |
| `source/fake_openai.py`, `source/run_notebook.py` | Offline test: run a notebook against a stand-in API (Responses, Chat Completions, embeddings), record, then replay with no network. The stand-in is not a model; never publish its answers as a replay file |

## Publishing

1. Push this folder to a public repository (for example `larkspur-desk`).
2. In each notebook's first code cell, `COURSE_URL` is `https://raw.githubusercontent.com/<account>/larkspur-desk/main/`.
3. Dry run in Colab with `record=True` (second code cell), download `replay_sN.jsonl` (Session 2: also `results_s2.json`), commit the replay file, set `record=False` again.
4. Learner links: `https://colab.research.google.com/github/<account>/larkspur-desk/blob/main/S1_one_call_to_agent.ipynb`, `.../S2_one_agent.ipynb`, `.../S3_team_of_agents.ipynb` and `.../S4_complete_system.ipynb`

## Models and prices

`gpt-6-luna` for every agent ($0.10 / $0.50 per million input / output tokens); `gpt-6.2-sol` is priced in `larkspur_api.py` for your own comparisons ($2 / $10); the notebooks do not use it. OpenAI list prices, checked 7 December 2026. Sessions 2 to 4 also use `text-embedding-3-small` for search ($0.02 per million tokens), and, in Step 7 of Sessions 2 and 3 and Step 6 of Session 4, `qwen3:8b` (Alibaba's Qwen3 8B, open weights, Apache 2.0) running on the instructor's laptop with Ollama, thinking off, context window set to 32,768 tokens. Learners get Qwen's answers from the recording. To run it yourself: install Ollama, `ollama pull qwen3:8b`, set the context length to 32k, then run the notebook locally (not in Colab), with your API key in an environment variable. Pin these IDs; if the provider changes them, rerun the dry run before trusting old numbers.
