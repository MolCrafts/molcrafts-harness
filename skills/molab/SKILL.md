---
name: molab
description: Use molab to create and operate a research workspace, the workflow that runs in it, and the knowledge written beside it. Applies to organizing and recording research, not to drawing molecules or owning a scheduler.
---

# molab

Use the installed `molab` command for the research record. Do not build that
record as hand-written directories, JSON, or frontmatter. Read `molab --help`
and the subcommand's help before an unfamiliar call.

## Workspace

Workspace, then Project, then Experiment, then Run. Start at the root
`AGENTS.md` and `index.md`. Each level's `index.md` frontmatter is its record,
and its subdirectories are its children (`molab workspace ls .`); go down them.
molab writes the frontmatter; edit only the body. Register a compute
destination in molq first, then name it from molab.

`molab init` adopts an existing directory and never rewrites or upgrades its
meta or index. Tidy strays by hand into `scratch/`.

An experiment is the parameter definition; a run is one execution of it. Quick
tests go in `scratch/`. A long job or anything you will cite becomes a run;
record a finished one with `molab runs adopt`. Before you finish, run `molab
check tree` and fix what you added.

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
link a molab run, asset or execution. Point at PDFs; do not copy them. Read
and write through `molab knowledge`.

Leave molecule display to molvis and the job queue to molq.
