---
name: molab
description: Use molab to create and operate a research workspace, the workflow that runs in it, and the knowledge written beside it. Applies to organizing and recording research, not to drawing molecules or owning a scheduler.
---

# molab

Use `molab` for research records. Check subcommand help before unfamiliar calls.

## Workspace

Follow Workspace → Project → Experiment → Run. Read `AGENTS.md` and `index.md`
at each level. List children with `molab workspace ls .`. Edit only the body.
Molab owns frontmatter. Register destinations in molq first.

`molab init` adopts a directory without upgrading its records. `scratch/` holds
tests whose output nothing uses, also through sbatch. A job whose output a later
step or a document uses is a run from submission. Run it through molab or open a
live run with `molab.track()`, and adopt a finished outside job with `molab runs
adopt`. molab's UI and Tack Research see only runs and documents. An experiment
defines parameters. If the stop check blocks completion, repair the files it
names and try again.

## Recording

Inside a run, use `from molab import print` for its stdout. Record training
data with `ctx.metrics` (`scalar`, `histogram`, `text`, `json`, `image`) and
key files with `ctx.register`. A plain script calls `molab.track()`;
outside molab it writes a directory for `molab runs adopt --from`.

## Workflow

A workflow is a graph. A task runs once and returns a value. An actor yields a
stream. Independent tasks run together. Compile the graph, then execute it.

## Knowledge

Knowledge is markdown under `knowledges/`; the path is the identity. `class:` is
one of Note, Goal, Literature, Report, Finding, Plan, Observation, Hypothesis,
Decision, Roadmap, Milestone, Todo, Manuscript. Only Report and Finding must
link a molab run, asset or execution. Import PDFs with `molab knowledge import literature`. Read
and write through `molab knowledge`.

Leave molecule display to molvis and the job queue to molq.

## Project Goal

Follow the project's `AGENTS.md` to its Goal. Edit the body, keep artifacts
in `work/`, verify each criterion and record evidence and remaining work.
