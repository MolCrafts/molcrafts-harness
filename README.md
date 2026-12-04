# MolCrafts Harness

Agent Skills + behavioral evaluation. One short skill per tool. **molq** helps
agents find the job tool and avoid reimplementing scheduler workflows.
**molvis** helps agents show a molecule in the live viewer through that
tool's own CLI, and avoid a second viewer or an MCP session. **molab** helps
agents keep a workspace, a workflow, and knowledge through that tool's own
CLI. **molplot** is a Python library rather than a CLI: it helps agents
write every matplotlib figure with `import molplot as mpl` (the matplotlib
API with scienceplots journal style and column-width sizing), and hand it
to the user in the `molplot serve` workbench. The skill states the frame;
the installed help owns the verbs.

Harness does not proxy MolCrafts tools. Agents call them directly.
Tool help, schemas, and documentation own operational facts. Skills contain
short decision guidance, with one standard `SKILL.md` per tool and only latest.
There is no installer, registry, runtime, gateway, or version resolver here.
The one addition is a set of Claude Code hooks for molab workspaces (below).

## Install

From the project where you want to use the skill, point Vercel
[skills](https://github.com/vercel-labs/skills) at this checkout:

```sh
npx skills add /path/to/molcrafts-harness --skill molq
npx skills add /path/to/molcrafts-harness --skill molvis
npx skills add /path/to/molcrafts-harness --skill molab
npx skills add /path/to/molcrafts-harness --skill molplot
```

Choose supported agents interactively, or use its documented `--agent` option.

To inspect discovery without installing:

```sh
npx skills add /path/to/molcrafts-harness --list
```

### Claude Code plugin

The repository is also a Claude Code plugin with the same skills plus
hooks for molab workspaces. Inside Claude Code:

```text
/plugin marketplace add MolCrafts/molcrafts-harness
/plugin install molcrafts@molcrafts
```

For a local checkout, start `claude --plugin-dir /path/to/molcrafts-harness`.

Each hook in `hooks/hooks.json` is one command, `molab check hook`: the
agent's event goes to molab on stdin and what molab prints is the hook's
answer. The repository holds no rule, no table of tools and no state for it.

- **Before Write / Edit / Bash:** a change molab refuses is denied, with
  molab's reason and the command to use instead.
- **After Bash:** what the command left illegal in a workspace comes back to
  the agent at once.
- **On Stop:** the stop is blocked while a file this session wrote is illegal,
  at every stop, until the agent has fixed it. Files the session did not write
  are never part of the answer; `molab validate` reports the workspace.

Without `molab` on `PATH` the hooks say nothing and everything is allowed. Other agents get the
same rules from the workspace's `AGENTS.md`, which molab writes.

### Project goals

A Molab Project has its own `AGENTS.md` and a linked Markdown Goal. Open it
from the project directory. Codex can use it with native `/goal`, and other
agents can read it with a regular prompt. The Goal lists the outcome,
acceptance criteria, verification and constraints. Keep artifacts in `work/`
and link to evidence in the Goal. The client manages pause, resume and budget.
The project files work with ordinary file tools even when Molab is unavailable.
[Codex Goals guide](https://developers.openai.com/cookbook/examples/codex/using_goals_in_codex)

## Evaluate

`evals/molq/cases.json`, `evals/molvis/cases.json`, `evals/molab/cases.json`,
and `evals/molplot/cases.json`
each contain between 10 and 23 tasks with environment conditions, available skills, expected
tool/discovery behavior, forbidden shortcuts, and success criteria. The
matching `evals/<tool>/README.md` describes paired baseline/skill runs and
evidence scoring. Evaluation is manual and agent-independent; this repository
does not launch an agent or invoke the tools. Record transcripts from the
agent you already use.

```sh
python3 -m unittest discover -s tests/skill-quality -v
python3 -m unittest discover -s tests/hooks -v
```

These checks validate collection quality, not agent performance. Behavioral
improvement requires actual paired runs. Do not claim fixture checks establish
live HPC support or a live viewer. Add infrastructure only after observed
evaluation failures justify it. A new tool gets one skill and one `evals/`
directory of the same shape. It does not get a gateway, registry, or runtime
in this repository.
