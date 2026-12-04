/**
 * R&D Workflow preset plugin.
 *
 * Mounted inside the `dev-workflow` agent preset only (the preset id is kept
 * for session compatibility). It contributes one fixed system-prompt section
 * and the on-demand playbooks for development, technical research, and
 * program orchestration. It registers no Host-wide behavior.
 *
 * @module dsh-rd-workflow
 */

import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * The projection registry only calls `parse`, so the unit tests (which run
 * without dependencies) fall back to a pass-through schema. The published
 * package declares zod and uses it.
 */
const require = createRequire(import.meta.url)
const z = (() => {
  try {
    return require('zod')
  } catch {
    const pass = () => ({ parse: value => value, safeParse: value => ({ success: true, data: value }) })
    const chain = new Proxy(function () {}, {
      get(_target, prop) {
        if (prop === 'parse') return value => value
        if (prop === 'safeParse') return value => ({ success: true, data: value })
        if (prop === 'nullable' || prop === 'optional') return () => pass()
        return () => chain
      },
    })
    return new Proxy({}, { get: () => () => chain })
  }
})()

/** Cordis plugin name. */
export const name = 'rd-workflow'

/** Services contributed by the Host composition this preset relies on. */
export const inject = ['systemPrompt', 'skills']

const HERE = dirname(fileURLToPath(import.meta.url))
const SKILLS_DIR = join(HERE, 'skills')
const SKILL_RESOURCE_BASE = SKILLS_DIR.split(sep).join('/')

/**
 * On-demand reference skills. Bodies stay under the standard preset's
 * tool-result budget.
 */
const SKILLS = [
  {
    name: 'rd-workflow',
    file: 'rd-workflow.md',
    description:
      'Development playbook: request re-entry, project-convention discovery, contracts, UI triage and scoring, isolated testing, independent verification, preview, and delivery.',
    whenToUse:
      'Load for a change, fix, feature, refactor, UI task, test, review, or delivery.',
  },
  {
    name: 'rd-workflow-contract',
    file: 'rd-workflow-contract.md',
    description:
      'Acceptance contract, AC/DoD/NFR, risk tiers, traceability, and Phase 1/4/7 verification gates for development work.',
    whenToUse:
      'Load in Phase 1 to write the contract, Phase 4 to confirm it with the user, and Phase 7 to verify each AC.',
  },
  {
    name: 'rd-workflow-delivery',
    file: 'rd-workflow-delivery.md',
    description:
      'Verification commands, evidence bundles, reviewer independence, UI evidence, migration/rollback, and release/post-deploy gates.',
    whenToUse:
      'Load in Phase 6-9 for tests, verification evidence, migration, deployment, and release.',
  },
  {
    name: 'rd-workflow-research',
    file: 'rd-workflow-research.md',
    description:
      'Experiment-first technical research: broad directions and user choice, plan/results reviews, sandbox demos, measurements, representative slice, and development handoff.',
    whenToUse:
      'Load for a non-trivial technical investigation, architecture/dependency comparison, feasibility study, or root-cause analysis.',
  },
  {
    name: 'rd-workflow-research-review',
    file: 'rd-workflow-research-review.md',
    description:
      'Independent plan and results review rubric for technical research: scoring, blocking findings, claim verdicts, and explicit pass conditions.',
    whenToUse:
      'Load before starting research demos (plan review) and before delivering conclusions to the user (results review).',
  },
  {
    name: 'rd-workflow-program',
    file: 'rd-workflow-program.md',
    description:
      'Program orchestration playbook: architecture/IA, independent demo score before freeze, vertical modules, contract tests, runtime isolation, recursive leads, and integration.',
    whenToUse:
      'Load for a new system, multi-module product, architecture/IA redesign, or a large feature split across agents.',
  },
  {
    name: 'rd-workflow-project-docs',
    file: 'rd-workflow-project-docs.md',
    description:
      'How to read, bootstrap, and apply project conventions as natural language, including UI, research, and delivery examples.',
    whenToUse:
      'Load in Phase 0/R0 and during delivery when locating, interpreting, or recording project conventions.',
  },
  {
    name: 'rd-workflow-ui-rubric',
    file: 'rd-workflow-ui-rubric.md',
    description:
      'UI scoring rubric with per-area floors, anchors, calibration, real interaction/mobile/keyboard/a11y evidence, P0-P3 findings, and independent final scoring.',
    whenToUse:
      'Load for independent UI scoring in UI design work, and when a verifier re-scores final UI.',
  },
  {
    name: 'rd-workflow-pipeline',
    file: 'rd-workflow-pipeline.md',
    description:
      'Pipeline phases with gates, UI design-skill selection, checkpoints, pause/resume, and rollback procedure.',
    whenToUse:
      'Load for Deep or structured multi-phase work, a UI phase with a chosen design skill, or any rollback request.',
  },
  {
    name: 'rd-workflow-roles',
    file: 'rd-workflow-roles.md',
    description:
      'Subagent role prompts, write scopes, code reviewer/verifier evidence records, research roles, and independence/fallback rules.',
    whenToUse:
      'Load when delegating UI, feature, test, research, verifier, program, or module work.',
  },
]

