# Larkspur support desk · course files

Four Colab notebooks build one customer-service desk for Larkspur Home, a fictional online store for home and kitchen goods in Uruguay. All data is invented and generated with a fixed seed.

| File | What it is |
|---|---|
| `S1_one_call_to_agent.ipynb` | Session 1 notebook: one call, triage with a fixed format, the first tool, the agent loop |
| `larkspur_course.zip` | What the notebooks download: `larkspur/` (the data), `larkspur_api.py` (every model call, the cost log, replay mode), `desk_s1.py` (the desk at the end of Session 1) |
| `replay_s1.jsonl` | Added after the instructor's dry run: recorded answers, so learners can run every cell with no key |
| `source/make_larkspur.py` | Generates `larkspur/` from a fixed seed. Session 2 adds the 40 test and 20 unseen messages here |
| `source/make_notebook_s1.py` | Builds the notebook and `desk_s1.py` from the same cells, so they cannot drift apart |
| `source/fake_openai.py`, `source/run_notebook.py` | Offline test: run the notebook against a stand-in API, record, then replay with no network. The stand-in is not a model; never publish its answers as a replay file |

## Publishing

1. Push this folder to a public repository (for example `larkspur-desk`).
2. In the notebook's first code cell, set `COURSE_URL` to `https://raw.githubusercontent.com/umutcanay/larkspur-desk/main/`.
3. Dry run in Colab with `record=True` (second code cell), download `replay_s1.jsonl`, commit it, set `record=False` again.
4. Learner link: `https://colab.research.google.com/github/umutcanay/larkspur-desk/blob/main/S1_one_call_to_agent.ipynb`

## Models and prices

`gpt-6-luna` for every agent ($0.10 / $0.50 per million input / output tokens); `gpt-6.2-sol` for the Session 4 judge and one comparison ($2 / $10). OpenAI list prices, checked 7 December 2026. Pin these IDs; if the provider changes them, rerun the dry run before trusting old numbers.
