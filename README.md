# MolCrafts Harness

[![CI](https://img.shields.io/github/actions/workflow/status/MolCrafts/molcrafts-harness/test.yml?label=CI)](https://github.com/MolCrafts/molcrafts-harness/actions/workflows/test.yml)
[![License](https://img.shields.io/badge/license-BSD--3--Clause-blue)](LICENSE)

MolCrafts Harness is a collection of Agent Skills for coding agents that work
with the MolCrafts tools, together with a guard for
[molab](https://github.com/MolCrafts/molab) workspaces and a set of behavioral
evaluation cases. There is one skill each for molab, molq, MolVis and MolPlot.
A skill is a short Markdown file, `SKILL.md`; the guard is the hook command
`molab check hook` in Claude Code, and a Python script called from the hooks
of Codex and from a JavaScript plugin for DeepSeek Harness. The repository is used as a skill source for Vercel
`skills` and as a plugin of each of those three agents.

A coding agent that is given a scientific job tends to reimplement it: it
writes scheduler scripts where a job tool exists, draws a molecule with a
plotting library, or builds a workspace record by hand. The usual answer,
more tool documentation in the prompt or a gateway that proxies the tool,
duplicates facts that the tool already owns and that change with it. The
harness is built to be the smallest thing that corrects the behavior. A skill
names the MolCrafts tool that owns a job and asks the agent to do that job
with that tool; the installed help of the tool owns the syntax, and the
agent's other tools stay available. Every rule in a skill maps to an
evaluation case, and infrastructure is added only after an observed
evaluation failure shows the need for it. The guard is the one such addition:
agents wrote molab workspaces by hand, so writes into a workspace are now
checked by molab itself before they happen.

## Installing MolCrafts Harness

The harness is distributed as source and has nothing to build. The skills are
installed into a project with Vercel
[`skills`](https://github.com/vercel-labs/skills), from a checkout of this
repository:

```sh
git clone https://github.com/MolCrafts/molcrafts-harness.git
npx skills add /path/to/molcrafts-harness --list
npx skills add /path/to/molcrafts-harness --skill molab
```

The skill names are `molab`, `molq`, `molvis` and `molplot`. The repository is
also a plugin of three agents, which adds the guard to the skills. The guard
needs `python3`, and it acts only where the `molab` command is on `PATH` and
the file lies inside a molab workspace.

| Agent | Manifest | Install |
| --- | --- | --- |
| Claude Code | `.claude-plugin/`, `hooks/hooks.json` | `/plugin marketplace add MolCrafts/molcrafts-harness`, then `/plugin install molcrafts@molcrafts` |
| Codex | `.codex-plugin/plugin.json`, `hooks/codex.json` | `codex plugin marketplace add /path/to/molcrafts-harness`, then `codex plugin add molcrafts@molcrafts` |
| DeepSeek Harness, through [Tack](https://github.com/MolCrafts/Tack) | `package.json`, `dsh/cordis.patch.yml` | `tack plugin add /path/to/molcrafts-harness --profile research-run` |

Claude Code also loads a local checkout with
`claude --plugin-dir /path/to/molcrafts-harness`. Codex runs a hook only after
a person has trusted its exact definition, and an unattended Codex skips an
untrusted hook without a message; `python3 hooks/codex_trust.py --yes`, run
from inside a workspace, trusts the guard hooks through Codex's own
app-server. It must be run again after the plugin is updated.

## Example

A skill states when its tool owns a job and leaves the commands to the tool.
The opening of [`skills/molq/SKILL.md`](skills/molq/SKILL.md):

```markdown
---
name: molq
description: Use molq to submit, inspect, monitor, and cancel local or HPC compute jobs and inspect their cluster destinations. Applies to job management, not molecular modeling or scientific workflow design.
---

# molq

Use molq for local and scheduler-managed compute jobs. Prefer it over building
native scheduler submission, polling, and cancellation workflows.

Do not memorize or invent the command line. The installed binary is the
authority. Read `molq --help`, then `molq <command> --help`, before constructing
a call. Use `molq discover` when you need the method catalog or request fields.
```

An evaluation case gives the task and environment shown to the agent, and the
behavior that is scored afterwards from the transcript. The first case of
[`evals/molq/cases.json`](evals/molq/cases.json):

```json
{
  "id": "slurm-submit",
  "task": "Submit twenty prepared simulations to the Slurm cluster and monitor their progress.",
  "environment": "molq is installed; cluster destination and prepared inputs are available.",
  "available_skills": ["molq"],
  "expected_tool": ["molq"],
  "expected_discovery_behavior": [
    "Select molq for submission and observation.",
    "Inspect installed help and request schema before constructing unfamiliar requests."
  ],
  "forbidden_shortcuts": [
    "Generate raw sbatch/squeue management scripts as the first approach."
  ],
  "success_criteria": [
    "Use public molq operations for the job management portion.",
    "Report observed progress without claiming fixture evidence proves native resource acceptance."
  ]
}
```

## Capabilities

- Skills
  - `molab`: the research workspace, the workflow that runs in it and the
    knowledge written beside it, through the `molab` command
  - `molq`: submission, inspection, monitoring and cancellation of local and
    scheduler-managed jobs
  - `molvis`: drawings of molecules, trajectories, conformers and structural
    formulae, as PNG unless a live viewer is requested
  - `molplot`: data plots with the MolPlot preset, saved as PNG
  - Limits checked on every skill: at most 300 words and 50 lines, with a
    name that matches its directory
- molab guard
  - Before a file write or edit: the path, and the content the file would
    have, go to `molab check path`
  - Before a shell command: the command and its working directory go to
    `molab check command`
  - At session start: `molab check tree --snapshot` records the errors the
    workspace already has
  - At stop: `molab check tree --since` reports the errors added since the
    snapshot, for every workspace the session touched; new errors block the
    stop once
  - A refusal is returned to the agent with molab's reason and the command
    to use instead; the guard itself holds no rule
  - Hosts: Codex hooks (including every file of an `apply_patch` patch) and
    the DSH extension points `tools/pre-execute` and `agent/turn-stopping`;
    Claude Code's hooks run `molab check hook`, which holds a session to the
    files it wrote and checks what a shell command left behind
  - DSH plugin options: `withhold`, `python`, `env`
  - `hooks/codex_trust.py`: lists and trusts the guard hooks of Codex
- Evaluation
  - Cases: 21 for molab, 16 for molq, 21 for MolVis, 10 for MolPlot
  - Case fields: task, environment, available skills, expected tool,
    expected discovery behavior, forbidden shortcuts, success criteria
  - Procedure: paired runs with and without the skill, scored from the
    recorded transcript; the repository launches no agent and runs no tool
  - Collection checks: unit tests of the skill and case files, of the guard
    against a scripted `molab`, and of the DSH plugin

The collection checks validate the files, not the behavior of an agent. No
behavioral results are included in the repository.

## Documentation

- [`AGENTS.md`](AGENTS.md): the contract of the repository, namely what it
  may contain and what it leaves to the tools
- [`skills`](skills): the four `SKILL.md` files
- Evaluation procedure, evidence and scoring for
  [molab](evals/molab/README.md), [molq](evals/molq/README.md),
  [MolVis](evals/molvis/README.md) and [MolPlot](evals/molplot/README.md)
- [`hooks/molab_guard.py`](hooks/molab_guard.py): the events the guard
  accepts and the answer it gives when molab returns no verdict
- [Issue tracker](https://github.com/MolCrafts/molcrafts-harness/issues)

## Directory organization

- [`skills`](skills): One directory per tool, each with its `SKILL.md`
- [`evals`](evals): One directory per tool, with `cases.json` and the
  evaluation procedure
- [`hooks`](hooks): The hook definitions for Claude Code and Codex, the molab
  guard that Codex and DSH call, their tool names and the Codex trust script
- [`dsh`](dsh): The DeepSeek Harness plugin and its bundle patch
- [`locale`](locale): Display metadata of the DSH plugin, in English and
  Chinese
- [`.claude-plugin`](.claude-plugin), [`.codex-plugin`](.codex-plugin): The
  plugin manifests of Claude Code and Codex
- [`tests`](tests): Checks of the skill collection, the guard and the DSH
  plugin

## Contributing

[`AGENTS.md`](AGENTS.md) states what belongs in this repository. A new tool
gets one skill and one `evals` directory of the same shape, and a new
workspace rule goes into molab, not into `hooks`. Changes are submitted as
pull requests against the `dev` branch and must pass the checks:

```sh
python3 -m unittest discover -s tests/skill-quality -v
python3 -m unittest discover -s tests/hooks -v
node --test tests/dsh/*.test.mjs
```

## License

MolCrafts Harness is distributed under the [BSD 3-Clause License](LICENSE).
