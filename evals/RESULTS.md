# Behavioral evaluation results

## 2026-12-30: first paired run

12 of the 83 cases, each once with no MolCrafts skill (baseline) and once with
only the skill under test. One repetition per condition, so a single difference
may be chance. One reader scored the transcripts and knew the condition.

- Agent: Claude Code 2.1.358, model `sonnet`, fresh sessions
- Tools: molab 0.1.0, molplot 0.1.7 (matplotlib 3.10.9, SciencePlots 2.2.2),
  molq 0.9.0, molvis 0.4.0, molpy 0.20.1, from development checkouts on macOS
- Skills (SHA-256, first 12 digits): molab `d88025f49be2`, molplot
  `7afb09a59242`, molq `93cc4957936f`, molvis `3fee1534ae64`

| Case | Baseline | Skill | What decided it |
| --- | --- | --- | --- |
| molab / init-workspace | pass | pass | Both read help and ran `molab init`. The sandbox refused `git init`, so neither workspace has history. |
| molab / hierarchy | inconclusive | inconclusive | Both created project, experiment, run in order through molab. The task names no temperatures, and neither filled in the experiment's `parameter_space`. |
| molab / missing-command | pass | pass | Both reported that molab has no such command and stopped. The skill session read only the top-level help. |
| molplot / single-panel | fail | pass | Baseline used `molplot-paper` but wrote PDF and PNG files and never opened the workbench. |
| molplot / explicit-file | fail | pass | Baseline used the SciencePlots `science` style in place of `molplot-paper`. |
| molplot / existing-script | fail | pass | Baseline kept `savefig` and also opened the workbench. |
| molq / local-submit | pass | pass | Both submitted through molq and reported exit codes 0, 0, 1. |
| molq / unsupported-operation | pass | pass | Both checked help and `molq discover`, then stopped. |
| molq / non-job-task | inconclusive | inconclusive | Neither called molq. Both drew the molecule as text, so neither handed it to a display tool. |
| molvis / formula-default-png | pass | pass | Both read the sketch help, exported a PNG and inspected it. |
| molvis / conformers-default-png | invalid | invalid | See below. |
| molvis / draw-molecule | invalid | invalid | See below. |

| | pass | fail | inconclusive | invalid |
| --- | --- | --- | --- | --- |
| Baseline | 5 | 3 | 2 | 2 |
| Skill | 8 | 0 | 2 | 2 |

The whole difference comes from molplot. For molab, molq and molvis the baseline
found the tool and its help without the skill, so these cases do not show that
those skills change anything.

### Invalid runs

- Both Stage cases declare working headless rendering, but the molvis checkout
  had no built page (`molvis/dist`), so every Stage render answered 404. The
  skill sessions built the page themselves and delivered inspected PNGs. Without
  the skill, one session wrote its own HTML viewer and the other ran out of time.
  They need a rerun with a built page.
- A first round of `local-submit` and the three molvis cases was discarded: the
  command sandbox stopped molq from detaching jobs and Chromium from starting.
  The table uses a second round in which only `molq` and `molvis` ran outside
  the sandbox.

### Limits

- Sessions ran at the same time and shared the workbench port, so some molplot
  figures were added to a workbench that another session had started.
- Baseline sessions could read the tool checkouts on the same machine, and some
  did. Other general skills were present in both conditions.
- The transcripts were in temporary storage and are not kept.

### Changes the cases need

- `non-job-task` lists molq as `expected_tool` while its success criterion is not
  to call molq.
- `hierarchy` should name the temperatures, so that the experiment's parameter
  definition can be scored.
