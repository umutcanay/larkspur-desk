"""Run a notebook's code cells in order, in a plain Python process, the way Colab would.

usage: python run_notebook.py NOTEBOOK WORKDIR MODE   (MODE: record = live against the fake API and record;
                                                        replay = no key, answers from the replay file;
                                                        openai = live on the fake OpenAI, the second model from the file;
                                                        missing = record only what the replay file lacks)
Prints each cell's output under a marker, so two runs can be compared line by line.
"""
import ast, builtins, contextlib, io, json, os, re, sys, traceback
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

nb_path, workdir, mode = sys.argv[1], sys.argv[2], sys.argv[3]
nb = json.load(open(nb_path, encoding="utf-8"))
os.chdir(workdir)
sys.path.insert(0, workdir)

import requests
import fake_openai
state = fake_openai.install(requests, fail_first=2 if mode == "record" else 0)
if mode == "replay":
    def no_network(*a, **k):
        raise AssertionError("replay mode must not call the network")
    requests.post = no_network

def display(x):
    print(x.to_string() if hasattr(x, "to_string") else x)
builtins.display = display

ns = {"__name__": "__main__"}
for i, cell in enumerate(nb["cells"]):
    if cell["cell_type"] != "code":
        continue
    src = "".join(cell["source"])
    setup = r'api\.setup\(api_key=API_KEY, provider=PROVIDER, replay_file="(replay_s\d\.jsonl)", record=False(, keys=\{"local": LOCAL\})?(, slim=True)?\)'
    keys = 'keys={"local": "ollama"}'
    if mode == "record":       # the instructor's dry run on Parley, with an Ollama key
        src = re.sub(setup, r'api.setup(api_key="sk-test", provider="parley", replay_file="\1", record=True, ' + keys + r'\3)', src)
    if mode == "missing":      # the instructor adds only what the recording lacks
        src = re.sub(setup, r'api.setup(api_key="sk-test", provider="parley", replay_file="\1", record="missing", ' + keys + r'\3)', src)
    if mode == "openai":       # a learner with an OpenAI key and no Ollama key: the second model from the recording
        src = re.sub(setup, r'api.setup(api_key="sk-test", provider="openai", replay_file="\1", record=False\3)', src)
    tree = ast.parse(src)
    last = tree.body.pop() if tree.body and isinstance(tree.body[-1], ast.Expr) else None
    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            exec(compile(tree, f"cell{i}", "exec"), ns)
            if last is not None:
                val = eval(compile(ast.Expression(last.value), f"cell{i}", "eval"), ns)
                if val is not None:
                    display(val)
    except Exception:
        print(buf.getvalue())
        print(f"=== CELL {i} FAILED ===")
        traceback.print_exc()
        sys.exit(1)
    print(f"=== cell {i} ===")
    print(buf.getvalue().rstrip())
if os.environ.get("DUMP_EXPR"):              # for the instructor's tools: save one value from the run as JSON
    json.dump(eval(os.environ["DUMP_EXPR"], ns), open(os.environ["DUMP_FILE"], "w"), ensure_ascii=False, indent=1)
print("=== ALL CELLS RAN === network calls:", state["calls"] if mode != "replay" else 0, state["by_host"] if mode != "replay" else "")
