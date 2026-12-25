# MolCrafts Harness

[![CI](https://img.shields.io/github/actions/workflow/status/MolCrafts/molcrafts-harness/test.yml?label=CI)](https://github.com/MolCrafts/molcrafts-harness/actions/workflows/test.yml)
[![License](https://img.shields.io/badge/license-BSD--3--Clause-blue)](LICENSE)

MolCrafts Harness is a collection of Agent Skills for coding agents that work
with the MolCrafts tools, together with a guard for
[molab](https://github.com/MolCrafts/molab) workspaces and a set of behavioral
evaluation cases. There is one skill each for molab, molq, MolVis and MolPlot.
A skill is a short Markdown file, `SKILL.md`; the guard is one stop hook that
hands the stopping session to `molab check hook` (directly in Claude Code,
through a Python script in Codex, through a JavaScript plugin in DeepSeek
Harness). The repository is used as a skill source for Vercel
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
agents wrote molab workspaces by hand, so at each stop molab checks what the
session wrote and sends the agent back to repair it.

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
acts only where the `molab` command is on `PATH`; install molab as a uv tool so
the hook never runs a development checkout.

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
  - `molplot`: data plots with the MolPlot preset, shown live in the MolPlot
    panel or workbench; no image file unless a format is named
  - Limits checked on every skill: at most 300 words and 50 lines, with a
    name that matches its directory
- molab guard
  - One hook, at stop (Codex also at subagent stop): the host's own record of
    the session goes to `molab check hook` (Claude Code's transcript, Codex's
    rollout, DSH's session events)
  - molab checks the files the session wrote and the files a shell command
    changed in the workspaces it used or named; concurrent changes there can
    count as the session's
  - A violation blocks the stop with repair instructions for the agent, again
    on every retry until it is fixed; a clean check is silent; an unreadable
    record exits nonzero without blocking
  - The guard holds no rule; `molab check tree` reviews a whole workspace
  - DSH plugin options: `withhold`, `python`, `env`
  - `hooks/codex_trust.py`: lists and trusts the guard hooks of Codex
- Evaluation
  - Cases: 21 for molab, 16 for molq, 21 for MolVis, 23 for MolPlot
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
- [`hooks/molab_guard.py`](hooks/molab_guard.py): how Codex and DSH stops
  reach molab
- [Issue tracker](https://github.com/MolCrafts/molcrafts-harness/issues)

## Directory organization

- [`skills`](skills): One directory per tool, each with its `SKILL.md`
- [`evals`](evals): One directory per tool, with `cases.json` and the
  evaluation procedure
- [`hooks`](hooks): The hook definitions for Claude Code and Codex, the molab
  guard that Codex and DSH call at stop, and the Codex trust script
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
pull requests against the `dev` branch and must pass the checks of
`.github/ci.toml`. Install the hooks, which run them, once per clone:

```sh
uv tool install "molcrafts-ci @ git+https://github.com/MolCrafts/molcrafts-ci@v1"
uvx pre-commit install
```

`molci check` runs every check, `molci check dsh` one of them.

## License

MolCrafts Harness is distributed under the [BSD 3-Clause License](LICENSE).