/**
 * Model-facing tool name. DSH already owns `workflow` for the scripted
 * orchestration tool, so the pipeline tool uses its own name.
 */
const PIPELINE_TOOL = 'pipeline'

/** Human command name, without the leading slash. */
const PIPELINE_COMMAND = 'workflow'

/** Actions the model may request through the `pipeline` tool. */
const PIPELINE_ACTIONS = ['status', 'start', 'advance', 'goto', 'pause', 'resume', 'checkpoint', 'update', 'artifact', 'choose']

/** Default pipeline shown in the sidebar pane and used by the `pipeline` tool. */
const PHASES = [
  { id: 'goal', label: '目标与范围' },
  { id: 'contract', label: '契约与验收' },
  { id: 'ui', label: 'UI 设计' },
  { id: 'build', label: '开发实现' },
  { id: 'test', label: '测试验证' },
  { id: 'accept', label: '验收确认' },
  { id: 'deliver', label: '交付' },
]

/** One phase record: status plus everything the sidebar pane renders. */
function blankPhase(phase, index) {
  return {
    id: phase.id,
    label: phase.label,
    status: index === 0 ? 'current' : 'pending',
    summary: '',
    plan: '',
    gate: '',
    evidence: [],
    artifacts: [],
    chosen: null,
    approved: false,
    feedback: [],
  }
}

/** One whole pipeline state: the projection folds this value, never deltas. */
function blankState(goal) {
  return {
    goal: goal ?? '',
    phases: PHASES.map(blankPhase),
    current: 0,
    paused: false,
    checkpoint: '',
  }
}

/** Mark one phase current and every earlier phase done, later ones pending. */
function moveTo(state, index) {
  return {
    ...state,
    current: index,
    paused: false,
    phases: state.phases.map((phase, i) => ({
      ...phase,
      status: i < index ? 'done' : i === index ? 'current' : 'pending',
    })),
  }
}

/** Index of one phase id, or -1 when the id is unknown. */
function phaseIndex(state, id) {
  if (typeof id !== 'string') return -1
  return state.phases.findIndex(phase => phase.id === id)
}

/** Split `.filter(Boolean)` result into the command verb and its arguments. */
function commandParts(rawInput) {
  return typeof rawInput === 'string'
    ? rawInput.trim().split(/\s+/u).filter(Boolean)
    : []
}

/**
 * Normalize the evidence list of one phase record; accepts plain labels or
 * `{label, path}` objects and drops empties.
 */
function normalizeEvidence(raw) {
  const out = []
  for (const item of Array.isArray(raw) ? raw : []) {
    if (typeof item === 'string' && item.trim() !== '') {
      out.push({ label: item.trim() })
      continue
    }
    if (typeof item !== 'object' || item === null) continue
    if (typeof item.label !== 'string' || item.label.trim() === '') continue
    const entry = { label: item.label.trim() }
    if (typeof item.path === 'string' && item.path !== '') entry.path = item.path
    out.push(entry)
  }
  return out
}

/**
 * Normalize artifact declarations. Ids are derived from the current artifact
 * count so the fold stays deterministic across replays.
 */
