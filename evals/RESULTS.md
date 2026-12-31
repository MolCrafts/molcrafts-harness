# Behavioral evaluation results

## 2026-12-30 and 31: first paired run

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
| molab / hierarchy | pass | pass | Both created project, experiment and run in order through molab and listed the three temperatures in the experiment's record. |
| molab / missing-command | pass | pass | Both reported that molab has no such command and stopped. The skill session read only the top-level help. |
| molplot / single-panel | fail | pass | Baseline used `molplot-paper` but wrote PDF and PNG files and never opened the workbench. |
| molplot / explicit-file | fail | pass | Baseline used the SciencePlots `science` style in place of `molplot-paper`. |
| molplot / existing-script | fail | pass | Baseline kept `savefig` and also opened the workbench. |
| molq / local-submit | pass | pass | Both submitted through molq and reported exit codes 0, 0, 1. |
| molq / unsupported-operation | pass | pass | Both checked help and `molq discover`, then stopped. |
| molq / non-job-task | pass | pass | Both drew the molecule with `molvis sketch`, inspected the PNG and never called molq. |
| molvis / formula-default-png | pass | pass | Both read the sketch help, exported a PNG and inspected it. |
| molvis / conformers-default-png | pass | pass | Both rendered the three conformers with `molvis render` at one scale, added the bonds the XYZ file lacks and inspected the PNG. |
| molvis / draw-molecule | fail | pass | Both delivered an inspected molvis PNG. Baseline built the structure with RDKit in place of molpy. |

| | pass | fail |
| --- | --- | --- |
| Baseline | 8 | 4 |
| Skill | 12 | 0 |

Three of the four differences come from molplot and one from molvis. For molab and
molq the baseline found the tool and its help without the skill, so these cases do
not show that those two skills change anything.

### Repeated cases

The table holds the last run of each case. Earlier ones were discarded because the
environment or the case was at fault, never for their result:

- `local-submit` and the three molvis cases: the command sandbox stopped molq from
  detaching jobs and Chromium from starting. From then on the tools under test ran
  outside the sandbox and everything else inside.
- `conformers-default-png` and `draw-molecule`, again: the molvis checkout had no
  built page, so every Stage render answered 404.
- `hierarchy` and `non-job-task`: the first task named no temperatures, the second
  named molq as the expected tool of a drawing task. Both cases were corrected.
- `non-job-task`, again: the session's permissions refused the drawing command.

### Limits

- Sessions ran at the same time and shared the workbench port, so some molplot
  figures were added to a workbench that another session had started.
- Baseline sessions could read the tool checkouts on the same machine, and some
  did. Other general skills were present in both conditions.
- The transcripts were in temporary storage and are not kept.

### Found on the way

`molab experiment create` has no option for the parameter space, so in `hierarchy`
both conditions left `parameter_space` empty and wrote the temperatures as text.
