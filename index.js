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
const PIPELINE_ACTIONS = ['status', 'start', 'advance', 'goto', 'pause', 'resume', 'checkpoint', 'update', 'artifact', 'choose', 'resolve']

/** How many automatically recorded tool actions one phase keeps. */
const ACTIVITY_LIMIT = 12

/** How many artifacts and feedback items one phase keeps. */
const ARTIFACT_LIMIT = 24
const FEEDBACK_LIMIT = 100

/** How much inline artifact body one record may carry. */
const ARTIFACT_CONTENT_LIMIT = 8000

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

/** One phase record: status, agent-authored narrative, and system activity. */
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
    activity: [],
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
    trail: [{ phase: PHASES[0].id, status: 'current' }],
    finished: false,
    closed: false,
    handoff: '',
    history: [],
  }
}

/**
 * Compact handoff digest written when the pipeline closes. Keeps the goal,
 * decisions, artifacts and open items without dragging the whole transcript
 * into the next goal.
 */
function buildHandoff(state) {
  const done = state.phases.filter(phase => phase.approved === true).length
  const branches = (state.trail ?? []).filter(entry => entry.status === 'abandoned').length
  const lines = ['# 交接摘要', `目标：${state.goal || '（未记录）'}`, `结果：${done}/${state.phases.length} 阶段完成${branches > 0 ? `，${branches} 条历史分支` : ''}`]
  const decisions = state.phases
    .map(phase => ({ phase, summary: (phase.summary ?? '').trim(), gate: (phase.gate ?? '').trim() }))
    .filter(item => item.summary !== '' || item.gate !== '')
    .map(item => `- ${item.phase.label}：${item.summary}${item.gate ? `（通过依据：${item.gate}）` : ''}`)
  if (decisions.length > 0) lines.push('', '## 关键记录', ...decisions)
  const artifacts = state.phases.flatMap(phase => (phase.artifacts ?? []).map(artifact => ({
    phase: phase.label,
    label: artifact.label,
    kind: artifact.kind,
    path: artifact.path ?? '',
  })))
  if (artifacts.length > 0) {
    lines.push('', '## 产物')
    for (const artifact of artifacts.slice(0, 16)) {
      lines.push(`- ${artifact.phase} · ${artifact.label}（${artifact.kind}）${artifact.path ? ` — ${artifact.path}` : ''}`)
    }
  }
  const open = state.phases.reduce((total, phase) => total + (phase.feedback ?? []).filter(item => item.resolved !== true).length, 0)
  if (open > 0) lines.push('', `## 遗留`, `- 未解决意见：${open} 条`)
  return lines.join('\n').slice(0, 4000)
}

/** Compact archive of one workflow, kept for the goal history after a new
 * goal starts. Artifact contents are intentionally not copied; paths/labels and
 * phase records are enough to review what happened. */
function archiveWorkflow(state) {
  return {
    id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    goal: state.goal || '',
    closed: state.closed === true,
    finished: state.finished === true,
    handoff: state.handoff || '',
    archivedAt: new Date().toISOString(),
    phases: (state.phases ?? []).map(phase => ({
      id: phase.id,
      label: phase.label,
      summary: phase.summary,
      plan: phase.plan,
      gate: phase.gate,
      evidence: phase.evidence,
      approved: phase.approved,
      status: phase.status,
      chosen: phase.chosen,
      artifacts: (phase.artifacts ?? []).map(artifact => ({
        id: artifact.id,
        label: artifact.label,
        kind: artifact.kind,
        path: artifact.path ?? '',
        note: artifact.note ?? '',
        content: typeof artifact.content === 'string' ? artifact.content.slice(0, 8000) : undefined,
      })),
      feedback: (phase.feedback ?? []).slice(-20),
      activity: (phase.activity ?? []).slice(-12),
      openFeedback: (phase.feedback ?? []).filter(item => item.resolved !== true).length,
    })),
    trail: (state.trail ?? []).map(entry => ({ phase: entry.phase, status: entry.status })),
  }
}

/** Snapshot of one phase, kept on abandoned trail entries so a branch can be
 * inspected and switched back to after a rollback. */
function snapshotPhase(phase) {
  if (!phase) return undefined
  return {
    summary: phase.summary,
    plan: phase.plan,
    gate: phase.gate,
    evidence: (phase.evidence ?? []).slice(),
    artifacts: (phase.artifacts ?? []).map(artifact => ({ ...artifact })),
    chosen: phase.chosen,
    approved: phase.approved,
    feedback: (phase.feedback ?? []).slice(-10),
  }
}

/** Attach snapshots to trail entries for steps after `cutoff` that are about
 * to be left behind, without changing their status. */
function captureTrail(state, cutoff) {
  return (state.trail ?? []).map(entry => {
    const index = phaseIndex(state, entry.phase)
    if (index <= cutoff || index < 0 || entry.snapshot !== undefined) return entry
    if (entry.status !== 'done' && entry.status !== 'current') return entry
    return { ...entry, snapshot: snapshotPhase(state.phases[index]) }
  })
}