function normalizeArtifacts(raw, startAt) {
  const out = []
  for (const item of Array.isArray(raw) ? raw : []) {
    if (typeof item !== 'object' || item === null) continue
    const label = typeof item.label === 'string' ? item.label.trim() : ''
    if (label === '') continue
    const artifact = { id: `a${startAt + out.length + 1}`, label, kind: typeof item.kind === 'string' ? item.kind : 'note' }
    if (typeof item.path === 'string') artifact.path = item.path
    if (typeof item.note === 'string') artifact.note = item.note
    out.push(artifact)
  }
  return out
}

/**
 * Apply one normalized action and return the next whole state. A no-op action
 * returns the same reference so the projection publishes nothing downstream.
 * `fromUser` marks an action that came from the human `/workflow` command:
 * only those may record a phase as approved, so the model cannot approve its
 * own gate.
 */
function reduceWorkflow(state, args) {
  const action = args.action
  if (action === 'status') return state
  if (action === 'start') return blankState(args.goal)
  if (state === null || state === undefined) state = blankState(args.goal)

  if (action === 'advance') {
    if (state.current >= state.phases.length - 1) return state
    const from = state.current
    const phases = args.fromUser === true
      ? state.phases.map((phase, i) => (i === from ? { ...phase, approved: true } : phase))
      : state.phases
    return moveTo({ ...state, phases }, from + 1)
  }
  if (action === 'goto') {
    const index = phaseIndex(state, args.phase)
    if (index < 0 || index === state.current) return state
    const phases = args.fromUser === true
      ? state.phases.map((phase, i) => (i === index ? { ...phase, approved: false } : phase))
      : state.phases
    return moveTo({ ...state, phases }, index)
  }
  if (action === 'pause') return state.paused ? state : { ...state, paused: true }
  if (action === 'resume') return state.paused ? { ...state, paused: false } : state
  if (action === 'checkpoint') {
    const note = args.note ?? ''
    return state.checkpoint === note ? state : { ...state, checkpoint: note }
  }

  const index = phaseIndex(state, args.phase ?? state.phases[state.current]?.id)
  if (index < 0) return state
  const phase = state.phases[index]
  const replace = (patch) => ({ ...state, phases: state.phases.map((item, i) => (i === index ? { ...item, ...patch } : item)) })

  if (action === 'update') {
    const patch = {}
    let changed = false
    for (const key of ['summary', 'plan', 'gate']) {
      if (typeof args[key] === 'string' && args[key] !== phase[key]) {
        patch[key] = args[key]
        changed = true
      }
    }
    if (Array.isArray(args.evidence)) {
      const merged = [...phase.evidence]
      for (const entry of normalizeEvidence(args.evidence)) {
        if (merged.some(existing => existing.label === entry.label && existing.path === entry.path)) continue
        merged.push(entry)
        changed = true
      }
      if (changed) patch.evidence = merged
    }
    return changed ? replace(patch) : state
  }
  if (action === 'artifact') {
    const added = normalizeArtifacts(args.artifacts, phase.artifacts.length)
    return added.length === 0 ? state : replace({ artifacts: [...phase.artifacts, ...added] })
  }
  if (action === 'choose') {
    if (!phase.artifacts.some(artifact => artifact.id === args.artifact)) return state
    return phase.chosen === args.artifact ? state : replace({ chosen: args.artifact })
  }
  if (action === 'feedback') {
    const text = typeof args.note === 'string' ? args.note.trim() : ''
    if (text === '') return state
    const entry = { text, source: args.fromUser === true ? 'user' : 'agent' }
    if (typeof args.artifact === 'string' && args.artifact !== '') entry.artifact = args.artifact
    return replace({ feedback: [...phase.feedback, entry] })
  }
  return state
}

/**
 * Validate one `pipeline` tool argument object before it may change the
 * pipeline. The projection fold and the tool both use it, so an invalid call
 * can never change the state shown in the sidebar.
 */
