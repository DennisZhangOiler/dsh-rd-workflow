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
 * orchestration tool (`@deepseek-ai/dsh-tool-workflow`, mounted by this same
 * preset), so the pipeline tool uses its own name.
 */
const PIPELINE_TOOL = 'pipeline'

/** Human command name, without the leading slash. */
const PIPELINE_COMMAND = 'workflow'

/** Actions the model may request through the `pipeline` tool. */
const PIPELINE_ACTIONS = ['status', 'start', 'advance', 'goto', 'pause', 'resume', 'checkpoint']

/** Default pipeline shown in the sidebar and used by the `pipeline` tool. */
const PHASES = [
  { id: 'goal', label: '目标与范围' },
  { id: 'contract', label: '契约与验收' },
  { id: 'ui', label: 'UI 设计' },
  { id: 'build', label: '开发实现' },
  { id: 'test', label: '测试验证' },
  { id: 'accept', label: '验收确认' },
  { id: 'deliver', label: '交付' },
]

/** One pipeline state: whole value, so the projection fold is trivially cheap. */
function newState(goal) {
  return {
    goal: goal ?? '',
    phases: PHASES.map((phase, index) => ({ ...phase, status: index === 0 ? 'current' : 'pending' })),
    current: 0,
    paused: false,
    checkpoint: '',
    updatedAt: new Date().toISOString(),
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
    updatedAt: new Date().toISOString(),
  }
}

/**
 * Apply one normalized action and return the next whole state. A no-op action
 * returns the same reference so the projection publishes nothing downstream.
 * @param {object|null} state - current pipeline state.
 * @param {{action: string, goal?: string, phase?: string, note?: string}} args - validated action.
 * @returns {object|null} the next state, or the same reference for a no-op.
 */
function reduceWorkflow(state, args) {
  const action = args.action
  if (action === 'status') return state
  if (action === 'start') return newState(args.goal)
  if (!state) state = newState(args.goal)
  if (action === 'advance') {
    if (state.current >= state.phases.length - 1) return state
    return moveTo(state, state.current + 1)
  }
  if (action === 'goto') {
    const index = state.phases.findIndex(phase => phase.id === args.phase)
    return index < 0 || index === state.current ? state : moveTo(state, index)
  }
  if (action === 'pause') return state.paused ? state : { ...state, paused: true, updatedAt: new Date().toISOString() }
  if (action === 'resume') return state.paused ? { ...state, paused: false, updatedAt: new Date().toISOString() } : state
  if (action === 'checkpoint') {
    const note = args.note ?? ''
    return state.checkpoint === note ? state : { ...state, checkpoint: note, updatedAt: new Date().toISOString() }
  }
  return state
}

/**
 * Validate one `pipeline` tool argument object before it may change the
 * pipeline. The projection fold and the tool both use it, so an invalid call
 * can never advance the phase shown in the sidebar.
 * @param {unknown} args - raw model arguments.
 * @returns {{action: string, goal?: string, phase?: string, note?: string}|undefined} normalized action.
 */
function normalizePipelineAction(args) {
  if (typeof args !== 'object' || args === null || Array.isArray(args)) return undefined
  const { action } = args
  if (!PIPELINE_ACTIONS.includes(action)) return undefined
  if (action === 'goto' && !PHASES.some(phase => phase.id === args.phase)) return undefined
  const normalized = { action }
  if (typeof args.goal === 'string') normalized.goal = args.goal
  if (typeof args.phase === 'string') normalized.phase = args.phase
  if (typeof args.note === 'string') normalized.note = args.note
  return normalized
}

/**
 * Map one `/workflow` command line onto the same action vocabulary as the tool.
 * @param {unknown} rawInput - text after the command name, separator included.
 * @returns {{action: string, goal?: string, phase?: string}|undefined} normalized action.
 */
function commandToAction(rawInput) {
  const parts = typeof rawInput === 'string' ? rawInput.trim().split(/\s+/u).filter(Boolean) : []
  const [verb, ...rest] = parts
  if (verb === undefined || verb === 'status') return { action: 'status' }
  if (verb === 'start') return { action: 'start', goal: rest.join(' ') }
  if (verb === 'advance' || verb === 'pause' || verb === 'resume') return { action: verb }
  if (verb === 'rollback') return { action: 'goto', phase: rest[0] }
  return undefined
}

