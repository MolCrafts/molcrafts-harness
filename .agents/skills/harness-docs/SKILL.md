---
name: harness-docs
description: Updates the harness README.md and per-tool evals READMEs to match a change in skills or evaluation. Use when a tool skill, an eval case or the install or evaluation procedure changes.
---

# harness-docs

`README.md` documents install and evaluation, and each
`evals/<tool>/README.md` documents its run protocol and rule coverage.
AGENTS.md `## Documentation` owns this; there are no further rules.

## Steps

1. **Update README.md for install or evaluation changes.** Keep the
   `npx skills add ... --skill <tool>` lines, the list of `cases.json`
   files and the unittest command in sync with `skills/` and `evals/`.
2. **Update the coverage table for rule changes.** When a sentence in
   `skills/<tool>/SKILL.md` changes, update the `## Rule coverage` table
   in `evals/<tool>/README.md` so every behavior rule maps to case ids
   (AGENTS.md `## Design preferences`).
3. **Check case ids exist.** Every id in a coverage table must appear in
   the same tool's `evals/<tool>/cases.json`.
4. **Make no behavioral claims without runs.** Do not state improvements or
   results that paired runs have not produced (AGENTS.md `## Testing`).
5. **Run the checks.** `python3 -m unittest discover -s tests/skill-quality -v`.

## Done when

- README.md install lines and case file list match `skills/` and `evals/`.
- Each coverage table names only existing case ids and covers every rule.
- The unittest run reports OK.
