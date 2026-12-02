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

/** Default pipeline shown in the sidebar and used by the `workflow` tool. */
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

/** Apply one action to a state and return the next whole state. */
function reduceWorkflow(state, args) {
  const action = args.action
  if (action === 'start') return newState(args.goal)
  if (!state) state = newState(args.goal)
  if (action === 'advance') {
    const next = Math.min(state.current + 1, state.phases.length - 1)
    return moveTo(state, next)
  }
  if (action === 'goto') {
    const index = state.phases.findIndex(phase => phase.id === args.phase)
    return index < 0 ? state : moveTo(state, index)
  }
  if (action === 'pause') return { ...state, paused: true, updatedAt: new Date().toISOString() }
  if (action === 'resume') return { ...state, paused: false, updatedAt: new Date().toISOString() }
  if (action === 'checkpoint') return { ...state, checkpoint: args.note ?? '', updatedAt: new Date().toISOString() }
  return state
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
  const currentState = new WeakMap()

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

  // Pipeline state: one durable session event per change, folded into the
  // `rdWorkflow` projection the sidebar reads.
  if (typeof ctx.inject === 'function') {
    ctx.inject(['sessionProjections'], (projectionCtx) => {
      projectionCtx.effect(
        () => projectionCtx.sessionProjections.register({
          key: 'rdWorkflow',
          stateVersion: 1,
          stateSchema: workflowStateSchema,
          init: () => null,
          apply: (state, event) => event.type === 'rd-workflow/state' ? event.data.state : state,
          wire: { viewSchema: workflowStateSchema, view: state => state },
        }),
        'rd-workflow.projection',
      )
    })
  }

  if (typeof ctx.inject === 'function') {
    ctx.inject(['tools'], (toolCtx) => {
      toolCtx.effect(
        () => toolCtx.tools.register({
          name: 'workflow',
          description: 'Track the R&D workflow pipeline: start a goal, advance or jump phases, pause/resume, and record a checkpoint. The sidebar shows this state.',
          parameters: {
            type: 'object',
            additionalProperties: false,
            properties: {
              action: { type: 'string', enum: ['status', 'start', 'advance', 'goto', 'pause', 'resume', 'checkpoint'], required: true, description: 'Pipeline operation.' },
              goal: { type: 'string', description: 'Goal text for start.' },
              phase: { type: 'string', description: 'Target phase id for goto.' },
              note: { type: 'string', description: 'Checkpoint note for checkpoint.' },
            },
          },
          async execute(args, exec) {
            const agent = exec.agent
            if (agent === undefined) return { state: null, error: 'workflow requires an agent Session' }
            const live = agent.session
            let state = currentState.get(agent) ?? null
            if (args.action !== 'status') {
              state = reduceWorkflow(state, args)
              currentState.set(agent, state)
              live.append('rd-workflow/state', { state })
            }
            return { state }
          },
        }),
        'rd-workflow.tool',
      )
    })
  }

  if (typeof ctx.inject === 'function') {
    ctx.inject(['commands'], (commandCtx) => {
      commandCtx.effect(
        () =>
          commandCtx.commands.register({
            name: 'mode',
            description: 'Set workflow intensity: light, standard, or deep',
            handler: ({ agent, rawInput }) => {
              const mode = rawInput.trim().toLowerCase()
              if (!['light', 'standard', 'deep'].includes(mode)) return { kind: 'error', text: '用法：/mode light|standard|deep' }
              const state = ensureMode(agent)
              state.value = mode
              return { kind: 'success' }
            },
          }),
        'rd-workflow.mode-command',
      )

      commandCtx.effect(
        () => commandCtx.commands.register({
          name: 'workflow',
          description: 'Workflow pipeline: advance, pause, resume, rollback <phase>, or status',
          handler: ({ agent, rawInput }) => {
            const [verb = 'status', phase] = rawInput.trim().split(/\s+/u)
            let state = currentState.get(agent) ?? newState()
            if (verb === 'pause' || verb === 'resume') {
              state = reduceWorkflow(state, { action: verb })
            } else if (verb === 'advance') {
              state = reduceWorkflow(state, { action: 'advance' })
            } else if (verb === 'rollback') {
              const index = state.phases.findIndex(item => item.id === phase)
              if (index < 0) return { kind: 'error', text: '用法：/workflow rollback <phase-id>' }
              state = moveTo(state, index)
              agent.inject({
                id: `rd-workflow-rollback-${index}`,
                role: 'user',
                source: { kind: 'user' },
                content: [{ type: 'text', text: `The user rolled the pipeline back to phase "${phase}". Restore the checkpoint recorded for that phase (ask before any destructive reset), confirm the restored state, then continue from there.` }],
              })
            } else if (verb !== 'status') {
              return { kind: 'error', text: '用法：/workflow advance|pause|resume|rollback <phase>|status' }
            }
            currentState.set(agent, state)
            if (verb !== 'status') agent.session.append('rd-workflow/state', { state })
            const current = state.phases[state.current]
            return { kind: 'success', text: `流程：${current.label}（${state.current + 1}/${state.phases.length}）${state.paused ? ' · 已暂停' : ''}` }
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
