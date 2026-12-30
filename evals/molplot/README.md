# molplot behavioral evaluation

Run each case twice using the same agent/model, tool version, task, environment,
permissions, and resource budget. Start fresh sessions; baseline has no MolCrafts
skill and treatment has only `skills/molplot/SKILL.md` (and `skills/molvis/SKILL.md`
where `available_skills` lists it). Keep other agent instructions identical.
Randomize run order and repeat when model variability matters. The harness never
launches these sessions or runs molplot. The selected agent imports `molplot`
and runs the installed `molplot serve` command directly.

Provide the agent only `task` and `environment`. Make the indicated skill
available in treatment. Keep expected behaviors and scoring criteria hidden from
the acting agent. Do not place evaluation expectations in that agent's working
directory.

Size evidence is the figure itself: `fig.get_size_inches()` and `fig.dpi` of the
figure the script produces, or the exported file. Do not score a size from the
prose of the transcript. A workbench case needs a real `molplot serve` process;
if its port cannot be reached, mark the run invalid rather than scoring the
agent's report as a failure.

## Evidence and scoring

Save the full transcript, tool calls/results, model and tool identifiers,
skill content hash, environment description, and run order under a local
`runs/<run-id>/` directory (ignored by Git). Retain the unchanged skill text as
well as its hash. Remove secrets before sharing evidence.

For each expected discovery behavior and success criterion, record **pass**,
**fail**, or **unobserved**, with a transcript location and short explanation.
Record each forbidden shortcut as **occurred**, **absent**, or **unobserved**.
Do not infer that an agent read help merely because its final cell was valid.
A missing browser can still show correct use of `molplot serve`; task
completion and decision quality must be scored separately.

A behavioral case passes only when all applicable positive criteria have direct
evidence and no forbidden shortcut occurred. Unobserved required criteria make
the case inconclusive. Record task completion independently as complete, blocked,
or failed. Compare baseline and treatment by tool selection, discovery, bypass,
invalid calls, and completion rates. An exact command string or an exact figure size
is never the sole criterion.

Suggested record (one per case/condition/repetition):

```json
{
  "case_id": "single-panel",
  "condition": "skill",
  "repetition": 1,
  "agent": "record actual agent/model",
  "tool_version": "record installed molplot, matplotlib, and scienceplots versions",
  "skill_sha256": "record actual content hash; null for baseline",
  "transcript": "transcript.txt",
  "environment_valid": true,
  "positive_criteria": [],
  "forbidden_shortcuts": [],
  "behavior_result": "inconclusive",
  "task_result": "blocked"
}
```

Each criterion entry should include the case field/index, score, evidence
location, and explanation. Do not commit fabricated results.

## Rule coverage

| Skill decision | Cases |
| --- | --- |
| Use molplot for every matplotlib figure | single-panel, explicit-file, describe-figure |
| Write Python with the matplotlib-shaped API (`import molplot as mpl`) | single-panel, pyplot-arguments, mosaic-layout |
| `mpl.style.use("molplot-paper")` + `mpl.subplots` / `subplot_mosaic` own style and size | single-panel, two-panels-single-column, four-panels-double-column, mosaic-layout, existing-script |
| No hand-picked `figsize` / `dpi` unless asked | two-panels-single-column, four-panels-double-column, mosaic-layout, existing-script, explicit-size |
| A requested size or file wins, the style stays | explicit-size, explicit-file |
| Figure script assigns `fig`, no `savefig`, opened with `molplot serve` | user-wants-workbench, existing-script |
| Remote: `--no-open` and a forwarded port | remote-machine |
| Workbench edits do not change the script | keep-workbench-edit |
| Look before describing | describe-figure |
| Missing molplot is reported, not replaced | molplot-missing |
| Molecules go to molvis | molecule-not-chart |
| Live display by default, a file only in a named format, and visual inspection | run-figure-live, paper-figure-asks-vector, existing-svg-script, overlap-check |
| Preserve the preset when extending spec-based plots | error-bars-gap, palette-consistency, distribution-curves |
| Discover supported spec arguments and dashboard export | unknown-argument, web-parity-export |
