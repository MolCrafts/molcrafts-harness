---
name: harness-test
description: Writes or changes the harness collection-quality checks and runs them with unittest. Use when changing tests/skill-quality/ or checking a change to skills/ or evals/.
---

# harness-test

The only automated tests are collection-quality checks in
`tests/skill-quality/test_collection.py`; they check the skill collection,
not agent performance. AGENTS.md `## Testing` owns what they cover and
`## Build and gates` owns the command.

## Steps

1. **Read the existing checks.** `test_collection.py` holds one
   `unittest.TestCase` covering product skills under `skills/*/SKILL.md`
   and their `evals/<tool>/cases.json`.
2. **Add a check only for a stated property.** Encode a property AGENTS.md
   `## Testing` or `## Design preferences` states; use the standard
   library only and keep the `ROOT` path resolution relative to the file.
3. **Keep tests agent-independent.** Never launch an agent or invoke a
   MolCrafts tool from a test (AGENTS.md `## Testing`).
4. **Run the suite.**

   ```bash
   python3 -m unittest discover -s tests/skill-quality -v
   ```

5. **Prove a new check bites.** Break the property in a temporary copy or
   scratch edit, confirm the check fails, then restore the file.

## Done when

- `python3 -m unittest discover -s tests/skill-quality -v` reports OK.
- Each new check was seen failing on a deliberately broken input.
- No test launches an agent or calls a tool.
