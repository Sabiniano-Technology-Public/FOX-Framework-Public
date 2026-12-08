#!/usr/bin/env node
// Zero-dependency stdio MCP server exposing FOX's core tools. Implements the
// minimal JSON-RPC 2.0 surface MCP clients need: initialize, tools/list,
// tools/call, resources/list, resources/read. No external packages.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const engines = await import(path.join(ROOT, 'scripts/native-engines.mjs'));
const { scoreReadiness } = await import(path.join(ROOT, 'scripts/score-readiness.mjs'));
const { generateDigest } = await import(path.join(ROOT, 'scripts/generate-digest.mjs'));
const { generateHandoff } = await import(path.join(ROOT, 'scripts/generate-handoff.mjs'));
const { replayTimeline } = await import(path.join(ROOT, 'scripts/replay-timeline.mjs'));
const { packContext } = await import(path.join(ROOT, 'scripts/pack-context.mjs'));
const { resumeInfo } = await import(path.join(ROOT, 'scripts/checkpoint.mjs'));
const { fleetStatus, fleetUp } = await import(path.join(ROOT, 'scripts/fleet-supervisor.mjs'));
const { createSkill } = await import(path.join(ROOT, 'scripts/create-skill.mjs'));
const router = await import(path.join(ROOT, 'router/fox-router.mjs'));
const evidence = await import(path.join(ROOT, 'scripts/lib/evidence.mjs'));
const risk = await import(path.join(ROOT, 'scripts/lib/risk.mjs'));
const authority = await import(path.join(ROOT, 'scripts/lib/authority.mjs'));
const { logSession, listSessions } = await import(path.join(ROOT, 'scripts/log-session.mjs'));
const { reviewLore, listStaleLore } = await import(path.join(ROOT, 'scripts/lib/lore-review.mjs'));
const { checkScope } = await import(path.join(ROOT, 'scripts/check-scope.mjs'));
const { writeCommandsDoc } = await import(path.join(ROOT, 'scripts/introspect-repo.mjs'));
const { listTestFiles } = await import(path.join(ROOT, 'scripts/run-tests.mjs'));
const { installHooks, hooksStatus } = await import(path.join(ROOT, 'scripts/install-hooks.mjs'));
const bootstrap = await import(path.join(ROOT, 'scripts/bootstrap.mjs'));
const { spawnSync } = await import('node:child_process');
const fs = await import('node:fs');