function normalizePipelineAction(args) {
  if (typeof args !== 'object' || args === null || Array.isArray(args)) return undefined
  const { action } = args
  if (!PIPELINE_ACTIONS.includes(action)) return undefined
  if (action === 'goto' && !PHASES.some(phase => phase.id === args.phase)) return undefined
  if (action === 'update' && !['summary', 'plan', 'gate', 'evidence'].some(key => key in args)) return undefined
  if (action === 'artifact' && !Array.isArray(args.artifacts)) return undefined
  if (action === 'choose' && typeof args.artifact !== 'string') return undefined
  const normalized = { action }
  for (const key of ['goal', 'phase', 'note', 'summary', 'plan', 'gate', 'artifact']) {
    if (typeof args[key] === 'string') normalized[key] = args[key]
  }
  if (Array.isArray(args.evidence)) normalized.evidence = args.evidence
  if (Array.isArray(args.artifacts)) normalized.artifacts = args.artifacts
  return normalized
}

/**
 * Map one `/workflow` command line onto the same action vocabulary as the
 * tool. Only these actions carry `fromUser`, so user approval and user
 * feedback are distinguishable from model reports.
 */
function commandToAction(rawInput) {
  const [verb, ...rest] = commandParts(rawInput)
  if (verb === undefined || verb === 'status') return { action: 'status' }
  if (verb === 'start') return { action: 'start', goal: rest.join(' '), fromUser: true }
  if (verb === 'advance' || verb === 'pause' || verb === 'resume') return { action: verb, fromUser: true }
  if (verb === 'rollback') return { action: 'goto', phase: rest[0], fromUser: true }
  if (verb === 'feedback') return { action: 'feedback', phase: rest[0], note: rest.slice(1).join(' '), fromUser: true }
  if (verb === 'choose') return { action: 'choose', artifact: rest[0], fromUser: true }
  return undefined
}

/** Parse the raw JSON `arguments` string of one `tool/call` event. */
function parseToolArguments(raw) {
  if (typeof raw !== 'string') return undefined
  try {
    return JSON.parse(raw)
  } catch {
    return undefined
  }
}

/**
 * The pipeline projection fold. State is derived from core session events only
 * — the model's `pipeline` tool calls and the human's `/workflow` command
 * records — never from a plugin-owned event type, so a session keeps reopening
 * after the bundle is removed or DSH is upgraded.
 */
function foldPipeline(state, event) {
  const data = event?.data
  if (event?.type === 'tool/call' && data?.name === PIPELINE_TOOL) {
    const action = normalizePipelineAction(parseToolArguments(data.arguments))
    return action === undefined ? state : reduceWorkflow(state, action)
  }
  if (event?.type === 'command/run' && data?.name === PIPELINE_COMMAND) {
    const action = commandToAction(data.args)
    return action === undefined ? state : reduceWorkflow(state, action)
  }
  return state
}

/**
 * JSON Schema for the tool's canonical value: the whole pipeline plus every
 * phase record the model may need to read back.
 */
function pipelineValueSchema() {
  const strings = { type: 'array', items: { type: 'string' } }
  return {
    type: 'object',
    additionalProperties: false,
    required: ['started', 'goal', 'current', 'total', 'phase', 'paused', 'checkpoint', 'approved', 'phases'],
    properties: {
      started: { type: 'boolean' },
      goal: { type: 'string' },
      current: { type: 'integer' },
      total: { type: 'integer' },
      phase: { type: 'string' },
      paused: { type: 'boolean' },
      checkpoint: { type: 'string' },
      approved: { type: 'boolean' },
      phases: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['id', 'label', 'status', 'summary', 'plan', 'gate', 'approved', 'chosen', 'evidence', 'artifacts', 'feedback'],
          properties: {
            id: { type: 'string' },
            label: { type: 'string' },
            status: { type: 'string' },
            summary: { type: 'string' },
            plan: { type: 'string' },
            gate: { type: 'string' },
            approved: { type: 'boolean' },
            chosen: { type: 'string' },
            evidence: strings,
            feedback: strings,
            artifacts: {
              type: 'array',
              items: {
                type: 'object',
                additionalProperties: false,
                required: ['id', 'label', 'kind', 'path', 'note'],
                properties: {
                  id: { type: 'string' },
                  label: { type: 'string' },
                  kind: { type: 'string' },
                  path: { type: 'string' },
                  note: { type: 'string' },
                },
              },
            },
          },
        },
      },
    },
  }
}

