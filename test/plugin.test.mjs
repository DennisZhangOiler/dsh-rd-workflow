import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { apply, inject, name } from '../index.js'

const root = new URL('..', import.meta.url)
const read = (path) => readFileSync(new URL(path, root), 'utf8')
const PROMPT = read('prompt.md')
const SKILL_FILES = [
  'rd-workflow.md',
  'rd-workflow-contract.md',
  'rd-workflow-delivery.md',
  'rd-workflow-research.md',
  'rd-workflow-research-review.md',
  'rd-workflow-program.md',
  'rd-workflow-project-docs.md',
  'rd-workflow-ui-rubric.md',
  'rd-workflow-pipeline.md',
  'rd-workflow-roles.md',
]
const SKILL_NAMES = SKILL_FILES.map(file => file.replace(/\.md$/u, ''))

function mount() {
  const sections = []
  const skills = []
  const effects = []
  const ctx = {
    systemPrompt: {
      section(section) {
        sections.push(section)
        return () => {}
      },
    },
    skills: {
      register(skill) {
        skills.push(skill)
        return () => {}
      },
    },
    effect(fn, label) {
      effects.push(label)
      return fn()
    },
  }
  apply(ctx)
  return { sections, skills, effects }
}

test('exports a scoped preset plugin contract', () => {
  assert.equal(name, 'rd-workflow')
  assert.deepEqual(inject, ['systemPrompt', 'skills'])
})

test('registers exactly one stable system-prompt section', () => {
  const { sections } = mount()
  assert.equal(sections.length, 1)
  const [section] = sections
  assert.equal(section.name, 'rd-workflow:contract')
  assert.equal(section.order, 100)
  assert.equal(section.interpolate, false)
  assert.ok(section.text === PROMPT || section.text.startsWith(PROMPT + '\n\nMode: '), 'section should be prompt plus a mode line')
  assert.ok(PROMPT.length >= 6000 && PROMPT.length <= 8000, `prompt is ${PROMPT.length} chars`)
})

test('prompt contains modes, router, phases, and gates', () => {
  assert.match(PROMPT, /Light[\s\S]*Standard[\s\S]*Deep/u)
  for (const marker of [
    'Router, docs, safety', 'objective changed', 'AC-1..n', 'DoD', 'risk tier',
    'high-risk', 'human code/release approval', 'R0', 'R1', 'R2', 'R3', 'R4',
    'R5', 'R6', 'R7', 'plan review', 'CLAIMS.md', 'measured-here',
    'rd-workflow-research-review', 'UI design', 'UI behavior', 'No UI',
    'mobile', 'a11y', 'per-area floors', 'total >=85', 'total >=80',
    'provider/consumer contract tests', 'isolate ports', 'protected branches',
    'red checks', 'No fabricated evidence', 'Use `subagent`', 'disjoint scopes',
    'WORKFLOW-STATE.md', 'schedule_create', 'create_goal', '`pipeline` tool',
  ]) assert.ok(PROMPT.includes(marker), `prompt is missing: ${marker}`)
})

test('registers the nine playbooks', () => {
  const { skills } = mount()
  assert.deepEqual(skills.map(skill => skill.name), SKILL_NAMES)
  for (const skill of skills) {
    assert.match(skill.name, /^[a-z0-9]+(-[a-z0-9]+)*$/)
    assert.ok(skill.description.length > 20)
    assert.ok(skill.whenToUse.length > 20)
    assert.equal(skill.source, 'bundled')
    assert.equal(skill.resourceBase.kind, 'directory')
    assert.ok(skill.content.length > 1000)
    const limit = ['rd-workflow', 'rd-workflow-contract', 'rd-workflow-delivery', 'rd-workflow-research', 'rd-workflow-research-review', 'rd-workflow-program', 'rd-workflow-roles'].includes(skill.name) ? 7800 : 8192
    assert.ok(skill.content.length <= limit, `${skill.name} is ${skill.content.length} chars`)
  }
})

