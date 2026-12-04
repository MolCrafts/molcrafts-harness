# MolCrafts Harness contract

Keep this repository to standard Agent Skills, evaluation, and the hooks named
below. Harness never proxies tools. Tools own syntax, schemas, and domain
facts. Keep one short skill per tool; use Vercel skills or the Claude Code
plugin for distribution. No custom installer, registry, version resolver, RAG,
MCP gateway, or agent runtime without a concrete evaluation failure
demonstrating the need.

Hooks are the one exception, and they were added after such a failure. Agents
wrote a molab workspace by hand: files beside experiment records, hand-made
records, finished jobs never recorded. Claude Code passes its event directly to
`molab check hook`. Molab checks a proposed write, audits a shell command's
output and checks the session's files at stop. Codex and DSH use
`hooks/molab_guard.py` to translate their events, forward commands and edits
to molab and check the session snapshot at stop. Workspace rules belong to molab.

Skills name the MolCrafts tool that owns a job and ask the agent to do that
job with that tool. Reading, searching, editing, git, interpreters, package
managers, and tests stay available. Do not add an allowlist, a `policy.toml`,
or a guard that refuses imports and commands outside MolCrafts. A missing
MolCrafts API is reported; the rest of the session continues with the tools
that can finish it.

Every behavior rule should map to an evaluation case. Evaluate decisions and
observable evidence, not exact command strings. Preserve explicit user choices.
Skills reach every agent through Vercel skills. Claude Code and Codex register
their respective hooks (`hooks/hooks.json`, `hooks/codex.json`); DeepSeek
Harness calls it from the DSH plugin in `dsh/`, which follows DSH's plugin
conventions (`tools/pre-execute`, `agent/turn-stopping`, a Standard Schema
`Config`, locale and icon) and only translates DSH tool calls into the same
events. Keep agent-specific code to that translation.

Run `python3 -m unittest discover -s tests/skill-quality -v`,
`python3 -m unittest discover -s tests/hooks -v` and `node --test tests/dsh/*.test.mjs`
after changes.
