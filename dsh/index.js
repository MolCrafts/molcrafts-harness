import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const name = "molcrafts-harness";
export const inject = ["tools", "workingDirectory", "sessionQuery"];

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const HOOKS = join(ROOT, "hooks");
const guard = join(HOOKS, "molab_guard.py");
const GUARD_TIMEOUT_MS = 120_000;

const CONFIG_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    withhold: {
      type: "array",
      items: { type: "string" },
      default: [],
      description: "Optional tool names removed from every agent. Empty by default: other tools stay available.",
    },
    python: { type: "string", default: "python3", description: "Interpreter for the guard scripts." },
    env: { type: "object", additionalProperties: { type: "string" }, default: {}, description: "Extra variables for the guard processes." },
  },
};

function validateConfig(input) {
  const issues = [];
  const issue = (key, message) => issues.push({ message: `${key}: ${message}`, path: [key] });
  if (input != null && (typeof input !== "object" || Array.isArray(input))) return { issues: [{ message: "config must be an object" }] };
  const value = { ...(input ?? {}) };
  for (const key of Object.keys(value)) if (!(key in CONFIG_JSON_SCHEMA.properties)) issue(key, "unknown option");
  const { withhold = [], python = "python3", env = {} } = value;
  if (!Array.isArray(withhold) || withhold.some((item) => typeof item !== "string")) issue("withhold", "must be a list of tool names");
  if (typeof python !== "string" || python === "") issue("python", "must be a command");
  if (typeof env !== "object" || env === null || Object.values(env).some((item) => typeof item !== "string")) issue("env", "must map names to strings");
  if (issues.length > 0) return { issues };
  return { value: { withhold, python, env } };
}

export const Config = {
  "~standard": {
    version: 1,
    vendor: "molcrafts-harness",
    validate: validateConfig,
    jsonSchema: { input: () => CONFIG_JSON_SCHEMA, output: () => CONFIG_JSON_SCHEMA },
  },
};

// ── guard processes ─────────────────────────────────────────────────────────

function runGuard(event, { python, env, cwd, signal }) {
  return new Promise((done, fail) => {
    const child = spawn(python, [guard, "stop"], {
      cwd,
      env: { ...process.env, ...env },
      stdio: ["pipe", "pipe", "pipe"],
      signal,
      timeout: GUARD_TIMEOUT_MS,
    });
    let out = "";
    let err = "";
    child.stdout.on("data", (chunk) => (out += chunk));
    child.stderr.on("data", (chunk) => (err += chunk));
    child.on("error", fail);
    child.on("close", (code) => {
      if (code !== 0) return fail(new Error(`${guard} exited ${code}: ${err.trim()}`));
      try {
        done(out.trim() ? JSON.parse(out) : null);
      } catch {
        fail(new Error(`${guard} answered with something other than JSON: ${out.slice(0, 200)}`));
      }
    });
    child.stdin.on("error", fail);
    child.stdin.end(JSON.stringify(event));
  });
}

/** A frozen user message, shaped like DSH's createUserMessage output. */
function harnessMessage(text, summary) {
  return Object.freeze({
    id: randomUUID(),
    role: "user",
    content: Object.freeze([Object.freeze({ type: "text", text })]),
    source: Object.freeze({ kind: "molcrafts-harness", form: "notice", summary }),
  });
}

// ── the plugin ──────────────────────────────────────────────────────────────

export function apply(ctx, config) {
  const { withhold, python, env } = config;

  // Withheld tools leave each agent's view; the disposers are kept here too, so
  // unloading the plugin lifts them even while the agent lives on.
  const restrictions = new Map();
  ctx.effect(() => () => {
    for (const dispose of restrictions.values()) dispose();
    restrictions.clear();
  });
  ctx.on("agent/created", ({ agent }) => {
    const present = withhold.filter((tool) => ctx.tools.get(tool) !== undefined);
    if (present.length === 0) return;
    const dispose = agent.ctx.tools.restrict({ deny: present });
    restrictions.set(agent, dispose);
  });
  ctx.on("agent/disposed", ({ agent }) => restrictions.delete(agent));

  ctx.on("agent/turn-stopping", async ({ agent, signal }) => {
    try {
      const cwd = await ctx.workingDirectory.ensure(agent, signal);
      const { session, events, inheritedEventCount } = await ctx.sessionQuery.readSession(agent.session.id);
      const event = {
        hook_event_name: "Stop",
        session_id: agent.session.id,
        cwd: session.cwd,
        dsh_events: events.filter((row, index) =>
          row.type === "working-directory/change" ||
          (index >= inheritedEventCount && row.type.startsWith("tool/"))
        ),
      };
      const answer = await runGuard(event, { python, env, cwd, signal });
      if (answer?.decision === "block") {
        agent.steer(harnessMessage(answer.reason, "molab stop check"));
      }
    } catch (error) {
      ctx.logger.warn(`molcrafts-harness: stop check failed (${error.message})`);
    }
  });
}