/**
 * Parse the raw JSON `arguments` string of one `tool/call` event.
 * @param {unknown} raw - the logged argument text.
 * @returns {unknown} parsed arguments, or undefined when unparseable.
 */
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
 * @param {object|null} state - state covering every prior event.
 * @param {{type: string, data?: any}} event - one committed session event.
 * @returns {object|null} the next state (same reference when uninterested).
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
 * JSON Schema for the tool's canonical value: a readable view of one state.
 * @returns {object} the JSON Schema object.
 */
function pipelineValueSchema() {
  return {
    type: 'object',
    additionalProperties: false,
    required: ['started', 'goal', 'current', 'total', 'phase', 'paused', 'checkpoint', 'phases'],
    properties: {
      started: { type: 'boolean' },
      goal: { type: 'string' },
      current: { type: 'integer' },
      total: { type: 'integer' },
      phase: { type: 'string' },
      paused: { type: 'boolean' },
      checkpoint: { type: 'string' },
      phases: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['id', 'label', 'status'],
          properties: {
            id: { type: 'string' },
            label: { type: 'string' },
            status: { type: 'string' },
          },
        },
      },
    },
  }
}

/**
 * Project one pipeline state onto the tool's canonical value.
 * @param {object|null} state - current pipeline state.
 * @returns {object} the tool value.
 */
function pipelineValue(state) {
  const phases = state?.phases ?? PHASES.map((phase, index) => ({
    ...phase,
    status: index === 0 ? 'current' : 'pending',
  }))
  const current = state?.current ?? 0
  return {
    started: state !== null && state !== undefined,
    goal: state?.goal ?? '',
    current,
    total: phases.length,
    phase: phases[current]?.label ?? phases[0]?.label ?? '',
    paused: state?.paused ?? false,
    checkpoint: state?.checkpoint ?? '',
    phases: phases.map(phase => ({ id: phase.id, label: phase.label, status: phase.status })),
  }
}

/**
 * Render one pipeline value as the model-facing tool result text.
 * @param {object} value - the tool's canonical value.
 * @returns {string} human-readable pipeline summary.
 */
function renderPipelineValue(value) {
  const lines = [
    value.started
      ? `Pipeline ${value.current + 1}/${value.total}: ${value.phase}${value.paused ? ' (paused)' : ''}`
      : `Pipeline not started (${value.total} phases available).`,
  ]
  if (value.goal) lines.push(`Goal: ${value.goal}`)
  lines.push(value.phases.map(phase => `${phase.status === 'done' ? '[x]' : phase.status === 'current' ? '[>]' : '[ ]'} ${phase.id} ${phase.label}`).join('\n'))
  if (value.checkpoint) lines.push(`Checkpoint: ${value.checkpoint}`)
  return lines.join('\n')
}

/** Zod schema for the projection state and its client view. */
const workflowStateSchema = z.object({
  goal: z.string(),
  phases: z.array(z.object({
    id: z.string(), label: z.string(), status: z.enum(['pending', 'current', 'done', 'skipped']),
  })),
  current: z.number().int().nonnegative(),
  paused: z.boolean(),
  checkpoint: z.string(),
  updatedAt: z.string(),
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
        stateVersion: 1,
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
              phase: { type: 'string', enum: PHASES.map(item => item.id), description: 'Target phase id for action=goto.' },
              note: { type: 'string', description: 'Checkpoint note for action=checkpoint.' },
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
          description: 'Workflow pipeline: status, advance, pause, resume, rollback <phase>, or start <goal>',
          input: { hint: '[status|advance|pause|resume|rollback <phase>|start <goal>]' },
          handler: async (invocation) => {
            const action = commandToAction(invocation.rawInput)
            const usage = '用法：/workflow status|advance|pause|resume|rollback <phase>|start <goal>'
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
            if (action.action === 'status') {
              const phases = (state?.phases ?? newState().phases)
                .map(item => `${item.id}:${item.label}(${item.status})`)
                .join('、')
              return { kind: 'success', text: `流程${position}${suffix}\n${phases}${goal}` }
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
