import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";

export const name = "molcrafts-harness";
export const inject = ["workingDirectory", "sessionQuery"];

const GUARD_TIMEOUT_MS = 120_000;

const CONFIG_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    env: { type: "object", additionalProperties: { type: "string" }, default: {}, description: "Extra variables for the molab process." },
  },
};

function validateConfig(input) {
  const issues = [];
  const issue = (key, message) => issues.push({ message: `${key}: ${message}`, path: [key] });
  if (input != null && (typeof input !== "object" || Array.isArray(input))) return { issues: [{ message: "config must be an object" }] };
  const value = { ...(input ?? {}) };
  for (const key of Object.keys(value)) if (!(key in CONFIG_JSON_SCHEMA.properties)) issue(key, "unknown option");
  const { env = {} } = value;
  if (typeof env !== "object" || env === null || Object.values(env).some((item) => typeof item !== "string")) issue("env", "must map names to strings");
  if (issues.length > 0) return { issues };
  return { value: { env } };
}

export const Config = {
  "~standard": {
    version: 1,
    vendor: "molcrafts-harness",
    validate: validateConfig,
    jsonSchema: { input: () => CONFIG_JSON_SCHEMA, output: () => CONFIG_JSON_SCHEMA },
  },
};

// ── the guard process ─────────────────────────────────────────────────────────

/** What `molab check hook` answers to the event; null when it has nothing to say or is not installed. */
function runGuard(event, { env, cwd, signal }) {
  return new Promise((done, fail) => {
    const child = spawn("molab", ["check", "hook"], {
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
    child.on("error", (error) => (error.code === "ENOENT" ? done(null) : fail(error)));
    child.on("close", (code) => {
      if (code !== 0) return fail(new Error(`molab check hook exited ${code}: ${err.trim()}`));
      try {
        done(out.trim() ? JSON.parse(out) : null);
      } catch {
        fail(new Error(`molab check hook answered with something other than JSON: ${out.slice(0, 200)}`));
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
  const { env } = config;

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
      const answer = await runGuard(event, { env, cwd, signal });
      if (answer?.decision === "block") {
        agent.steer(harnessMessage(answer.reason, "molab stop check"));
      }
    } catch (error) {
      ctx.logger.warn(`molcrafts-harness: stop check failed (${error.message})`);
    }
  });
}
