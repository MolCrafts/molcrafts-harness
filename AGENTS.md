# MolCrafts Harness contract

Keep this repository to standard Agent Skills, evaluation, and the hooks named
below. Harness never proxies tools. Tools own syntax, schemas, and domain
facts. Keep one short skill per tool; use Vercel skills or the Claude Code
plugin for distribution. No custom installer, registry, version resolver, RAG,
MCP gateway, or agent runtime without a concrete evaluation failure
demonstrating the need.

Every host forwards only the stop to `molab check hook` on PATH. Molab reads
the session record and blocks each stop with repair instructions for the
agent while its files violate workspace rules. Keep rules and transcript
readers in molab. Host adapters only translate the stop and its answer.

Skills name the MolCrafts tool that owns a job and ask the agent to do that
job with that tool. Reading, searching, editing, git, interpreters, package
managers, and tests stay available. Do not add an allowlist, a `policy.toml`,
or a guard that refuses imports and commands outside MolCrafts. A missing
MolCrafts API is reported; the rest of the session continues with the tools
that can finish it.

Every behavior rule should map to an evaluation case. Evaluate decisions and
observable evidence, not exact command strings. Preserve explicit user choices.
Skills reach every agent through Vercel skills. Claude Code and Codex register
hooks in `hooks/hooks.json` and `hooks/codex.json`. The DeepSeek Harness plugin
in `dsh/` follows DSH conventions (`agent/turn-stopping`, Standard Schema
`Config`, locale and icon).

Run `python3 -m unittest discover -s tests/skill-quality -v`,
`python3 -m unittest discover -s tests/hooks -v` and `node --test tests/dsh/*.test.mjs`
after changes.
