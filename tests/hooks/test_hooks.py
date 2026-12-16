"""The hooks hold nothing: every event is handed to `molab check hook`.

What molab answers is tested in molab (`tests/test_services/test_agent_hook.py`,
and `tests/test_cli/test_harness_contract.py`, which runs these commands).
"""

import json
import os
from pathlib import Path
import stat
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]
HOOKS = json.loads((ROOT / "hooks" / "hooks.json").read_text())["hooks"]
EVENT = json.loads((ROOT / "tests/data/claude.json").read_text())


def commands():
    return [hook["command"] for groups in HOOKS.values() for group in groups for hook in group["hooks"]]


class HookEnvironment(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.dir = Path(directory.name)
        self.seen = self.dir / "seen.json"
        fake = self.dir / "bin" / "molab"
        fake.parent.mkdir()
        fake.write_text(
            f"#!{sys.executable}\nimport json, sys\n"
            f"json.dump({{'args': sys.argv[1:], 'event': json.load(sys.stdin)}}, open({str(self.seen)!r}, 'w'))\n"
            "print(json.dumps({'decision': 'block', 'reason': 'from molab'}))\n")
        fake.chmod(fake.stat().st_mode | stat.S_IXUSR)
        self.with_molab = {**os.environ, "PATH": f"{fake.parent}{os.pathsep}/usr/bin{os.pathsep}/bin"}
        self.without = {**os.environ, "PATH": "/usr/bin:/bin"}

    def run_command(self, command, env):
        return subprocess.run(["sh", "-c", command], input=json.dumps(EVENT), capture_output=True, text=True, env=env)


class HookTests(HookEnvironment):
    def test_only_one_stop_command_is_registered(self):
        self.assertEqual(set(HOOKS), {"Stop"})
        self.assertEqual(len(commands()), 1)
        self.assertIn("molab check hook", commands()[0])

    def test_the_event_reaches_molab_unchanged_and_its_answer_comes_back(self):
        done = self.run_command(commands()[0], self.with_molab)
        self.assertEqual(done.returncode, 0)
        self.assertEqual(json.loads(done.stdout), {"decision": "block", "reason": "from molab"})
        self.assertEqual(json.loads(self.seen.read_text()), {"args": ["check", "hook"], "event": EVENT})

    def test_without_molab_the_hook_says_nothing(self):
        done = self.run_command(commands()[0], self.without)
        self.assertEqual((done.returncode, done.stdout), (0, ""))


if __name__ == "__main__":
    unittest.main()
