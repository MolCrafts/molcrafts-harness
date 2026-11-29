---
name: harness-verify
description: Runs the harness collection checks and skill-discovery inspection before a push or pull request and fixes any failure. Use when a change to skills/, evals/ or tests/ is ready to commit or push.
---

# harness-verify

There is no build and no CI, so the local gates in AGENTS.md
`## Build and gates` are the only check. AGENTS.md `## Testing` owns what
the collection checks enforce.

## Steps

1. **Run the collection checks.**

   ```bash
   python3 -m unittest discover -s tests/skill-quality -v
   ```

2. **Inspect skill discovery.** Run
   `npx skills add /path/to/molcrafts-harness --list` with this checkout's
   path and confirm each `skills/<tool>/` skill is listed under its name.
   The `harness-*` skills from `.agents/skills/` are listed too; they are
   for developing this repository, not product skills to install.
3. **Fix failures at the source.** Shorten an over-long skill, repair a
   `cases.json` field or align a `name` with its directory; never loosen a
   check or delete a case only to get green.
4. **Check the diff for forbidden content.** No absolute path to this
   checkout, no fabricated results, and nothing under `runs/` committed
   (AGENTS.md `## Testing`).
5. **Rerun step 1 after any fix.**

## Done when

- The unittest run reports OK.
- Discovery lists every product skill in `skills/`.
- No check was weakened and no evaluation evidence was invented.
