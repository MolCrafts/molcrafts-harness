// The DSH plugin, on DSH's own extension points, starting the real
// command. molab itself is a fake that logs every call and answers with a
// chosen verdict.
//
//   node --test tests/dsh

import assert from "node:assert/strict";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeEach, test } from "node:test";
import { Config, apply } from "../../dsh/index.js";

let dir;
let verdict;
let log;
let env;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "molcrafts-harness-dsh-"));
  verdict = join(dir, "verdict.json");
  log = join(dir, "molab.log");
  writeFileSync(verdict, JSON.stringify({ allowed: true }));
  mkdirSync(join(dir, "bin"));
  const fake = join(dir, "bin", "molab");
  writeFileSync(
    fake,
    `#!/usr/bin/env python3\nimport json, sys\nopen(${JSON.stringify(log)}, "a").write(json.dumps([sys.argv[1:], json.load(sys.stdin)]) + "\\n")\nprint(open(${JSON.stringify(verdict)}).read())\n`,
  );
  chmodSync(fake, 0o755);
  env = { PATH: `${join(dir, "bin")}:${process.env.PATH}`, XDG_CACHE_HOME: join(dir, "cache") };
});

function configOf(input) {
  const result = Config["~standard"].validate(input);
  assert.equal(result.issues, undefined, JSON.stringify(result.issues));
  return result.value;
}

/** A DSH context with just what the plugin uses; returns what the plugin registered. */
function load(options = {}) {
  const listeners = {};
  const warnings = [];
  const ctx = {
    on: (event, listener) => (listeners[event] = listener),
    logger: { warn: (text) => warnings.push(text) },
    sessionQuery: { readSession: async () => ({ session: { cwd: dir }, events, inheritedEventCount: 1 }) },
    workingDirectory: { ensure: async () => dir },
  };
  apply(ctx, configOf({ env, ...options.config }));
  return { listeners, warnings };
}

const agent = (steered = []) => ({
  session: { id: "session-1" },
  steer: (message) => steered.push(message),
});
const calls = () => (existsSync(log) ? readFileSync(log, "utf8").trim().split("\n").map((line) => JSON.parse(line)) : []);
const events = JSON.parse(readFileSync(new URL("../data/dsh.json", import.meta.url), "utf8"));

test("only stop forwards own events and repeated blocks steer again", async () => {
  const { listeners, warnings } = load();
  const messages = [];
  const me = agent(messages);
  assert.equal(listeners["tools/pre-execute"], undefined);
  writeFileSync(verdict, JSON.stringify({ decision: "block", reason: "Fix the file" }));
  const stop = () => listeners["agent/turn-stopping"]({ agent: me });
  await stop();
  await stop();
  writeFileSync(verdict, "");
  await stop();
  assert.deepEqual(warnings, []);
  assert.equal(calls().length, 3);
  for (const [args, event] of calls()) {
    assert.deepEqual(args, ["check", "hook"]);
    assert.deepEqual(event.dsh_events, events.slice(1));
    assert.equal(event.hook_event_name, "Stop");
  }
  assert.deepEqual(messages.map(m => m.content[0].text), ["Fix the file", "Fix the file"]);
});

test("config validates options", () => {
  assert.deepEqual(configOf({}), { env: {} });
  assert.equal(Config["~standard"].validate({ env: "PATH", extra: true }).issues.length, 2);
});

test("without molab the stop passes without a warning", async () => {
  const { listeners, warnings } = load({ config: { env: { PATH: join(dir, "empty") } } });
  const messages = [];
  await listeners["agent/turn-stopping"]({ agent: agent(messages) });
  assert.deepEqual([warnings, messages], [[], []]);
});

test("a molab that fails is reported and does not block", async () => {
  const { listeners, warnings } = load();
  writeFileSync(join(dir, "bin", "molab"), "#!/bin/sh\necho broken >&2\nexit 1\n");
  const messages = [];
  await listeners["agent/turn-stopping"]({ agent: agent(messages) });
  assert.match(warnings[0], /exited 1: broken/);
  assert.deepEqual(messages, []);
});