const TOOLS = {
  fox_get_den: {
    description: 'Read THE_DEN.md (global rules/constitution).',
    handler: () => fs.readFileSync(path.join(ROOT, 'THE_DEN.md'), 'utf8'),
  },
  fox_get_trails: {
    description: 'Read TRAILS.md (auto-generated multi-repo roadmap).',
    handler: () => fs.readFileSync(path.join(ROOT, 'TRAILS.md'), 'utf8'),
  },
  fox_list_scouts: {
    description: 'List active scouts (feature proposals).',
    handler: () => engines.scoutList(),
  },
  fox_ready_tasks: {
    description: 'List unblocked (ready) tasks from the Beads task graph.',
    handler: () => engines.beadsReady(),
  },
  fox_claim_task: {
    description: 'Claim a task by id. args: {id, assignee}',
    handler: (args) => engines.beadsClaim(args.id, args.assignee || 'agent'),
  },
  fox_release_task: {
    description: 'Release a claimed task. args: {id}',
    handler: (args) => engines.beadsRelease(args.id),
  },
  fox_create_scout: {
    description: 'Create a new scout (spec proposal). args: {slug}',
    handler: (args) => ({ created: engines.scoutNew(args.slug) }),
  },
  fox_create_skill: {
    description: 'Scaffold a new portable skill. args: {name}',
    handler: (args) => ({ created: createSkill(args.name) }),
  },
  fox_log_lore: {
    description: 'Create a new MADR decision record. args: {title}',
    handler: (args) => ({ created: engines.loreNew(args.title) }),
  },
  fox_route_task: {
    description: 'Route a task to a model tier. args: {title, description}',
    handler: (args) => router.routeTask(args),
  },
  fox_handoff: {
    description: 'Regenerate HANDOFF.md and return its content.',
    handler: () => {
      generateHandoff();
      return fs.readFileSync(path.join(ROOT, 'HANDOFF.md'), 'utf8');
    },
  },
  fox_score: {
    description: 'Compute the AI-Readiness score.',
    handler: () => scoreReadiness(),
  },
  fox_digest: {
    description: 'Regenerate SPRINT_DIGEST.md and return its content.',
    handler: () => {
      generateDigest();
      return fs.readFileSync(path.join(ROOT, 'SPRINT_DIGEST.md'), 'utf8');
    },
  },
  fox_replay: {
    description: 'Replay a scout checkpoint timeline. args: {scoutId}',
    handler: (args) => replayTimeline(args.scoutId),
  },
  fox_resume_scout: {
    description: 'Get resume/recovery info for a scout. args: {scoutId}',
    handler: (args) => resumeInfo(args.scoutId),
  },
  fox_pack_context: {
    description: 'Pack a scout\'s context into one file. args: {slug}',
    handler: (args) => ({ written: packContext(args.slug) }),
  },
  fox_fleet_status: {
    description: 'Get fleet worker status.',
    handler: () => fleetStatus(),
  },
  fox_fleet_spawn: {
    description: 'Spawn a fleet worker (git worktree) for a scout. args: {scoutId}',
    handler: (args) => fleetUp(args.scoutId),
  },
  fox_source_add: {
    description:
      'Record a source in the evidence/provenance register. args: {label, kind, location, notes}; kind one of live_read|dated_result|audit_runbook|design_conversation|generated_illustration',
    handler: (args) => evidence.sourceAdd(args),
  },
  fox_source_list: {
    description: 'List all recorded evidence sources.',
    handler: () => evidence.sourceList(),
  },
  fox_discrepancy_add: {
    description: 'Record a conflict between two sourced claims. args: {claim_a, claim_b, sources: [ids], resolution}',
    handler: (args) => evidence.discrepancyAdd(args),
  },
  fox_discrepancy_resolve: {
    description: 'Resolve an open discrepancy. args: {id, resolution}',
    handler: (args) => evidence.discrepancyResolve(args.id, args.resolution),
  },
  fox_discrepancy_list: {
    description: 'List discrepancies, optionally filtered. args: {status?: open|resolved}',
    handler: (args) => evidence.discrepancyList(args || {}),
  },
  fox_gap_add: {
    description: 'Record a risk/gap. args: {gap, consequence, owner, severity, closure_plan}',
    handler: (args) => risk.gapAdd(args),
  },
  fox_gap_resolve: {
    description: 'Resolve an open gap. args: {id, note}',
    handler: (args) => risk.gapResolve(args.id, args.note),
  },
  fox_gap_list: {
    description: 'List risk/gap register entries, optionally filtered. args: {status?: open|resolved}',
    handler: (args) => risk.gapList(args || {}),
  },
  fox_session_log: {
    description: 'Append a redacted narrative entry to an agent\'s session log. args: {agent, summary, scout, stillToDo: [string]}',
    handler: (args) => ({ written: logSession(args) }),
  },
  fox_list_sessions: {
    description: 'List recorded session log files. args: {agent?}',
    handler: (args) => listSessions(args?.agent || null),
  },
  fox_authority_add: {
    description: 'Declare which repo is canonical for a subject. args: {subject, canonical_repo, note}',
    handler: (args) => authority.authorityAdd(args),
  },
  fox_authority_check: {
    description: 'Check whether another repo is already declared authoritative for a subject. args: {subject}',
    handler: (args) => authority.authorityCheck(args.subject),
  },
  fox_lore_review: {
    description: 'Record that a lore (MADR) decision record was reviewed and still holds (or note why it changed). args: {id, note}',
    handler: (args) => reviewLore(args.id, args.note || ''),
  },
  fox_lore_stale: {
    description: 'List lore records with no review in the given window (default 90 days). args: {maxDays?}',
    handler: (args) => listStaleLore({ maxDays: args?.maxDays }),
  },
  fox_scope_check: {
    description: "Check staged files against the caller's claimed, scoped beads. args: {files?: [string], assignee?}",
    handler: (args) => checkScope(args || {}),
  },
  fox_run_tests: {
    description: 'Run the FOX test suite (node --test) and return a pass/fail summary plus any failures. args: {filter?}',
    handler: (args) => {
      // Output is captured, never inherited: inheriting would write test
      // output into this server's stdout and corrupt MCP's message framing.
      const files = listTestFiles(args?.filter || null);
      if (!files.length) return { ok: false, reason: 'no test files found' };
      const r = spawnSync(process.execPath, ['--test', ...files], { cwd: ROOT, encoding: 'utf8' });
      const text = (r.stdout || '') + (r.stderr || '');
      const num = (k) => Number((new RegExp(`^# ${k} (\\d+)`, 'm').exec(text) || [])[1] || 0);
      const failures = text.split('\n').filter((l) => /^not ok/.test(l.trim()));
      return { ok: r.status === 0, tests: num('tests'), pass: num('pass'), fail: num('fail'), failures };
    },
  },
  fox_bootstrap_plan: {
    description: 'Plan adopting/upgrading FOX in another repo. Writes nothing. Show the plan to the person before applying. args: {target}',
    handler: (args) => {
      const plan = bootstrap.planBootstrap(args.target);
      // Keep the response small: summary + every non-trivial action, minus file contents.
      return { ...plan, actions: plan.actions.filter((a) => a.action !== 'unchanged').map(({ content, body, merged, ...rest }) => rest) };
    },
  },
  fox_bootstrap_apply: {
    description: 'Apply FOX to another repo on a new branch (fox/bootstrap) after the person approved the plan. Additive only. args: {target, importTasks?, importGaps?, branch?}',
    handler: (args) => bootstrap.applyBootstrap(args.target, { branch: args.branch || undefined, imports: { tasks: args.importTasks, gaps: args.importGaps } }),
  },
  fox_bootstrap_undo: {
    description: 'Remove what fox bootstrap added to a repo, restoring the person\'s files. args: {target}',
    handler: (args) => bootstrap.undoBootstrap(args.target),
  },
  fox_hooks_status: {
    description: "Report whether FOX's git hooks (pre-commit scope+secret scan, pre-push outgoing-commit scan) are installed, stale, missing, or foreign.",
    handler: () => hooksStatus(),
  },
  fox_hooks_install: {
    description: "Install/refresh FOX's git hooks. Idempotent; backs up and chains any existing non-FOX hook. args: {dryRun?}",
    handler: (args) => installHooks({ dryRun: Boolean(args?.dryRun) }),
  },
  fox_introspect_commands: {
    description: "Detect this repo's real build/test/lint commands from package.json/Makefile/pyproject.toml and write COMMANDS.md.",
    handler: () => writeCommandsDoc(),
  },
};