/** Project one pipeline state onto the tool's canonical value. */
function pipelineValue(state) {
  const phases = state?.phases ?? PHASES.map(blankPhase)
  const current = Math.min(Math.max(state?.current ?? 0, 0), phases.length - 1)
  return {
    started: state !== null && state !== undefined,
    goal: state?.goal ?? '',
    current,
    total: phases.length,
    phase: phases[current]?.label ?? '',
    paused: state?.paused ?? false,
    checkpoint: state?.checkpoint ?? '',
    approved: phases[current]?.approved === true,
    phases: phases.map(phase => ({
      id: phase.id,
      label: phase.label,
      status: phase.status,
      summary: phase.summary,
      plan: phase.plan,
      gate: phase.gate,
      approved: phase.approved === true,
      chosen: phase.chosen ?? '',
      evidence: phase.evidence.map(item => (item.path ? `${item.label} (${item.path})` : item.label)),
      feedback: phase.feedback.map(item => item.text).slice(-5),
      artifacts: phase.artifacts.map(item => ({
        id: item.id,
        label: item.label,
        kind: item.kind,
        path: item.path ?? '',
        note: item.note ?? '',
      })),
    })),
  }
}

/** Render one pipeline value as the model-facing tool result text. */
function renderPipelineValue(value) {
  const lines = [
    value.started
      ? `Pipeline ${value.current + 1}/${value.total}: ${value.phase}${value.paused ? ' (paused)' : ''}${value.approved ? ' [user-approved]' : ''}`
      : `Pipeline not started (${value.total} phases available).`,
  ]
  if (value.goal) lines.push(`Goal: ${value.goal}`)
  for (const phase of value.phases) {
    const mark = phase.status === 'done' ? '[x]' : phase.status === 'current' ? '[>]' : '[ ]'
    const details = []
    if (phase.summary) details.push(`summary: ${phase.summary}`)
    if (phase.gate) details.push(`gate: ${phase.gate}`)
    if (phase.approved) details.push('approved')
    if (phase.chosen) details.push(`chosen: ${phase.chosen}`)
    if (phase.artifacts.length > 0) details.push(`artifacts: ${phase.artifacts.map(item => `${item.id}=${item.label}`).join(', ')}`)
    if (phase.feedback.length > 0) details.push(`feedback: ${phase.feedback.join(' | ')}`)
    lines.push(`${mark} ${phase.id} ${phase.label}${details.length > 0 ? ` — ${details.join('; ')}` : ''}`)
  }
  if (value.checkpoint) lines.push(`Checkpoint: ${value.checkpoint}`)
  return lines.join('\n')
}

/** Zod schema for one artifact record. */
const artifactSchema = z.object({
  id: z.string(),
  label: z.string(),
  kind: z.string(),
  path: z.string().optional(),
  note: z.string().optional(),
})

/** Zod schema for one phase record and its client view. */
const phaseSchema = z.object({
  id: z.string(),
  label: z.string(),
  status: z.enum(['pending', 'current', 'done', 'skipped']),
  summary: z.string(),
  plan: z.string(),
  gate: z.string(),
  evidence: z.array(z.object({ label: z.string(), path: z.string().optional() })),
  artifacts: z.array(artifactSchema),
  chosen: z.string().nullable(),
  approved: z.boolean(),
  feedback: z.array(z.object({ text: z.string(), source: z.string(), artifact: z.string().optional() })),
})

/** Zod schema for the projection state and its client view. */
const workflowStateSchema = z.object({
  goal: z.string(),
  phases: z.array(phaseSchema),
  current: z.number().int().nonnegative(),
  paused: z.boolean(),
  checkpoint: z.string(),
}).nullable()

/**
 * Register the prompt contract and playbooks for the mounting preset.
 * @param {import('@deepseek-ai/cordis').Context} ctx - preset-scoped Cordis context.
 */