test('skill bodies match their files and cover their required rules', () => {
  const { skills } = mount()
  const bodies = Object.fromEntries(skills.map(skill => [skill.name, skill.content]))
  for (const file of SKILL_FILES) {
    assert.equal(bodies[file.replace(/\.md$/u, '')], readFileSync(new URL(`skills/${file}`, root), 'utf8'))
  }
  assert.match(bodies['rd-workflow'], /Phase 0/u)
  assert.match(bodies['rd-workflow'], /Phase 9/u)
  assert.match(bodies['rd-workflow'], /new feature|new objective/iu)
  assert.match(bodies['rd-workflow'], /Conventions bootstrap/u)
  assert.match(bodies['rd-workflow-research'], /R0/u)
  assert.match(bodies['rd-workflow-research'], /R7/u)
  
  assert.match(bodies['rd-workflow-research'], /experiment/iu)
  assert.match(bodies['rd-workflow-research'], /plan review/iu)
  assert.match(bodies['rd-workflow-research'], /results review/iu)
  assert.match(bodies['rd-workflow-research'], /representative slice/iu)
  assert.match(bodies['rd-workflow-research'], /PASS.*REVISE/u)
  assert.match(bodies['rd-workflow-research'], /PASS.*REVISE/u)
  assert.match(bodies['rd-workflow-research'], /read-only/iu)
  assert.match(bodies['rd-workflow-research-review'], /Plan review/u)
  assert.match(bodies['rd-workflow-research-review'], /Results review/u)
  assert.match(bodies['rd-workflow-research-review'], /floor/iu)
  assert.match(bodies['rd-workflow-research-review'], /P0\/P1/u)
  assert.match(bodies['rd-workflow-research-review'], /supported \/ partial \/ unsupported/u)
  assert.match(bodies['rd-workflow-research-review'], /Forbidden:/u)
  assert.match(bodies['rd-workflow-contract'], /docs\/contracts/u)
  assert.match(bodies['rd-workflow-contract'], /SHA-256/u)
  assert.match(bodies['rd-workflow-contract'], /AC quality|one observable result/iu)
  assert.match(bodies['rd-workflow-delivery'], /REVIEWER RECORD/u)
  assert.match(bodies['rd-workflow-delivery'], /MIGRATION\.md/u)
  assert.match(bodies['rd-workflow-delivery'], /docs\/program/u)
  assert.match(bodies['rd-workflow-ui-rubric'], /floor/iu)
  assert.match(bodies['rd-workflow-research-review'], /CLAIMS\.md/u)
  assert.match(bodies['rd-workflow-program'], /Program orchestration/u)
  assert.match(bodies['rd-workflow-program'], /Frozen UI/u)
  assert.match(bodies['rd-workflow-program'], /module lead/u)
  assert.match(bodies['rd-workflow-project-docs'], /Bootstrap missing conventions/u)
  assert.match(bodies['rd-workflow-project-docs'], /UI policy template/u)
  assert.match(bodies['rd-workflow-project-docs'], /Research policy template/u)
  assert.match(bodies['rd-workflow-ui-rubric'], />= 85/u)
  assert.match(bodies['rd-workflow-ui-rubric'], /No UI/u)
  assert.match(bodies['rd-workflow-roles'], /UI behavior/u)
  assert.match(bodies['rd-workflow-roles'], /Research roles/u)
})

