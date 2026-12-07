#!/usr/bin/env node
/**
 * Functional E2E against an ISOLATED DSH instance (never the user's live one).
 *
 *   DSH_TEST_URL=http://127.0.0.1:3097/?token=... node test/e2e-functions.mjs
 *
 * Requires the seeded template session "session-825cdb97-c104-42bb-b2c9-fb022f989892"
 * (or pass TEMPLATE_SESSION=<id>).
 */
const base = process.env.DSH_TEST_URL ?? 'http://127.0.0.1:3097/'
if (!/^http:\/\/127\.0\.0\.1:(3097|3\d{3})\//u.test(base)) {
  console.error('refusing to run: DSH_TEST_URL must point at an isolated local instance')
  process.exit(2)
}
const token = new URL(base).searchParams.get('token') ?? ''
const origin = new URL(base).origin
const login = await fetch(`${origin}/?token=${token}`, { redirect: 'manual' })
const cookie = (login.headers.getSetCookie?.() ?? [login.headers.get('set-cookie')])[0]?.split(';')[0] ?? ''
const template = process.env.TEMPLATE_SESSION ?? 'session-825cdb97-c104-42bb-b2c9-fb022f989892'
const rpc = async (method, args) => {
  const response = await fetch(`${origin}/api/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie },
    body: JSON.stringify({ type: 'client-request', rpcId: crypto.randomUUID(), method, payload: { args } }),
  })
  const text = await response.text()
  try { return JSON.parse(text)?.result } catch { return text }
}
const stateOf = async (sessionId) => (await rpc('session/projections', { request: { sessionId } }))?.value?.values?.rdWorkflow
const run = async (sessionId, line) => (await rpc('commands/execute', { agentId: sessionId, line, submittedAttachments: [] }))?.value?.result
const fork = async (title) => {
  const created = await rpc('session/fork', { request: { sessionId: template } })
  const sessionId = created?.value?.sessionId
  if (sessionId === undefined) throw new Error('fork failed')
  await rpc('session/rename', { request: { sessionId, title } })
  return sessionId
}
let failures = 0
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail === '' ? '' : ` — ${detail}`}`)
  if (!ok) failures += 1
}

// 1. full run to completion
{
  const id = await fork('e2e · 全流程')
  const order = ['goal', 'contract', 'ui', 'build', 'test', 'accept', 'deliver']
  await run(id, '/workflow choose ui a1')
  let last = null
  for (const phase of order) last = await run(id, `/workflow advance ${phase}`)
  const state = await stateOf(id)
  check('full run finishes and closes with a handoff', state?.finished === true && state?.closed === true && /交接摘要/u.test(state?.handoff ?? '') && state?.phases?.every(phase => phase.approved === true), `current=${state?.current} result=${last?.kind}`)
  const history = await run(id, '/workflow history')
  check('history command lists archived goals', history?.kind === 'success' && /目标历史/u.test(history?.text ?? '') && /七阶段样例/u.test(history?.text ?? ''), (history?.text ?? '').split('\n')[0])
}

// 2. rollback, switch to an abandoned branch, confirm, switch back
{
  const id = await fork('e2e · 回退与分支')
  for (const phase of ['goal', 'contract']) await run(id, `/workflow advance ${phase}`)
  await run(id, '/workflow choose ui a1')
  await run(id, '/workflow advance ui')
  await run(id, '/workflow rollback contract')
  let state = await stateOf(id)
  const branchIndex = state.trail.findIndex(entry => entry.phase === 'build' && entry.status === 'abandoned' && entry.snapshot !== undefined)
  check('rollback keeps an abandoned snapshot', branchIndex >= 0 && state.current === 1, `index=${branchIndex} current=${state?.current}`)
  const switched = await run(id, `/workflow switch ${branchIndex} build`)
  state = await stateOf(id)
  check('switch restores the branch and confirms', switched?.kind === 'success' && state.current === 3 && state.phases[3].gate !== '', `current=${state?.current}`)
  const advanced = await run(id, '/workflow advance build')
  state = await stateOf(id)
  check('switched branch can advance', advanced?.kind === 'success' && state.current === 4, `current=${state?.current}`)
  const backIndex = state.trail.findIndex(entry => entry.phase === 'contract' && entry.status === 'abandoned' && entry.snapshot !== undefined)
  const back = await run(id, `/workflow switch ${backIndex} contract`)
  state = await stateOf(id)
  check('switch back to the older branch works', back?.kind === 'success' && state.current === 1, `current=${state?.current}`)
}

// 3. threaded discussion + resolve
{
  const id = await fork('e2e · 讨论线程')
  await run(id, '/workflow advance goal')
  await run(id, '/workflow advance contract')
  let state = await stateOf(id)
  const artifact = state.phases[2].artifacts?.[0]?.id
  const thread = 't-e2e'
  for (const text of ['first message', 'second message']) {
    await run(id, `/workflow feedback ${JSON.stringify({ phase: 'ui', text, artifact, thread })}`)
  }
  state = await stateOf(id)
  const items = state.phases[2].feedback
  check('discussion stores a multi-turn thread', items.length >= 2 && items.slice(-2).every(item => item.thread === thread && item.artifact === artifact), `n=${items.length}`)
  const index = items.length - 1
  const resolved = await run(id, `/workflow resolve ${index}`)
  state = await stateOf(id)
  check('resolve marks the message resolved', resolved?.kind === 'success' && state.phases[2].feedback[index].resolved === true)
}

console.log(failures === 0 ? '\nE2E PASS' : `\nE2E FAIL (${failures})`)
process.exit(failures === 0 ? 0 : 1)