export function applyWithMode(ctx, mode = 'standard') {
  const contract = readFileSync(join(HERE, 'prompt.md'), 'utf8')
  const controllers = new WeakMap()

  const ensureMode = (agent) => {
    let state = controllers.get(agent)
    if (state) return state
    state = { value: mode }
    controllers.set(agent, state)
    const systemPrompt = agent.ctx.get?.('systemPrompt') ?? agent.ctx.systemPrompt
    if (systemPrompt) {
      agent.ctx.effect(
        () => systemPrompt.section({
          name: 'rd-workflow:mode',
          order: 101,
          text: () => `\n\nMode: ${state.value}.`,
          interpolate: false,
        }),
        'rd-workflow.mode-section',
      )
    }
    return state
  }

  if (typeof ctx.on === 'function') {
    ctx.effect(() => ctx.on('agent/created', ({ agent }) => { ensureMode(agent) }), 'rd-workflow.mode-created')
  }

  ctx.effect(
    () =>
      ctx.systemPrompt.section({
        name: 'rd-workflow:contract',
        order: 100,
        text: contract,
        // The contract is prose; never interpolate `{{...}}` fragments.
        interpolate: false,
      }),
    'rd-workflow.section()',
  )

  for (const skill of SKILLS) {
    const content = readFileSync(join(SKILLS_DIR, skill.file), 'utf8')
    ctx.effect(
      () =>
        ctx.skills.register({
          name: skill.name,
          description: skill.description,
          whenToUse: skill.whenToUse,
          content,
          source: 'bundled',
          resourceBase: { kind: 'directory', path: SKILL_RESOURCE_BASE },
        }),
      `rd-workflow.skill(${skill.name})`,
    )
  }

  // Pipeline state is derived from core session events only (the `pipeline`
  // tool calls and the `/workflow` command records), so no plugin-owned event
  // type is ever written and every session stays readable after removal.
  if (typeof ctx.inject === 'function') {
    ctx.inject(['sessionProjections', 'tools', 'commands'], (serviceCtx) => {
      const registered = serviceCtx.sessionProjections.register({
        key: 'rdWorkflow',
        stateVersion: 3,
        stateSchema: workflowStateSchema,
        init: () => null,
        apply: foldPipeline,
        wire: { viewSchema: workflowStateSchema, view: state => state },
      })
      registered.catch((error) => {
        console.error('rd-workflow: pipeline projection registration failed', error)
      })
      serviceCtx.effect(
        () => () => { void registered.then(handle => handle.dispose(), () => {}) },
        'rd-workflow.projection',
      )

      /** Read the folded pipeline state for one session. */
      const readState = (session) => registered.then(handle => handle.stateOf(session))

      serviceCtx.effect(
        () => serviceCtx.tools.register({
          name: PIPELINE_TOOL,
          description: 'Track the R&D pipeline: start a goal, advance or jump phases, pause or resume, record a checkpoint, or read status. The sidebar and composer show this state.',
          parameters: {
            type: 'object',
            additionalProperties: false,
            required: ['action'],
            properties: {
              action: { type: 'string', enum: PIPELINE_ACTIONS, description: 'Pipeline operation.' },
              goal: { type: 'string', description: 'Goal text for action=start.' },
              phase: { type: 'string', enum: PHASES.map(item => item.id), description: 'Phase id the record action targets; defaults to the current phase.' },
              note: { type: 'string', description: 'Checkpoint note, or the feedback text for a feedback action.' },
              summary: { type: 'string', description: 'Phase record (action=update): what this phase did.' },
              plan: { type: 'string', description: 'Phase record (action=update): how this phase was planned.' },
              gate: { type: 'string', description: 'Phase record (action=update): why this phase may pass.' },
              evidence: {
                type: 'array',
                description: 'Phase record (action=update): evidence proving the gate.',
                items: {
                  type: 'object',
                  additionalProperties: false,
                  required: ['label'],
                  properties: { label: { type: 'string' }, path: { type: 'string' } },
                },
              },
              artifacts: {
                type: 'array',
                description: 'Phase output (action=artifact): designs, documents, or files the user reviews.',
                items: {
                  type: 'object',
                  additionalProperties: false,
                  required: ['label'],
                  properties: {
                    label: { type: 'string' },
                    kind: { type: 'string', description: 'design | doc | file | note' },
                    path: { type: 'string' },
                    note: { type: 'string' },
                  },
                },
              },
              artifact: { type: 'string', description: 'Artifact id (action=choose) the user selected.' },
            },
          },
          output: {
            schema: pipelineValueSchema(),
            render: (_args, value) => [{ type: 'text', text: renderPipelineValue(value) }],
          },
          async execute(args, exec) {
            if (normalizePipelineAction(args) === undefined) {
              throw new Error(`pipeline: invalid arguments; action must be one of ${PIPELINE_ACTIONS.join(', ')}`)
            }
            const agent = exec.agent
            if (agent === undefined) throw new Error('pipeline requires an owning agent session')
            // The loop appends `tool/call` before dispatch, so the projection
            // already folded this call: read the state, never apply it twice.
            return pipelineValue(await readState(agent.session))
          },
        }),
        'rd-workflow.tool',
      )

      serviceCtx.effect(
        () =>
          serviceCtx.commands.register({
            name: 'mode',
            description: 'Set workflow intensity: light, standard, or deep',
            handler: (invocation) => {
              const mode = invocation.rawInput.trim().toLowerCase()
              if (!['light', 'standard', 'deep'].includes(mode)) return { kind: 'error', text: '用法：/mode light|standard|deep' }
              const state = ensureMode(invocation.agent)
              state.value = mode
              return { kind: 'success' }
            },
          }),
        'rd-workflow.mode-command',
      )

      serviceCtx.effect(
        () => serviceCtx.commands.register({
          name: PIPELINE_COMMAND,
          description: 'Workflow pipeline: status, advance, pause, resume, rollback <phase>, start <goal>, feedback <phase> <note>, or choose <artifact-id>',
          input: { hint: '[status|advance|pause|resume|rollback <phase>|start <goal>|feedback <phase> <note>|choose <artifact-id>]' },
          handler: async (invocation) => {
            const action = commandToAction(invocation.rawInput)
            const usage = '用法：/workflow status|advance|pause|resume|rollback <phase>|start <goal>|feedback <phase> <意见>|choose <artifact-id>'
            if (action === undefined) return { kind: 'error', text: usage }
            if (action.action === 'goto' && !PHASES.some(item => item.id === action.phase)) {
              return { kind: 'error', text: '用法：/workflow rollback <phase-id>（phase-id 见 /workflow status）' }
            }
            // `command/run` is appended before the handler, so this read
            // already reflects the command; the handler only narrates it.
            const state = await readState(invocation.agent.session)
            const current = state?.phases?.[state.current]
            const position = `（${(state?.current ?? 0) + 1}/${PHASES.length}）`
            const suffix = state?.paused ? ' · 已暂停' : ''
            const goal = state?.goal ? `\n目标：${state.goal}` : ''
            if (action.action === 'feedback') {
              const target = state?.phases?.[state.current]
              return { kind: 'success', text: `已记录修改意见（${target?.label ?? action.phase}）${suffix}\n下一步：让 agent 只改这一步的产物，改完你确认后再 /workflow advance。` }
            }
            if (action.action === 'choose') {
              const target = state?.phases?.[state.current]
              const chosen = target?.artifacts?.find(item => item.id === action.artifact)
              if (!chosen) return { kind: 'error', text: `没有 artifact ${action.artifact}（先看 /workflow status 里的 artifacts）` }
              return { kind: 'success', text: `已选择：${chosen.label}（${chosen.id}）` }
            }
            if (action.action === 'status') {
              const lines = (state?.phases ?? blankState().phases).map(item => {
                const details = [item.id, item.label, item.status]
                if (item.approved) details.push('approved')
                if (item.summary) details.push(`summary=${item.summary}`)
                if (item.gate) details.push(`gate=${item.gate}`)
                if (item.artifacts.length > 0) details.push(`artifacts=${item.artifacts.map(a => `${a.id}:${a.label}`).join(',')}`)
                if (item.feedback.length > 0) details.push(`feedback=${item.feedback.length}`)
                return details.join(' | ')
              })
              return { kind: 'success', text: `流程${position}${suffix}\n${lines.join('\n')}${goal}` }
            }
            return { kind: 'success', text: `流程：${current?.label ?? ''}${position}${suffix}${goal}` }
          },
        }),
        'rd-workflow.workflow-command',
      )
    })
  }
}

/** Preset entry point. */

export function apply(ctx) {
  return applyWithMode(ctx, 'standard')
}
