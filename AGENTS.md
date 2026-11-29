# AGENTS.md — molcrafts-harness

The single instruction file for every coding agent in this repository (Claude
Code reads it natively; Codex and others read it by name). The repository
carries no `.claude/` tree: stable decisions live here, and step-by-step
procedures live as standard Agent Skills in `.agents/skills/`.

## What this is

MolCrafts Harness is standard Agent Skills plus behavioral evaluation for
MolCrafts tools, one short skill per tool. **molq** helps agents find the job
tool and avoid reimplementing scheduler workflows; **molvis** helps agents
show a molecule in the live viewer through its own CLI; **molab** helps
agents keep a workspace, a workflow and knowledge through its own CLI.

| Path | What |
|---|---|
| `skills/<tool>/SKILL.md` | one standard Agent Skill per tool (`molq`, `molvis`, `molab`), latest only |
| `evals/<tool>/cases.json` | 10 to 20 behavioral cases per tool |
| `evals/<tool>/README.md` | paired baseline/skill run protocol, evidence scoring, rule coverage table |
| `tests/skill-quality/` | collection-quality checks (`unittest`) |

Distribution is through Vercel [skills](https://github.com/vercel-labs/skills)
(`npx skills add <checkout> --skill <tool>`); there is no installer here.

## Design preferences

- **Standard Agent Skills and evaluation only.** Keep this repository to
  those two things.
- **Harness never executes or proxies tools.** Agents call MolCrafts tools
  directly. Tools own syntax, schemas and domain facts; tool help and
  documentation own operational facts.
- **One short skill per tool.** A skill holds short decision guidance: it
  states the frame, the installed help owns the verbs. A new tool gets one
  skill and one `evals/` directory of the same shape.
- **Vercel skills for distribution.** No custom distribution mechanism.
- **No infrastructure without an evaluation failure.** No custom installer,
  registry, version resolver, adapter, RAG, MCP gateway or agent runtime
  without a concrete evaluation failure demonstrating the need.
- **Every behavior rule maps to an evaluation case.** Each
  `evals/<tool>/README.md` keeps a rule-to-case coverage table.
- **Evaluate decisions and observable evidence, not exact command strings.**
  An exact command string is never the sole criterion.
- **Preserve explicit user choices.**

## Testing

`tests/skill-quality/test_collection.py` checks collection quality, not agent
performance: every `skills/*/SKILL.md` has frontmatter whose `name` matches
its directory and a non-empty `description`, a body of at most 300 words and
at most 50 lines, and no absolute path to the checkout's parent; every skill
has exactly one `evals/<tool>/cases.json` with 10 to 20 cases, unique `id`s
and tasks, non-empty `task`/`environment` and list fields, `available_skills`
drawn from existing skills, and no success criterion that is also a
forbidden shortcut.

Behavioral evaluation is manual and agent-independent: the repository never
launches an agent or invokes a tool. Paired runs follow
`evals/<tool>/README.md`; evidence goes under a local `runs/<run-id>/`
(gitignored). Do not claim fixture checks establish live HPC support or a
live viewer, and do not commit fabricated results.

## Build and gates

There is no build and no CI configuration. Run the collection checks after
every change:

```bash
python3 -m unittest discover -s tests/skill-quality -v
npx skills add /path/to/molcrafts-harness --list   # inspect skill discovery without installing
```

## Documentation

`README.md` documents install and evaluation; each `evals/<tool>/README.md`
documents its run protocol and rule coverage. No further documentation rules.

## Workflow

No project-specific git or release workflow is stated in the repository.