const RESOURCES = {
  'fox://den': () => fs.readFileSync(path.join(ROOT, 'THE_DEN.md'), 'utf8'),
  'fox://trails': () => fs.readFileSync(path.join(ROOT, 'TRAILS.md'), 'utf8'),
  'fox://milestones': () => fs.readFileSync(path.join(ROOT, 'MILESTONES.md'), 'utf8'),
  'fox://skills': () => JSON.stringify(fs.readdirSync(path.join(ROOT, '.agents/skills'))),
  'fox://sources': () => JSON.stringify(evidence.sourceList()),
  'fox://discrepancies': () => JSON.stringify(evidence.discrepancyList()),
  'fox://gaps': () => JSON.stringify(risk.gapList()),
  'fox://authority': () => JSON.stringify(authority.authorityList()),
  'fox://hooks': () => JSON.stringify(hooksStatus()),
  'fox://stale-lore': () => JSON.stringify(listStaleLore({})),
  'fox://commands': () => JSON.stringify(fs.existsSync(path.join(ROOT, 'COMMANDS.md')) ? fs.readFileSync(path.join(ROOT, 'COMMANDS.md'), 'utf8') : null),
};

function send(msg) {
  const body = JSON.stringify(msg);
  process.stdout.write(`Content-Length: ${Buffer.byteLength(body)}\r\n\r\n${body}`);
}

function toolList() {
  return Object.entries(TOOLS).map(([name, t]) => ({
    name,
    description: t.description,
    inputSchema: { type: 'object', properties: {}, additionalProperties: true },
  }));
}

async function handleRequest(req) {
  const { id, method, params } = req;
  try {
    if (method === 'initialize') {
      send({ jsonrpc: '2.0', id, result: { protocolVersion: '2024-11-05', capabilities: { tools: {}, resources: {} }, serverInfo: { name: 'fox-mcp', version: '1.0.0' } } });
    } else if (method === 'tools/list') {
      send({ jsonrpc: '2.0', id, result: { tools: toolList() } });
    } else if (method === 'tools/call') {
      const tool = TOOLS[params.name];
      if (!tool) throw new Error(`Unknown tool: ${params.name}`);
      const result = await tool.handler(params.arguments || {});
      send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: typeof result === 'string' ? result : JSON.stringify(result, null, 2) }] } });
    } else if (method === 'resources/list') {
      send({ jsonrpc: '2.0', id, result: { resources: Object.keys(RESOURCES).map((uri) => ({ uri, name: uri })) } });
    } else if (method === 'resources/read') {
      const reader = RESOURCES[params.uri];
      if (!reader) throw new Error(`Unknown resource: ${params.uri}`);
      send({ jsonrpc: '2.0', id, result: { contents: [{ uri: params.uri, text: reader() }] } });
    } else {
      send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
    }
  } catch (e) {
    send({ jsonrpc: '2.0', id, error: { code: -32000, message: e.message } });
  }
}

// ── stdio framing: Content-Length headers, same as LSP/MCP convention ──
let buffer = Buffer.alloc(0);
process.stdin.on('data', (chunk) => {
  buffer = Buffer.concat([buffer, chunk]);
  while (true) {
    const headerEnd = buffer.indexOf('\r\n\r\n');
    if (headerEnd === -1) return;
    const header = buffer.slice(0, headerEnd).toString('utf8');
    const match = /Content-Length: (\d+)/i.exec(header);
    if (!match) return;
    const length = parseInt(match[1], 10);
    const bodyStart = headerEnd + 4;
    if (buffer.length < bodyStart + length) return;
    const body = buffer.slice(bodyStart, bodyStart + length).toString('utf8');
    buffer = buffer.slice(bodyStart + length);
    try {
      handleRequest(JSON.parse(body));
    } catch {
      /* ignore malformed frame */
    }
  }
});

process.stdin.resume();
