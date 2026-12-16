"""Run the registered Codex commands with a PATH-only molab."""

import json
import subprocess

import test_hooks


class CodexTests(test_hooks.HookEnvironment):
    def test_only_stops_reach_molab(self):
        hooks = json.loads((test_hooks.ROOT / "hooks/codex.json").read_text())["hooks"]
        self.assertEqual(set(hooks), {"Stop", "SubagentStop"})
        for name, groups in hooks.items():
            self.assertEqual(len(groups), 1)
            self.assertEqual(len(groups[0]["hooks"]), 1)
            event = json.loads((test_hooks.ROOT / "tests/data/codex.json").read_text())
            event["hook_event_name"] = name
            if name == "SubagentStop":
                event["agent_transcript_path"] = "/tmp/child.jsonl"
            command = groups[0]["hooks"][0]["command"]
            done = subprocess.run(
                ["sh", "-c", command], input=json.dumps(event), text=True,
                capture_output=True, env={**self.with_molab, "PLUGIN_ROOT": str(test_hooks.ROOT)},
            )
            self.assertEqual(done.returncode, 0, done.stderr)
            self.assertEqual(json.loads(done.stdout)["decision"], "block")
            self.assertEqual(json.loads(self.seen.read_text()), {"args": ["check", "hook"], "event": event})
