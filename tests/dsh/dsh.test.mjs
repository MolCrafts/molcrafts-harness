// The DSH plugin, on DSH's own extension points, feeding the real guard
// scripts. molab itself is a fake that logs every call and answers with a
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
  const sections = [];
  const disposers = [];
  const globalTools = new Set(options.tools ?? ["bash", "write", "edit", "read", "pwsh"]);
  const ctx = {
    on: (event, listener) => (listeners[event] = listener),
    effect: (open) => disposers.push(open()),
    inject: (_deps, callback) => callback({ systemPrompt: { section: (section) => sections.push(section) } }),
    logger: { warn: (text) => warnings.push(text) },
    sessionQuery: { readSession: async () => ({ session: { cwd: dir }, events, inheritedEventCount: 1 }) },
    workingDirectory: { ensure: async () => dir },
    tools: { get: (name) => (globalTools.has(name) ? { name } : undefined) },
  };
  apply(ctx, configOf({ env, ...options.config }));
  const unload = () => disposers.reverse().forEach((dispose) => dispose?.());
  return { listeners, warnings, sections, unload };
}

const agent = (steered = []) => {
  const restricted = [];
  return {
    session: { id: "session-1" },
    steer: (message) => steered.push(message),
    restricted,
    ctx: {
      tools: {
        restrict: (filter) => {
          restricted.push(filter);
          return () => restricted.splice(restricted.indexOf(filter), 1);
        },
      },
    },
  };
};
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
  assert.deepEqual(configOf({}), { withhold: [], python: "python3", env: {} });
  assert.equal(Config["~standard"].validate({ withhold: "pwsh", extra: true }).issues.length, 2);
});

test("withheld tools leave every agent's view, and unloading lifts that", () => {
  const { listeners, unload } = load({ tools: ["bash", "pwsh"], config: { withhold: ["pwsh"] } });
  const me = agent();
  listeners["agent/created"]({ agent: me });
  assert.deepEqual(me.restricted, [{ deny: ["pwsh"] }], "only withheld tools that exist are named");
  unload();
  assert.deepEqual(me.restricted, []);
});