test('contributed text has no machine-specific paths or secrets', () => {
  const texts = [PROMPT, ...SKILL_FILES.map(file => read(`skills/${file}`))]
  for (const text of texts) {
    assert.doesNotMatch(text, /\/home\/|\/Users\/|[A-Za-z]:\\/u)
    assert.doesNotMatch(text, /https?:\/\//u)
    assert.doesNotMatch(text, /\b(?:github|gitlab)\.com\b/u)
    assert.doesNotMatch(text, /\b(?:password|passwd|secret|token)\s*[:=]\s*\S+/iu)
  }
})

function mountPipeline(options = {}) {
  const sections = []
  const skills = []
  const effects = []
  const tools = []
  const commands = []
  const projections = []
  const handle = { stateOf: () => options.state ?? null, dispose: async () => {} }
  const ctx = {
    systemPrompt: {
      section(section) { sections.push(section); return () => {} },
    },
    skills: {
      register(skill) { skills.push(skill); return () => {} },
    },
    effect(fn, label) { effects.push(label); return fn() },
    inject(_deps, callback) {
      callback({
        effect(fn, label) { effects.push(label); return fn() },
        sessionProjections: {
          register(definition) { projections.push(definition); return Promise.resolve(handle) },
        },
        tools: {
          register(definition) { tools.push(definition); return () => {} },
        },
        commands: {
          register(definition) { commands.push(definition); return () => {} },
        },
      })
    },
  }
  apply(ctx)
  return { sections, skills, effects, tools, commands, projections }
}

const toolCall = (args) => ({ type: 'tool/call', data: { name: 'pipeline', arguments: JSON.stringify(args) } })
const commandRun = (args) => ({ type: 'command/run', data: { name: 'workflow', args } })

test('pipeline tool owns a distinct name and the registry contracts', () => {
  const { tools, commands } = mountPipeline()
  const tool = tools.find(item => item.name === 'pipeline')
  assert.ok(tool, 'the pipeline tool must be registered')
  assert.equal(tools.filter(item => item.name === 'workflow').length, 0, 'the DSH workflow tool name is taken')
  assert.equal(tool.parameters.type, 'object')
  assert.deepEqual(tool.parameters.required, ['action'])
  assert.ok(Array.isArray(tool.parameters.properties.action.enum))
  assert.equal(tool.output.schema.type, 'object')
  assert.equal(tool.output.schema.required.includes('phases'), true)
  const [block] = tool.output.render({}, {
    started: true, goal: 'G', current: 0, total: 7, phase: '目标与范围', paused: false, checkpoint: '', phases: [],
  })
  assert.equal(block.type, 'text')
  assert.match(block.text, /Pipeline 1\/7/u)
  const command = commands.find(item => item.name === 'workflow')
  assert.ok(command, 'the /workflow command must be registered')
  assert.match(command.input.hint, /rollback/u)
})

test('the goal command renames the goal without resetting the pipeline', () => {
  const { projections } = mountPipeline()
  const unit = projections[0]
  let state = unit.apply(null, toolCall({ action: 'start', goal: 'Old goal' }))
  state = unit.apply(state, commandRun(' goal New goal'))
  assert.equal(state.goal, 'New goal')
  assert.equal(state.current, 0)
  assert.equal(state.phases.length, 7)
})

test('goal history keeps at most twenty workflows and drops the oldest', () => {
  const { projections } = mountPipeline()
  const unit = projections[0]
  let state = null
  for (let goal = 0; goal < 21; goal += 1) {
    state = unit.apply(state, commandRun(` start goal-${goal}`))
    for (const id of ['goal', 'contract', 'ui', 'build', 'test', 'accept', 'deliver']) {
      state = unit.apply(state, toolCall({ action: 'update', phase: id, gate: `${id}-${goal}` }))
    }
    state = unit.apply(state, toolCall({ action: 'artifact', phase: 'ui', artifacts: [{ label: 'A', kind: 'html', content: '<h1>A</h1>' }, { label: 'B', kind: 'html', content: '<h1>B</h1>' }] }))
    state = unit.apply(state, toolCall({ action: 'choose', phase: 'ui', artifact: 'a1' }))
    for (const id of ['goal', 'contract', 'ui', 'build', 'test', 'accept', 'deliver']) {
      state = unit.apply(state, commandRun(` advance ${id}`))
    }
  }
  assert.equal(state.history.length, 20, 'history is capped at twenty entries')
  assert.equal(state.history[0].goal, 'goal-1', 'the oldest entry is dropped')
  assert.equal(state.history[19].goal, 'goal-20')
})

test('finished workflows are archived and survive a new goal', () => {
  const { projections } = mountPipeline()
  const unit = projections[0]
  let state = unit.apply(null, toolCall({ action: 'start', goal: 'First goal' }))
  for (const id of ['goal', 'contract', 'ui', 'build', 'test', 'accept', 'deliver']) {
    state = unit.apply(state, toolCall({ action: 'update', phase: id, gate: `${id} gate`, summary: `${id} summary` }))
  }
  for (const id of ['goal', 'contract', 'ui', 'build', 'test', 'accept', 'deliver']) {
    state = unit.apply(state, commandRun(` advance ${id}`))
  }
  assert.equal(state.closed, true)
  assert.equal(state.history.length, 1, 'the completed workflow is archived')
  assert.equal(state.history[0].goal, 'First goal')
  assert.equal(state.history[0].closed, true)
  const next = unit.apply(state, commandRun(' start Second goal'))
  assert.equal(next.goal, 'Second goal')
  assert.equal(next.current, 0)
  assert.equal(next.history.length, 1, 'history survives starting a new goal')
  assert.equal(next.history[0].goal, 'First goal')
})

test('gates, approvals, pause and invalid inputs are enforced', () => {
  const { projections } = mountPipeline()
  const unit = projections[0]
  let state = unit.apply(null, toolCall({ action: 'start', goal: 'Guards' }))
  assert.equal(unit.apply(state, commandRun(' advance goal')), state, 'no gate means no confirmation')
  state = unit.apply(state, toolCall({ action: 'update', phase: 'goal', gate: 'scope' }))
  const skipped = unit.apply(state, toolCall({ action: 'advance', phase: 'contract' }))
  assert.equal(skipped.current, 0, 'the model cannot skip the current phase')
  assert.equal(unit.apply(state, commandRun(' advance contract')), state, 'the human cannot confirm a non-current phase')
  const paused = unit.apply(state, commandRun(' pause'))
  assert.equal(paused.paused, true)
  assert.equal(unit.apply(paused, commandRun(' resume')).paused, false)
  const approved = unit.apply(state, commandRun(' advance goal'))
  assert.equal(approved.current, 1)
  assert.equal(approved.phases[0].approved, true)
  assert.equal(unit.apply(approved, toolCall({ action: 'choose', phase: 'contract', artifact: 'nope' })), approved, 'unknown artifacts are ignored')
  assert.equal(unit.apply(approved, commandRun(' resolve 99')), approved, 'unknown feedback indices are ignored')
  const restarted = unit.apply(approved, toolCall({ action: 'start', goal: 'Fresh' }))
  assert.equal(restarted.current, 0)
  assert.equal(restarted.goal, 'Fresh')
})

test('threaded feedback keeps the thread id and artifact', () => {
  const { projections } = mountPipeline()
  const unit = projections[0]
  let state = unit.apply(null, toolCall({ action: 'start', goal: 'Threads' }))
  state = unit.apply(state, toolCall({ action: 'artifact', phase: 'ui', artifacts: [{ label: 'A', kind: 'html', content: '<h1>A</h1>' }] }))
  state = unit.apply(state, commandRun(` feedback ${JSON.stringify({ phase: 'ui', text: 'first', artifact: 'a1', thread: 't-1' })}`))
  state = unit.apply(state, commandRun(` feedback ${JSON.stringify({ phase: 'ui', text: 'second', artifact: 'a1', thread: 't-1' })}`))
  const ui = state.phases[2]
  assert.equal(ui.feedback.length, 2)
  assert.deepEqual(ui.feedback.map(item => item.thread), ['t-1', 't-1'])
  assert.deepEqual(ui.feedback.map(item => item.artifact), ['a1', 'a1'])
  assert.deepEqual(ui.feedback.map(item => item.text), ['first', 'second'])
})

test('every phase can be confirmed once a gate is recorded', () => {
  const { projections } = mountPipeline()
  const unit = projections[0]
  let state = unit.apply(null, toolCall({ action: 'start', goal: 'Full run' }))
  for (const id of ['goal', 'contract', 'ui', 'build', 'test', 'accept', 'deliver']) {
    state = unit.apply(state, toolCall({ action: 'update', phase: id, gate: `${id} gate`, summary: `${id} summary` }))
  }
  state = unit.apply(state, toolCall({ action: 'artifact', phase: 'ui', artifacts: [{ label: 'A', kind: 'html', content: '<h1>A</h1>' }, { label: 'B', kind: 'html', content: '<h1>B</h1>' }] }))
  state = unit.apply(state, toolCall({ action: 'choose', phase: 'ui', artifact: 'a1' }))
  for (let step = 0; step < 7; step += 1) {
    const id = ['goal', 'contract', 'ui', 'build', 'test', 'accept', 'deliver'][step]
    state = unit.apply(state, commandRun(` advance ${id}`))
    assert.equal(state.current, step + 1 < 7 ? step + 1 : 6, `advance from ${id}`)
    if (step < 6) assert.equal(state.phases[step].approved, true, `${id} is approved before the move`)
  }
  assert.deepEqual(state.phases.map(phase => phase.approved), [true, true, true, true, true, true, true])
  assert.equal(state.current, 6)
  assert.equal(state.finished, true, 'confirming the last phase completes the pipeline')
  assert.equal(state.closed, true, 'the workflow closes on completion')
  assert.match(state.handoff, /交接摘要/u)
})

test('rollback keeps a branch snapshot and switch restores it', () => {
  const { projections } = mountPipeline()
  const unit = projections[0]
  let state = unit.apply(null, toolCall({ action: 'start', goal: 'Branch switch' }))
  state = unit.apply(state, toolCall({ action: 'update', phase: 'goal', gate: 'scope', summary: 'goal-summary' }))
  state = unit.apply(state, commandRun(' advance goal'))
  state = unit.apply(state, toolCall({ action: 'update', phase: 'contract', gate: 'contract-gate', summary: 'contract-summary' }))
  state = unit.apply(state, toolCall({ action: 'artifact', phase: 'contract', artifacts: [{ label: '契约 A', kind: 'markdown', content: '# AC' }] }))
  state = unit.apply(state, commandRun(' rollback goal'))
  const branchIndex = state.trail.findIndex(entry => entry.phase === 'contract' && entry.status === 'abandoned')
  assert.ok(branchIndex >= 0, 'rollback leaves an abandoned branch entry')
  assert.ok(state.trail[branchIndex].snapshot, 'the abandoned entry keeps a snapshot')
  assert.equal(state.phases[1].summary, '', 'rolling back clears the live step')
  assert.equal(unit.apply(state, commandRun(' switch 99')), state, 'unknown branch indices are ignored')
  const switched = unit.apply(state, commandRun(` switch ${branchIndex}`))
  assert.equal(switched.current, 1)
  assert.equal(switched.phases[1].summary, 'contract-summary')
  assert.equal(switched.phases[1].gate, 'contract-gate')
  assert.equal(switched.phases[1].artifacts[0].name ?? switched.phases[1].artifacts[0].label, '契约 A')
  assert.equal(switched.trail[switched.trail.length - 1].status, 'current')
  assert.equal(switched.trail[switched.trail.length - 1].phase, 'contract', 'the switched branch is the open marker at the end')
  const confirmed = unit.apply(switched, commandRun(' advance contract'))
  assert.equal(confirmed.current, 2, 'a switched branch can be confirmed and advanced normally')
  assert.equal(switched.phases[1].approved, false, 'switching back requires a fresh confirmation')
})

test('pipeline projection folds core events and never a plugin event', () => {
  const { projections } = mountPipeline()
  assert.equal(projections.length, 1)
  const unit = projections[0]
  assert.equal(unit.key, 'rdWorkflow')
  assert.equal(unit.stateVersion, 9)
  assert.equal(unit.init(), null)

  const started = unit.apply(null, toolCall({ action: 'start', goal: 'Ship 0.11.0' }))
  assert.equal(started.goal, 'Ship 0.11.0')
  assert.equal(started.current, 0)
  const gated = unit.apply(started, toolCall({ action: 'update', phase: 'goal', gate: 'scope stated' }))
  const advanced = unit.apply(gated, commandRun(' advance goal'))
  assert.equal(advanced.current, 1)
  assert.equal(advanced.phases[0].approved, true)
  assert.deepEqual(advanced.trail.map(entry => entry.status), ['done', 'current'])
  assert.equal(unit.apply(started, commandRun(' advance goal')), started, 'a phase without a gate cannot pass')
  // Invalid input and unrelated events keep the reference: no downstream work.
  assert.equal(unit.apply(advanced, toolCall({ action: 'goto', phase: 'nope' })), advanced)
  assert.equal(unit.apply(advanced, toolCall({ action: 'bogus' })), advanced)
  assert.equal(unit.apply(advanced, { type: 'session/end-seed', data: {} }), advanced)
  const otherTool = unit.apply(advanced, { type: 'tool/call', data: { name: 'workflow', arguments: '{"action":"start"}' } })
  assert.equal(otherTool.phases[1].activity[0].tool, 'workflow', 'non-pipeline tools join the activity log')

  const gatedContract = unit.apply(advanced, toolCall({ action: 'update', phase: 'contract', gate: 'ok' }))
  const viaCommand = unit.apply(gatedContract, commandRun(' advance contract'))
  assert.equal(viaCommand.current, 2)
  const paused = unit.apply(viaCommand, commandRun(' pause'))
  assert.equal(paused.paused, true)
  const resumed = unit.apply(paused, commandRun(' resume'))
  assert.equal(resumed.paused, false)
  const rolledBack = unit.apply(resumed, commandRun(' rollback contract'))
  assert.equal(rolledBack.current, 1)
  assert.equal(rolledBack.phases[0].status, 'done')
  assert.equal(rolledBack.trail.at(-1).status, 'current')
  assert.equal(rolledBack.trail.at(-2).status, 'abandoned')
  assert.equal(rolledBack.phases[1].status, 'current')
  assert.equal(unit.apply(paused, commandRun(' pause')), paused, 'pause is idempotent')
})

test('phase records, artifacts, feedback and user approval fold from core events', () => {
  const { projections } = mountPipeline()
  const unit = projections[0]
  let state = unit.apply(null, toolCall({ action: 'start', goal: 'G' }))
  state = unit.apply(state, toolCall({ action: 'update', phase: 'goal', summary: 'read docs', plan: 'read AGENTS.md', gate: 'scope stated', evidence: ['AGENTS.md'] }))
  assert.equal(state.phases[0].summary, 'read docs')
  assert.equal(state.phases[0].gate, 'scope stated')
  assert.deepEqual(state.phases[0].evidence, [{ label: 'AGENTS.md' }])
  // Same record again is a no-op reference.
  const repeated = unit.apply(state, toolCall({ action: 'update', phase: 'goal', summary: 'read docs' }))
  assert.equal(repeated, state)

  state = unit.apply(state, toolCall({ action: 'artifact', artifacts: [{ label: '方案 A', kind: 'design' }, { label: '方案 B', kind: 'design', path: 'docs/ui/b.png' }] }))
  assert.deepEqual(state.phases[0].artifacts.map(item => item.id), ['a1', 'a2'])
  assert.equal(state.phases[0].artifacts[1].path, 'docs/ui/b.png')

  state = unit.apply(state, commandRun(' choose a2'))
  assert.equal(state.phases[0].chosen, 'a2')
  assert.equal(unit.apply(state, commandRun(' choose a9')), state)

  state = unit.apply(state, commandRun(' feedback goal 方案B再亮一点'))
  assert.equal(state.phases[0].feedback.length, 1)
  assert.equal(state.phases[0].feedback[0].source, 'user')
  assert.equal(state.phases[0].approved, false, 'feedback never approves a phase')

  assert.equal(unit.apply(state, commandRun(' advance goal')), state, 'open feedback blocks confirmation')
  state = unit.apply(state, toolCall({ action: 'resolve', phase: 'goal', target: 0 }))
  state = unit.apply(state, commandRun(' advance goal'))
  assert.equal(state.phases[0].approved, true, 'only the human command approves the gate')
  assert.equal(state.current, 1)
  const blocked = unit.apply(state, toolCall({ action: 'advance' }))
  assert.equal(blocked, state, 'a model advance cannot skip the user gate')
  const gatedContract = unit.apply(state, toolCall({ action: 'update', phase: 'contract', gate: 'AC written' }))
  const afterUser = unit.apply(gatedContract, commandRun(' advance contract'))
  assert.equal(afterUser.current, 2)
  assert.equal(afterUser.phases[1].approved, true)
  assert.equal(unit.apply(afterUser, toolCall({ action: 'advance' })), afterUser, 'the next gate also waits for the user')
})

test('phase activity records the tools the agent actually used', () => {
  const { projections } = mountPipeline()
  const unit = projections[0]
  let state = unit.apply(null, toolCall({ action: 'start', goal: 'G' }))
  state = unit.apply(state, { type: 'tool/call', data: { name: 'read', arguments: JSON.stringify({ path: 'AGENTS.md' }) } })
  state = unit.apply(state, { type: 'tool/call', data: { name: 'bash', arguments: JSON.stringify({ command: 'npm test' }) } })
  state = unit.apply(state, { type: 'tool/call', data: { name: 'pipeline', arguments: JSON.stringify({ action: 'status' }) } })
  assert.deepEqual(state.phases[0].activity.map(item => item.tool), ['pipeline', 'read', 'bash'])
  assert.equal(state.phases[0].activity[0].detail, '开始：G')
  assert.deepEqual(state.phases[0].activity.slice(1), [
    { tool: 'read', detail: 'AGENTS.md' },
    { tool: 'bash', detail: 'npm test' },
  ])
  assert.equal(unit.apply(null, { type: 'tool/call', data: { name: 'read', arguments: '{}' } }), null)
})

test('structured feedback keeps quotes and regions, and resolve closes it', () => {
  const { projections } = mountPipeline()
  const unit = projections[0]
  let state = unit.apply(null, toolCall({ action: 'start', goal: 'G' }))
  state = unit.apply(state, toolCall({ action: 'artifact', artifacts: [
    { label: '架构说明', kind: 'markdown', content: '# 架构\n第一段' },
    { label: '方案 A', kind: 'html', content: '<h1>A</h1>' },
  ] }))
  assert.equal(state.phases[0].artifacts[0].content, '# 架构\n第一段')
  assert.deepEqual(state.phases[0].artifacts.map(item => item.kind), ['markdown', 'html'])

  // Updating an existing artifact by id replaces its body in place.
  state = unit.apply(state, toolCall({ action: 'artifact', artifacts: [{ id: 'a1', label: '架构说明', content: '# 架构 v2' }] }))
  assert.equal(state.phases[0].artifacts.length, 2)
  assert.equal(state.phases[0].artifacts[0].content, '# 架构 v2')

  const payload = JSON.stringify({ phase: 'goal', text: '第二段再具体一点', artifact: 'a1', quote: '第一段' })
  state = unit.apply(state, { type: 'command/run', data: { name: 'workflow', args: ` feedback ${payload}` } })
  assert.equal(state.phases[0].feedback.length, 1)
  assert.equal(state.phases[0].feedback[0].quote, '第一段')
  assert.equal(state.phases[0].feedback[0].artifact, 'a1')
  assert.equal(state.phases[0].feedback[0].resolved, false)

  state = unit.apply(state, { type: 'command/run', data: { name: 'workflow', args: ` feedback ${JSON.stringify({ phase: 'goal', text: '这块太空', region: { x: 10.4, y: 20, w: 30.6, h: 15 } })}` } })
  assert.deepEqual(state.phases[0].feedback[1].region, { x: 10.4, y: 20, w: 30.6, h: 15 })

  const resolved = unit.apply(state, toolCall({ action: 'resolve', phase: 'goal', target: 0 }))
  assert.equal(resolved.phases[0].feedback[0].resolved, true)
  assert.equal(unit.apply(resolved, toolCall({ action: 'resolve', phase: 'goal', target: 0 })), resolved)
  assert.equal(unit.apply(state, toolCall({ action: 'resolve', phase: 'goal', target: 9 })), state)
})

test('tool value exposes regions and evidence objects with capped records', async () => {
  const { projections } = mountPipeline()
  const unit = projections[0]
  let state = unit.apply(null, toolCall({ action: 'start', goal: 'G' }))
  state = unit.apply(state, toolCall({ action: 'update', phase: 'goal', gate: 'ok', evidence: [{ label: 'README', path: 'README.md' }, 'npm test'] }))
  state = unit.apply(state, { type: 'command/run', data: { name: 'workflow', args: ` feedback ${JSON.stringify({ phase: 'goal', text: '这里再具体点', region: { x: 10, y: 20, w: 30, h: 15 } })}` } })
  const value = (await (mountPipeline({ state }).tools.find(item => item.name === 'pipeline')
    .execute({ action: 'status' }, { agent: { session: {} } })))
  assert.deepEqual(value.phases[0].feedback[0].region, { x: 10, y: 20, w: 30, h: 15 })
  assert.deepEqual(value.phases[0].evidence, ['README (README.md)', 'npm test'])

  // Caps: 30 artifacts and 105 feedback items keep the last 24 / 100.
  let capped = state
  capped = unit.apply(capped, toolCall({ action: 'artifact', artifacts: Array.from({ length: 30 }, (_, i) => ({ label: `A${i}` })) }))
  assert.equal(capped.phases[0].artifacts.length, 24)
  for (let i = 0; i < 105; i++) {
    capped = unit.apply(capped, { type: 'command/run', data: { name: 'workflow', args: ` feedback goal f${i}` } })
  }
  assert.equal(capped.phases[0].feedback.length, 100)
})

test('client locale dictionaries keep unique keys', () => {
  const client = readFileSync(new URL('client-package/client.js', root), 'utf8')
  assert.equal((client.match(/\bpipeOpen:/gu) ?? []).length, 2, 'pipeOpen is defined per locale')
  assert.equal((client.match(/\bpipeOpenState:/gu) ?? []).length, 2, 'pipeOpenState is defined per locale')
  for (const key of ['flowStatePrev', 'flowStateDone', 'flowHistoryLabel', 'flowCurrent']) {
    assert.equal((client.match(new RegExp(`\\b${key}:`, 'gu')) ?? []).length, 2, `${key} is defined per locale`)
  }
})

test('workflow advance narrates success for the confirmed phase and refuses an empty gate', async () => {
  const { commands } = mountPipeline()
  const command = commands.find(item => item.name === 'workflow')
  const invocation = (rawInput) => ({ agent: { session: {} }, rawInput })
  const blocked = await command.handler(invocation(' advance goal'))
  assert.equal(blocked.kind, 'error', 'a phase without a gate cannot be confirmed')
  const confirmed = { goal: 'G', current: 1, paused: false, checkpoint: '', phases: [
    { id: 'goal', label: '目标与范围', status: 'done', approved: true, gate: 'ok', summary: '', plan: '', evidence: [], artifacts: [], chosen: null, feedback: [], activity: [] },
    { id: 'contract', label: '契约与验收', status: 'current', approved: false, gate: '', summary: '', plan: '', evidence: [], artifacts: [], chosen: null, feedback: [], activity: [] },
  ] }
  const { commands: confirmedCommands } = mountPipeline({ state: confirmed })
  const ok = await confirmedCommands.find(item => item.name === 'workflow').handler(invocation(' advance goal'))
  assert.equal(ok.kind, 'success')
  assert.match(ok.text, /已确认「目标与范围」，进入「契约与验收」（2\/7）/u)
  const wrong = await confirmedCommands.find(item => item.name === 'workflow').handler(invocation(' advance contract'))
  assert.equal(wrong.kind, 'error', 'confirming a non-current phase is refused')
  const bogus = await confirmedCommands.find(item => item.name === 'workflow').handler(invocation(' advance bogus'))
  assert.equal(bogus.kind, 'error', 'an unknown phase id is not a success')
})

test('a bare user advance is a no-op and reports usage', () => {
  const { projections, commands } = mountPipeline()
  const unit = projections[0]
  let state = unit.apply(null, toolCall({ action: 'start', goal: 'G' }))
  state = unit.apply(state, toolCall({ action: 'update', phase: 'goal', gate: 'ok' }))
  assert.equal(unit.apply(state, commandRun(' advance')), state, 'no phase id means no movement')
  return commands.find(item => item.name === 'workflow').handler({ agent: { session: {} }, rawInput: ' advance' })
    .then((result) => assert.equal(result.kind, 'error'))
})

test('pipeline tool returns the folded value and rejects invalid actions', async () => {
  const { tools } = mountPipeline()
  const tool = tools.find(item => item.name === 'pipeline')
  await assert.rejects(() => tool.execute({ action: 'nope' }, { agent: { session: {} } }), /invalid arguments/u)
  await assert.rejects(() => tool.execute({ action: 'status' }, {}), /owning agent session/u)
  const value = await tool.execute({ action: 'status' }, { agent: { session: {} } })
  assert.equal(value.started, false)
  assert.equal(value.total, 7)
  assert.equal(value.phases.length, 7)
})

test('workflow command validates input before changing the pipeline', async () => {
  const { commands } = mountPipeline()
  const command = commands.find(item => item.name === 'workflow')
  const invocation = (rawInput) => ({ agent: { session: {} }, rawInput })
  assert.equal((await command.handler(invocation(' bogus'))).kind, 'error')
  assert.equal((await command.handler(invocation(' rollback nope'))).kind, 'error')
  assert.equal((await command.handler(invocation(' status'))).kind, 'success')
  assert.equal((await command.handler(invocation(''))).kind, 'success')
})

test('client bundle keeps the pipeline surfaces and writes no plugin event', () => {
  const client = readFileSync(new URL('client-package/client.js', root), 'utf8')
  for (const marker of [
    'rd-flow-chip', 'rd-flow-badge',
    'sidebar.session.row.trailing', 'conversation.input.left',
    'sidebar.right.pane.tab', 'sidebar.right.pane.tab.title', 'sidebarRightTabs',
    'openTabFromTarget', 'rd-pipe', 'useProjection', 'rd-flow-node', 'flowAbandoned', 'rd-pipe-openpage', 'rd-pipe-modes', 'pipeModeText', 'pipeTextModeHint', 'pipeLoadingPage', 'setPageLoading', 'rd-pipe-region-layer', 'rd-pipe-region-num', 'selectionQuote', 'pipeActivity', 'pipeOpenState', 'readBytes', 'resolve',
    '--dsw-alias-', 'projectionValues', 'rdWorkflow',
  ]) assert.ok(client.includes(marker), `client.js is missing ${marker}`)
  assert.ok(!client.includes('rd-workflow/state'), 'client must not reference a plugin-owned event')
  assert.ok(!client.includes('__rdFlowStore'), 'no debug global')
  assert.ok(!client.includes('__rdCmdResult'), 'no command debug global')
  assert.ok(!client.includes("mode: 'submit'"), 'prompts use the documented queue mode')
  for (const line of ['/workflow pause', '/workflow resume', '/workflow rollback', '/workflow advance', '/workflow feedback']) {
    assert.ok(client.includes(line), `client.js is missing ${line}`)
  }
})



