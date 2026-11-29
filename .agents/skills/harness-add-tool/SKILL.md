---
name: harness-add-tool
description: Adds a new MolCrafts tool to the harness as one product skill plus one evals directory of the same shape as the existing tools. Use when a new tool needs a skill under skills/ and behavioral cases under evals/.
---

# harness-add-tool

A new tool gets exactly one skill and one `evals/` directory shaped like
`molq`, `molvis` and `molab`, and nothing else. AGENTS.md
`## Design preferences` owns the shape and `## Testing` owns the checks.

## Steps

1. **Write `skills/<tool>/SKILL.md`.** Frontmatter `name: <tool>` (equal to
   the directory) and a non-empty `description`; keep the file within 50
   lines and 300 words with short decision guidance, leaving verbs to the
   tool's installed help, as `skills/molq/SKILL.md` does.
2. **Write `evals/<tool>/cases.json`.** Include 10 to 20 cases with unique
   `id` and `task`, non-empty `task` and `environment`, and non-empty lists
   `available_skills`, `expected_tool`, `expected_discovery_behavior`,
   `forbidden_shortcuts`, `success_criteria`; no criterion may also be a
   forbidden shortcut. Judge decisions and evidence, never an exact
   command string alone.
3. **Write `evals/<tool>/README.md`.** Copy the structure of
   `evals/molq/README.md`: paired baseline/skill protocol, evidence and
   scoring, and a rule-to-case coverage table for every rule in the skill.
4. **Update README.md.** Add the tool's one-line summary, its
   `npx skills add ... --skill <tool>` line and its `cases.json` file.
5. **Add no infrastructure.** No installer, registry, adapter, MCP gateway
   or runtime without an evaluation failure (AGENTS.md
   `## Design preferences`).
6. **Run the checks.** `python3 -m unittest discover -s tests/skill-quality -v`.

## Done when

- `skills/<tool>/` and `evals/<tool>/` exist with the shape above.
- Every skill rule maps to at least one case in the coverage table.
- The unittest run reports OK and README.md lists the new tool.
