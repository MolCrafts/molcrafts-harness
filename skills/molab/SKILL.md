---
name: molab
description: Use molab to create and operate a research workspace, the workflow that runs in it, and the knowledge written beside it. Applies to organizing and recording research, not to drawing molecules or owning a scheduler.
---

# molab

When installed, use `molab` for managed research records. Read its help
before unfamiliar calls. Keep managed frontmatter intact.

## Workspace

Workspace, then Project, then Experiment, then Run. Start at the root
`AGENTS.md` and `index.md`. Follow each record's `index:` to its children.
Register compute destinations in molq first.

`molab init` adopts an existing directory and rewrites a wrong meta or index.
Tidy strays by hand into `scratch/`.

An experiment defines parameters. A run is one execution. Use `scratch/` for
quick experiment tests and `molab runs adopt` for finished jobs. When molab
is available, run `molab validate` before finishing and fix errors you added.

## Project Goal

From a Project, follow its `AGENTS.md` to the Markdown Goal. Use its outcome,
acceptance criteria, checks and constraints as the native goal or ordinary task.
Edit the Goal body and use `work/` for artifacts. Verify each criterion before completion.
Record evidence and remaining work when blocked, paused or out of budget.

## Recording

Inside a run, use `from molab import print` for its stdout. Record training
data with `ctx.metrics` (`scalar`, `histogram`, `text`, `json`, `image`) and
key files with `ctx.emit_artifact`. A plain script calls `molab.track()`;
outside molab it writes a directory for `molab runs adopt --from`.

## Workflow

A workflow is a graph. A task runs once and returns a value. An actor yields a
stream. Independent tasks run together. Compile the graph, then execute it.
Scheduler submission stays with molq.

## Knowledge

Knowledge is markdown under `knowledges/`; the path is the identity. The class
is YAML frontmatter: Note, Literature, Report, Finding, Plan, Observation.
Report, Finding, Plan, and Observation cite a source. Import papers with `molab knowledge import literature`.

Leave molecule display to molvis and the job queue to molq.