/**
 * Move to one phase. Forward movement closes the previous trail entry as
 * `done`; a rollback marks it `abandoned` so the flow view can draw the branch
 * that was left behind without losing completed history.
 */
function moveTo(state, index, options = {}) {
  const trail = (state.trail ?? []).map(entry => (
    entry.status === 'current' ? { ...entry, status: options.abandon === true ? 'abandoned' : 'done' } : entry
  ))
  trail.push({ phase: state.phases[index].id, status: 'current' })
  while (trail.length > 50) trail.shift()
  return {
    ...state,
    current: index,
    paused: false,
    trail,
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

/** Split a command's raw input into its verb and arguments. */
function commandParts(rawInput) {
  return typeof rawInput === 'string'
    ? rawInput.trim().split(/\s+/u).filter(Boolean)
    : []
}

/** Clamp one percentage coordinate of a selection region. */
function clampPercent(value) {
  return Math.max(0, Math.min(100, Math.round(value * 10) / 10))
}

/** Validate a UI selection region (`x/y/w/h` in percent of the artifact view). */
function normalizeRegion(region) {
  if (typeof region !== 'object' || region === null) return undefined
  const x = Number(region.x)
  const y = Number(region.y)
  const w = Number(region.w)
  const h = Number(region.h)
  if (![x, y, w, h].every(Number.isFinite)) return undefined
  return { x: clampPercent(x), y: clampPercent(y), w: clampPercent(w), h: clampPercent(h) }
}

/** Normalize the evidence list of one phase record. */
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

/** Fields an `artifact` action may set, excluding the identity. */
function artifactFields(item) {
  const patch = {}
  if (typeof item.label === 'string' && item.label.trim() !== '') patch.label = item.label.trim()
  if (typeof item.kind === 'string' && item.kind !== '') patch.kind = item.kind
  if (typeof item.path === 'string') patch.path = item.path
  if (typeof item.note === 'string') patch.note = item.note
  if (typeof item.content === 'string' && item.content.length <= ARTIFACT_CONTENT_LIMIT) patch.content = item.content
  return patch
}

/** Normalize one brand-new artifact declaration. */
function newArtifact(item, id) {
  const fields = artifactFields(item)
  const artifact = { id, label: fields.label ?? '', kind: fields.kind ?? 'note' }
  if (fields.path !== undefined) artifact.path = fields.path
  if (fields.note !== undefined) artifact.note = fields.note
  if (fields.content !== undefined) artifact.content = fields.content
  return artifact
}

/** One tool call reduced to the short line the pane's activity list shows. */
function summarizeToolCall(name, raw) {
  const args = parseToolArguments(raw)
  let detail = ''
  if (args !== null && typeof args === 'object' && !Array.isArray(args)) {
    for (const key of ['path', 'file_path', 'command', 'description', 'pattern', 'url', 'goal', 'query']) {
      if (typeof args[key] === 'string' && args[key].trim() !== '') {
        detail = args[key].trim()
        break
      }
    }
  }
  detail = detail.replace(/\s+/gu, ' ').slice(0, 90)
  return detail === '' ? { tool: name, detail: '' } : { tool: name, detail }
}

/** One pipeline action reduced to the short line the pane's activity list shows. */
function describePipelineAction(action) {
  switch (action.action) {
    case 'start': return `开始：${action.goal ?? ''}`.trim()
    case 'advance': return '推进到下一阶段'
    case 'goto': return `跳到 ${action.phase ?? ''}`
    case 'pause': return '暂停'
    case 'resume': return '继续'
    case 'checkpoint': return `检查点：${action.note ?? ''}`.trim()
    case 'update': {
      const fields = ['summary', 'plan', 'gate'].filter(key => typeof action[key] === 'string')
      if (Array.isArray(action.evidence)) fields.push('evidence')
      return `记录阶段：${fields.join('/')}`
    }
    case 'artifact': {
      const labels = (Array.isArray(action.artifacts) ? action.artifacts : []).map(item => item?.label).filter(Boolean)
      return `产物：${labels.join('、')}`.slice(0, 90)
    }
    case 'choose': return `选定产物：${action.artifact ?? ''}`
    case 'feedback': return `收到意见：${(action.note ?? '').slice(0, 60)}`
    case 'resolve': return `标记意见 #${Number(action.target) + 1} 已解决`
    default: return action.action
  }
}

/** Append one pipeline action to the phase it concerned. */
function recordPipelineActivity(state, action) {
  let index = state.current
  if (action.action === 'advance') index = Math.max(0, state.current - 1)
  else if (typeof action.phase === 'string') {
    const found = phaseIndex(state, action.phase)
    if (found >= 0) index = found
  }
  const phase = state.phases[index]
  if (phase === undefined) return state
  const activity = [...phase.activity, { tool: 'pipeline', detail: describePipelineAction(action) }].slice(-ACTIVITY_LIMIT)
  return { ...state, phases: state.phases.map((item, i) => (i === index ? { ...item, activity } : item)) }
}

/** Append one worked action to the current phase's activity log. */
function recordActivity(state, name, raw) {
  if (state === null || state === undefined) return state
  const index = Math.min(Math.max(state.current, 0), state.phases.length - 1)
  const phase = state.phases[index]
  const activity = [...phase.activity, summarizeToolCall(name, raw)].slice(-ACTIVITY_LIMIT)
  return { ...state, phases: state.phases.map((item, i) => (i === index ? { ...item, activity } : item)) }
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
  if (action === 'start') {
    const history = [...(state?.history ?? [])]
    const next = blankState(args.goal)
    return { ...next, history: history.slice(-20) }
  }
  if (state === null || state === undefined) state = blankState(args.goal)

  if (action === 'advance') {
    if (state.current >= state.phases.length - 1) {
      if (state.closed === true) return state
      if (args.fromUser !== true || typeof args.phase !== 'string') return state
      if (phaseIndex(state, args.phase) !== state.current) return state
      const last = state.phases[state.current]
      if ((last.gate ?? '') === '') return state
      if ((last.feedback ?? []).some(item => item.resolved !== true)) return state
      const phases = state.phases.map((phase, i) => (i === state.current ? { ...phase, approved: true } : phase))
      const completed = { ...state, finished: true, closed: true, phases }
      const handoff = buildHandoff(completed)
      const archived = archiveWorkflow({ ...completed, handoff })
      const history = [...(state.history ?? []), archived].slice(-20)
      return { ...completed, handoff, checkpoint: '', history }
    }
    if (args.fromUser === true && typeof args.phase !== 'string') return state
    if (typeof args.phase === 'string' && phaseIndex(state, args.phase) !== state.current) return state
    const from = state.current
    // A phase without a recorded gate cannot pass, and only the human may
    // approve one; the model advances only an already approved phase.
    if ((state.phases[from]?.gate ?? '') === '') return state
    if ((state.phases[from]?.feedback ?? []).some(item => item.resolved !== true)) return state
    if ((state.phases[from]?.artifacts ?? []).length >= 2 && (state.phases[from]?.chosen ?? '') === '') return state
    if (args.fromUser !== true && state.phases[from]?.approved !== true) return state
    const phases = args.fromUser === true
      ? state.phases.map((phase, i) => (i === from
        ? { ...phase, approved: true, ...(typeof args.choose === 'string' ? { chosen: args.choose } : {}) }
        : phase))
      : state.phases
    return moveTo({ ...state, phases }, from + 1)
  }
  if (action === 'goto') {
    const index = phaseIndex(state, args.phase)
    if (index < 0 || index === state.current) return state
    if (args.fromUser !== true && index > state.current) return state
    if (args.fromUser === true && index > state.current) return state
    const trail = captureTrail(state, index)
    const phases = args.fromUser === true
      ? state.phases.map((phase, i) => {
        if (i === index) return { ...phase, approved: false }
        if (i > index) {
          return { ...phase, approved: false, gate: '', summary: '', plan: '', evidence: [] }
        }
        return phase
      })
      : state.phases
    return moveTo({ ...state, trail, phases }, index, { abandon: args.fromUser === true })
  }
  if (action === 'switch') {
    if (args.fromUser !== true) return state
    const index = Number(args.index)
    const entry = state.trail?.[index]
    if (!entry || entry.snapshot === undefined) return state
    const target = phaseIndex(state, entry.phase)
    if (target < 0) return state
    const captured = captureTrail(state, target)
      .map((item, i) => {
        if (i === index) return null // the restored branch becomes the new current marker
        const pi = phaseIndex(state, item.phase)
        if (item.status === 'current' || (pi >= target && item.status !== 'abandoned' && pi >= 0)) {
          return { ...item, status: 'abandoned', snapshot: item.snapshot ?? snapshotPhase(state.phases[pi]) }
        }
        return item
      })
      .filter(Boolean)
    const trail = [...captured, { phase: entry.phase, status: 'current' }]
    while (trail.length > 50) trail.shift()
    const phases = state.phases.map((phase, i) => {
      if (i === target) return { ...phase, ...entry.snapshot, approved: false, status: 'current' }
      if (i > target) return { ...phase, approved: false, gate: '', summary: '', plan: '', evidence: [], status: 'pending' }
      return { ...phase, status: 'done' }
    })
    return { ...state, current: target, paused: false, trail, phases }
  }
  if (action === 'history') return state
  if (action === 'goal') {
    const text = typeof args.goal === 'string' ? args.goal.trim() : ''
    if (args.fromUser !== true || text === '') return state
    return { ...state, goal: text.slice(0, 200) }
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
    const additions = []
    const patches = []
    for (const item of Array.isArray(args.artifacts) ? args.artifacts : []) {
      if (typeof item !== 'object' || item === null) continue
      const id = typeof item.id === 'string' ? item.id : ''
      if (id !== '' && phase.artifacts.some(artifact => artifact.id === id)) {
        const patch = artifactFields(item)
        if (Object.keys(patch).length > 0) patches.push({ id, patch })
        continue
      }
      const artifact = newArtifact(item, `a${phase.artifacts.length + additions.length + 1}`)
      if (artifact.label !== '') additions.push(artifact)
    }
    if (additions.length === 0 && patches.length === 0) return state
    const merged = phase.artifacts.map(artifact => {
      const hit = patches.find(entry => entry.id === artifact.id)
      return hit === undefined ? artifact : { ...artifact, ...hit.patch }
    })
    return replace({ artifacts: [...merged, ...additions].slice(-ARTIFACT_LIMIT) })
  }
  if (action === 'choose') {
    if (!phase.artifacts.some(artifact => artifact.id === args.artifact)) return state
    return phase.chosen === args.artifact ? state : replace({ chosen: args.artifact })
  }
  if (action === 'feedback') {
    const text = typeof args.note === 'string' ? args.note.trim() : ''
    if (text === '') return state
    const reopen = phase.approved === true ? { approved: false } : {}
    const chosen = typeof args.choose === 'string' && phase.artifacts.some(artifact => artifact.id === args.choose) ? { chosen: args.choose } : {}
    if (index !== state.current && args.fromUser === true) {
      // Reviewing a step behind the current one reopens it: the branch after it
      // is abandoned and the step must pass the gate again.
      const trail = captureTrail(state, index)
      const phases = state.phases.map((item, i) => i === index
        ? { ...item, approved: false }
        : i > index ? { ...item, approved: false, gate: '', summary: '', plan: '', evidence: [] } : item)
      const entryReopen = { text, source: 'user', resolved: false }
      if (typeof args.thread === 'string' && args.thread.trim() !== '') entryReopen.thread = args.thread.trim().slice(0, 64)
      if (typeof args.artifact === 'string' && args.artifact !== '') entryReopen.artifact = args.artifact
      if (typeof args.quote === 'string' && args.quote.trim() !== '') entryReopen.quote = args.quote.trim().slice(0, 500)
      const regionReopen = normalizeRegion(args.region)
      if (regionReopen !== undefined) entryReopen.region = regionReopen
      const base = { ...state, phases }
      return moveTo({ ...base, trail, phases: base.phases.map((item, i) => i === index ? { ...item, feedback: [...item.feedback, entryReopen].slice(-FEEDBACK_LIMIT), ...chosen } : item) }, index, { abandon: true })
    }
    const entry = { text, source: args.fromUser === true ? 'user' : 'agent', resolved: false }
    if (typeof args.thread === 'string' && args.thread.trim() !== '') entry.thread = args.thread.trim().slice(0, 64)
    if (typeof args.artifact === 'string' && args.artifact !== '') entry.artifact = args.artifact
    const choose = typeof args.choose === 'string' && phase.artifacts.some(a => a.id === args.choose) ? { chosen: args.choose } : {}
    if (typeof args.quote === 'string' && args.quote.trim() !== '') entry.quote = args.quote.trim().slice(0, 500)
    const region = normalizeRegion(args.region)
    if (region !== undefined) entry.region = region
    return replace({ feedback: [...phase.feedback, entry].slice(-FEEDBACK_LIMIT), ...reopen, ...choose })
  }
  if (action === 'resolve') {
    const target = Number(args.target)
    if (!Number.isInteger(target) || target < 0 || target >= phase.feedback.length) return state
    if (phase.feedback[target].resolved === true) return state
    return replace({ feedback: phase.feedback.map((item, i) => (i === target ? { ...item, resolved: true } : item)) })
  }
  return state
}

/** Validate one `pipeline` tool argument object before it may change the pipeline. */
function normalizePipelineAction(args) {
  if (typeof args !== 'object' || args === null || Array.isArray(args)) return undefined
  const { action } = args
  if (!PIPELINE_ACTIONS.includes(action)) return undefined
  if (action === 'goto' && !PHASES.some(phase => phase.id === args.phase)) return undefined
  if (action === 'update' && !['summary', 'plan', 'gate', 'evidence'].some(key => key in args)) return undefined
  if (action === 'artifact' && !Array.isArray(args.artifacts)) return undefined
  if (action === 'choose' && typeof args.artifact !== 'string') return undefined
  if (action === 'resolve' && !Number.isInteger(Number(args.target))) return undefined
  const normalized = { action }
  for (const key of ['goal', 'phase', 'note', 'summary', 'plan', 'gate', 'artifact', 'quote']) {
    if (typeof args[key] === 'string') normalized[key] = args[key]
  }
  if (Number.isInteger(Number(args.target))) normalized.target = Number(args.target)
  if (Array.isArray(args.evidence)) normalized.evidence = args.evidence
  if (Array.isArray(args.artifacts)) normalized.artifacts = args.artifacts
  return normalized
}

/**
 * Map one `/workflow` command line onto the same action vocabulary as the
 * tool. The pane's structured feedback is JSON after the verb; a human typing
 * plain text still works.
 */
function commandToAction(rawInput) {
  const [verb, ...rest] = commandParts(rawInput)
  if (verb === undefined || verb === 'status') return { action: 'status' }
  if (verb === 'start') return { action: 'start', goal: rest.join(' '), fromUser: true }
  if (verb === 'advance') return { action: 'advance', phase: rest[0], choose: rest[1], fromUser: true }
  if (verb === 'pause' || verb === 'resume') return { action: verb, fromUser: true }
  if (verb === 'history') return { action: 'history', fromUser: true }
  if (verb === 'goal') return { action: 'goal', goal: rest.join(' '), fromUser: true }
  if (verb === 'rollback') return { action: 'goto', phase: rest[0], fromUser: true }
  if (verb === 'switch') return { action: 'switch', index: Number(rest[0]), branchPhase: rest[1], fromUser: true }
  if (verb === 'resolve') return { action: 'resolve', target: Number(rest[0]), phase: rest[1], fromUser: true }
  if (verb === 'choose') return { action: 'choose', phase: rest.length > 1 ? rest[0] : undefined, artifact: rest.length > 1 ? rest[1] : rest[0], fromUser: true }
  if (verb === 'feedback') {
    const raw = typeof rawInput === 'string' ? rawInput.trim() : ''
    // Keep the JSON payload byte-for-byte: joining split parts would flatten
    // intentional runs of spaces inside a user's comment.
    const body = raw.replace(/^feedback\s*/u, '')
    if (body.startsWith('{')) {
      try {
        const parsed = JSON.parse(body)
        if (parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return {
            action: 'feedback',
            phase: typeof parsed.phase === 'string' ? parsed.phase : undefined,
            note: typeof parsed.text === 'string' ? parsed.text : '',
            artifact: typeof parsed.artifact === 'string' ? parsed.artifact : undefined,
            thread: typeof parsed.thread === 'string' ? parsed.thread : undefined,
            quote: typeof parsed.quote === 'string' ? parsed.quote : undefined,
            region: parsed.region,
            choose: typeof parsed.choose === 'string' ? parsed.choose : undefined,
            fromUser: true,
          }
        }
      } catch {
        // Fall through to the plain-text grammar.
      }
    }
    return { action: 'feedback', phase: rest[0], note: body.replace(/^\S*\s*/u, ''), fromUser: true }
  }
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
 * — the model's `pipeline` tool calls, the human's `/workflow` command records,
 * and the other tools each phase actually used — never from a plugin-owned
 * event type, so a session keeps reopening after removal or a DSH upgrade.
 */
function foldPipeline(state, event) {
  const data = event?.data
  if (event?.type === 'tool/call' && typeof data?.name === 'string') {
    if (data.name === PIPELINE_TOOL) {
      const action = normalizePipelineAction(parseToolArguments(data.arguments))
      if (action === undefined) return state
      const next = reduceWorkflow(state, action)
      return next === state ? state : recordPipelineActivity(next, action)
    }
    return recordActivity(state, data.name, data.arguments)
  }
  if (event?.type === 'command/run' && data?.name === PIPELINE_COMMAND) {
    const action = commandToAction(data.args)
    if (action === undefined) return state
    const next = reduceWorkflow(state, action)
    return next === state ? state : recordPipelineActivity(next, action)
  }
  return state
}

/** JSON Schema for the tool's canonical value: the whole pipeline plus records. */
function pipelineValueSchema() {
  const strings = { type: 'array', items: { type: 'string' } }
  return {
    type: 'object',
    additionalProperties: false,
    required: ['started', 'goal', 'current', 'total', 'phase', 'paused', 'checkpoint', 'approved', 'trail', 'phases'],
    properties: {
      started: { type: 'boolean' },
      goal: { type: 'string' },
      current: { type: 'integer' },
      total: { type: 'integer' },
      phase: { type: 'string' },
      paused: { type: 'boolean' },
      checkpoint: { type: 'string' },
      finished: { type: 'boolean' },
      closed: { type: 'boolean' },
      handoff: { type: 'string' },
      history: { type: 'array', items: { type: 'object' } },
      approved: { type: 'boolean' },
      trail: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['phase', 'status'],
          properties: { phase: { type: 'string' }, status: { type: 'string' }, snapshot: { type: 'object' } },
        },
      },
      phases: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['id', 'label', 'status', 'summary', 'plan', 'gate', 'approved', 'chosen', 'evidence', 'artifacts', 'feedback', 'activity'],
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
            feedback: {
              type: 'array',
              items: {
                type: 'object',
                additionalProperties: false,
                required: ['text', 'source', 'resolved', 'quote', 'artifact'],
                properties: {
                  text: { type: 'string' },
                  source: { type: 'string' },
                  resolved: { type: 'boolean' },
                  quote: { type: 'string' },
                  artifact: { type: 'string' },
                  thread: { type: 'string' },
                  region: {
                    type: 'object',
                    additionalProperties: false,
                    required: ['x', 'y', 'w', 'h'],
                    properties: { x: { type: 'number' }, y: { type: 'number' }, w: { type: 'number' }, h: { type: 'number' } },
                  },
                },
              },
            },
            activity: {
              type: 'array',
              items: {
                type: 'object',
                additionalProperties: false,
                required: ['tool', 'detail'],
                properties: { tool: { type: 'string' }, detail: { type: 'string' } },
              },
            },
            artifacts: {
              type: 'array',
              items: {
                type: 'object',
                additionalProperties: false,
                required: ['id', 'label', 'kind', 'path', 'note', 'contentLength'],
                properties: {
                  id: { type: 'string' },
                  label: { type: 'string' },
                  kind: { type: 'string' },
                  path: { type: 'string' },
                  note: { type: 'string' },
                  contentLength: { type: 'integer' },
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
    finished: state?.finished === true,
    closed: state?.closed === true,
    handoff: typeof state?.handoff === 'string' ? state.handoff : '',
    history: Array.isArray(state?.history) ? state.history : [],
    approved: phases[current]?.approved === true,
    trail: (() => {
      const mapped = (state?.trail ?? [{ phase: PHASES[0].id, status: 'current' }]).map(entry => ({ phase: entry.phase, status: entry.status, ...(entry.snapshot !== undefined ? { snapshot: entry.snapshot } : {}) }))
      const currentEntry = [...mapped].reverse().find(entry => entry.status === 'current')
      if (currentEntry === undefined || mapped[mapped.length - 1] === currentEntry) return mapped
      // Older builds could leave the current marker before a later abandoned
      // entry; keep the marker at the end so the route slice stays coherent.
      return [...mapped.filter(entry => entry !== currentEntry), currentEntry]
    })(),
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
      feedback: phase.feedback.map((item, index) => ({
        text: `#${index + 1} ${item.text}`,
        source: item.source,
        resolved: item.resolved === true,
        quote: item.quote ?? '',
        artifact: item.artifact ?? '',
        ...(item.region === undefined ? {} : { region: item.region }),
      })),
      activity: phase.activity.map(item => ({ tool: item.tool, detail: item.detail })),
      artifacts: phase.artifacts.map(item => ({
        id: item.id,
        label: item.label,
        kind: item.kind,
        path: item.path ?? '',
        note: item.note ?? '',
        contentLength: (item.content ?? '').length,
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
    if (phase.artifacts.length > 0) details.push(`artifacts: ${phase.artifacts.map(item => `${item.id}=${item.label}(${item.kind})`).join(', ')}`)
    if (phase.feedback.length > 0) {
      details.push(`feedback: ${phase.feedback.map(item => {
        const where = item.quote ? ` [quote: ${item.quote}]` : item.region ? ` [region: x=${item.region.x}% y=${item.region.y}% w=${item.region.w}% h=${item.region.h}%]` : ''
        return `${item.resolved ? 'resolved ' : ''}${item.text}${where}`
      }).join(' | ')}`)
    }
    if (phase.activity.length > 0) details.push(`activity: ${phase.activity.map(item => item.detail === '' ? item.tool : `${item.tool}(${item.detail})`).join(', ')}`)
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
  content: z.string().optional(),
})

/** Zod schema for one feedback record. */
const feedbackSchema = z.object({
  text: z.string(),
  source: z.string(),
  resolved: z.boolean(),
  artifact: z.string().optional(),
  quote: z.string().optional(),
  thread: z.string().optional(),
  region: z.object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() }).optional(),
})

/** Zod schema for one activity record. */
const activitySchema = z.object({ tool: z.string(), detail: z.string() })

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
  feedback: z.array(feedbackSchema),
  activity: z.array(activitySchema),
})

/** Zod schema for the projection state and its client view. */
const workflowStateSchema = z.object({
  goal: z.string(),
  phases: z.array(phaseSchema),
  current: z.number().int().nonnegative(),
  paused: z.boolean(),
  checkpoint: z.string(),
  finished: z.boolean().optional(),
  closed: z.boolean().optional(),
  handoff: z.string().optional(),
  history: z.array(z.any()).optional(),
  trail: z.array(z.object({ phase: z.string(), status: z.enum(['current', 'done', 'abandoned']), snapshot: z.any().optional() })),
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
          text: () => `\n\nMode: ${state.value}. If the user's request is a single small change (edit copy, fix one bug, inspect a file) do not start the pipeline: say it does not need the workflow and do it directly. Start the flow only for multi-phase work or when the user explicitly asks for it. After a closed workflow, suggest direct execution for simple follow-ups. When a workflow is active but the user sends a plain paragraph without a /workflow start command, classify it: if it describes a multi-step outcome, propose creating a goal around that paragraph and show the exact start command; if it is a quick single-step task, do it directly (light mode) and keep the summary short so context compaction can drop details.`,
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
        stateVersion: 9,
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
                description: 'Phase output (action=artifact): designs, documents, or files the user reviews. Re-send an existing id to update that artifact instead of adding one.',
                items: {
                  type: 'object',
                  additionalProperties: false,
                  required: ['label'],
                  properties: {
                    id: { type: 'string', description: 'Existing artifact id to update; omit to add a new one.' },
                    label: { type: 'string' },
                    kind: { type: 'string', description: 'html | markdown | text | image | file | note' },
                    path: { type: 'string', description: 'Workspace path the artifact refers to.' },
                    note: { type: 'string' },
                    content: { type: 'string', description: 'Inline body for the pane: HTML for an interactive design, or markdown/text the user selects passages from. Keep it under 20000 chars.' },
                  },
                },
              },
              artifact: { type: 'string', description: 'Artifact id (action=choose) the user selected.' },
              quote: { type: 'string', description: 'Selected passage (action=feedback) the user wants changed.' },
              target: { type: 'integer', description: 'Feedback index to mark resolved (action=resolve).' },
            },
          },
          output: {
            schema: pipelineValueSchema(),
            render: (_args, value) => [{ type: 'text', text: renderPipelineValue(value) }],
          },
          async execute(args, exec) {
            if (Array.isArray(args?.artifacts)) {
              for (const item of args.artifacts) {
                if (typeof item?.content === 'string' && item.content.length > ARTIFACT_CONTENT_LIMIT) {
                  throw new Error(`artifact content is limited to ${ARTIFACT_CONTENT_LIMIT} chars; store the page on disk and pass its path instead`)
                }
              }
            }
            if (normalizePipelineAction(args) === undefined) {
              throw new Error(`pipeline: invalid arguments; action must be one of ${PIPELINE_ACTIONS.join(', ')}`)
            }
            const agent = exec.agent
            if (agent === undefined) throw new Error('pipeline requires an owning agent session')
            if (args?.action === 'resolve') {
              const current = await readState(agent.session)
              const index = typeof args.phase === 'string' ? phaseIndex(current ?? blankState(), args.phase) : (current?.current ?? 0)
              const items = current?.phases?.[index]?.feedback ?? []
              if (!Number.isInteger(args.target) || args.target < 0 || args.target >= items.length) {
                throw new Error('pipeline: resolve target is not an existing feedback index for that phase')
              }
            }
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
          description: 'Workflow pipeline: status, advance, pause, resume, rollback <phase>, switch <branch-index>, resolve <index>, history, goal <text>, start <goal>, feedback <phase> <note>, or choose <artifact-id>',
          input: { hint: '[status|advance|pause|resume|rollback <phase>|switch <branch-index>|start <goal>|feedback <phase> <note>|choose <artifact-id>]' },
          handler: async (invocation) => {
            const action = commandToAction(invocation.rawInput)
            const usage = '用法：/workflow status|advance <phase>|pause|resume|rollback <phase>|switch <分支序号>|resolve <意见序号> [phase]|history|goal <目标>|start <goal>|feedback <phase> <意见>|choose <artifact-id>'
            if (action === undefined) return { kind: 'error', text: usage }
            if (action.action === 'goto' && !PHASES.some(item => item.id === action.phase)) {
              return { kind: 'error', text: '用法：/workflow rollback <phase-id>（phase-id 见 /workflow status）' }
            }
            // `command/run` is appended before the handler, so this read
            // already reflects the command; the handler only narrates it.
            const state = await readState(invocation.agent.session)
            if (action.action === 'goal') {
              return { kind: 'success', text: `目标已更新：${state?.goal ?? ''}` }
            }
            if (action.action === 'history') {
              const items = state?.history ?? []
              if (items.length === 0) return { kind: 'success', text: '还没有已完成的目标记录；完成一次流程后会自动归档。' }
              const lines = items.map((item, index) => `${index + 1}. ${item.goal || '（未命名目标）'} · ${item.closed ? '已完成' : '未完成'} · ${item.archivedAt?.slice(0, 10) ?? ''}`)
              return { kind: 'success', text: `目标历史（${items.length}）\n${lines.join('\n')}` }
            }
            if (action.action === 'resolve') {
              const target = state?.phases?.[state.current]
              if (!Number.isInteger(action.target) || action.target < 0 || action.target >= (target?.feedback?.length ?? 0)) {
                return { kind: 'error', text: '用法：/workflow resolve <意见序号>（序号见讨论线程/意见列表）' }
              }
              return { kind: 'success', text: `已标记「${target.label}」的第 ${action.target + 1} 条意见为已解决。` }
            }
            if (action.action === 'switch') {
              const index = Number(action.index)
              if (!Number.isInteger(index)) {
                return { kind: 'error', text: '用法：/workflow switch <分支序号> <phase-id>（序号见流程路线里的分支站点）' }
              }
              // The reducer already folded this command, so validate by outcome:
              // a successful switch ends with the requested phase current.
              if (typeof action.branchPhase === 'string' && action.branchPhase !== '' && state?.phases?.[state.current]?.id !== action.branchPhase) {
                return { kind: 'error', text: '这个分支没有可恢复的快照（只有回退/重开时放弃的分支会保留快照）。' }
              }
            }
            const current = state?.phases?.[state.current]
            const position = `（${(state?.current ?? 0) + 1}/${PHASES.length}）`
            const suffix = state?.paused ? ' · 已暂停' : ''
            const goal = state?.goal ? `\n目标：${state.goal}` : ''
            if (action.action === 'feedback') {
              const fbIndex = typeof action.phase === 'string' ? phaseIndex(state ?? blankState(), action.phase) : (state?.current ?? 0)
              const target = state?.phases?.[fbIndex] ?? state?.phases?.[state?.current ?? 0]
              const scope = action.quote ? '（针对选中段落）' : action.region ? '（针对框选区域）' : ''
              return { kind: 'success', text: `已记录修改意见（${target?.label ?? action.phase}）${scope}${suffix}\n下一步：让 agent 只改这一步的产物，改完你确认后再 /workflow advance。` }
            }
            if (action.action === 'choose') {
              const chooseIndex = typeof action.phase === 'string' ? phaseIndex(state ?? blankState(), action.phase) : (state?.current ?? 0)
              const target = state?.phases?.[chooseIndex]
              const chosen = target?.artifacts?.find(item => item.id === action.artifact)
              if (!chosen) return { kind: 'error', text: `「${target?.label ?? action.phase}」没有产物 ${action.artifact}` }
              return { kind: 'success', text: `已在「${target.label}」选择：${chosen.label}` }
            }
            if (action.action === 'advance') {
              // `command/run` is logged before the handler, so `state` already
              // reflects the attempt: a confirmed phase names itself here and
              // the fold only moved when its gate existed.
              const target = typeof action.phase === 'string' ? phaseIndex(state ?? blankState(), action.phase) : -1
              if (target < 0) {
                return { kind: 'error', text: '用法：/workflow advance <phase-id>（phase-id 见 /workflow status）' }
              }
              const finished = state?.finished === true && target === state.current && state?.phases?.[target]?.approved === true
              if (finished) {
                return { kind: 'success', text: `流程已完成：「${state.phases[target].label}」已确认，七个阶段全部通过。` }
              }
              const moved = target >= 0 && state?.phases?.[target]?.approved === true && state.current !== target
              if (target >= 0 && !moved) {
                if (state?.current !== target) {
                  return { kind: 'error', text: '只能确认当前阶段；这条命令指向的不是当前阶段，未做改动。' }
                }
                if ((state?.phases?.[target]?.feedback ?? []).some(item => item.resolved !== true)) {
                  return { kind: 'error', text: '这一阶段还有未解决的修改意见；先处理完并让它标记为已解决，再确认。' }
                }
                return { kind: 'error', text: '这一阶段还没有记录「为什么能过」（gate），或已经确认过。先让 agent 用 pipeline update 补上 gate，再确认。' }
              }
            }
            if (action.action === 'switch') {
              return { kind: 'success', text: `已切换到「${current?.label ?? ''}」分支${position}${suffix}${goal}\n该分支的产物与记录已恢复为当前；后续步骤需要重新确认。` }
            }
            if (action.action === 'status') {
              const lines = (state?.phases ?? blankState().phases).map(item => {
                const details = [item.id, item.label, item.status]
                if (item.approved) details.push('approved')
                if (item.summary) details.push(`summary=${item.summary}`)
                if (item.gate) details.push(`gate=${item.gate}`)
                if (item.artifacts.length > 0) details.push(`artifacts=${item.artifacts.map(a => `${a.id}:${a.label}(${a.kind})`).join(',')}`)
                if (item.feedback.length > 0) details.push(`feedback=${item.feedback.filter(f => f.resolved !== true).length}/${item.feedback.length} open`)
                if (item.activity.length > 0) details.push(`activity=${item.activity.length}`)
                return details.join(' | ')
              })
              return { kind: 'success', text: `流程${position}${suffix}\n${lines.join('\n')}${goal}` }
            }
            if (action.action === 'advance') {
              if (typeof action.phase !== 'string') {
                return { kind: 'error', text: '用法：/workflow advance <phase-id>（确认当前阶段；phase-id 见 /workflow status）' }
              }
              const confirmed = state?.phases?.[phaseIndex(state ?? blankState(), action.phase)]
              return { kind: 'success', text: `已确认「${confirmed?.label ?? action.phase}」，进入「${current?.label ?? ''}」${position}${goal}` }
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
