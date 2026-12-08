#!/usr/bin/env node
/**
 * Browser E2E for the new UI features. Requires an ISOLATED instance:
 *   DSH_TEST_URL=http://127.0.0.1:3097/?token=... node test/e2e-ui.mjs
 * Sessions used:
 *   UI_SESSION_TITLE   default 「评审2 · UI 方案与讨论」 (UI step current, 3 options)
 *   CLOSED_SESSION_TITLE default 「Dogfood · 番茄钟」 (closed workflow)
 */
import { spawn } from 'node:child_process'

const base = process.env.DSH_TEST_URL ?? 'http://127.0.0.1:3097/'
if (!/^http:\/\/127\.0\.0\.1:(3097|3\d{3})\//u.test(base)) throw new Error('refusing non-isolated instance')
const token = new URL(base).searchParams.get('token') ?? ''
const origin = new URL(base).origin
const preferredUi = process.env.UI_SESSION_TITLE
const preferredClosed = process.env.CLOSED_SESSION_TITLE
const login = await fetch(`${origin}/?token=${token}`, { redirect: 'manual' })
const cookie = (login.headers.getSetCookie?.() ?? [login.headers.get('set-cookie')])[0]?.split(';')[0] ?? ''
const rpc = async (method, args) => {
  const res = await fetch(`${origin}/api/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie },
    body: JSON.stringify({ type: 'client-request', rpcId: crypto.randomUUID(), method, payload: { args } }),
  })
  const text = await res.text()
  try { return JSON.parse(text)?.result } catch { return text }
}
const allSessions = async () => {
  const list = await rpc('session/list', { _request: {} })
  const rows = []
  for (const row of list?.value?.items ?? []) {
    const p = await rpc('session/projections', { request: { sessionId: row.sessionId } })
    rows.push({ sid: row.sessionId, title: p?.value?.values?.title ?? '', wf: p?.value?.values?.rdWorkflow })
  }
  return rows
}
const run = async (sid, line) => (await rpc('commands/execute', { agentId: sid, line, submittedAttachments: [] }))?.value?.result
const sessionState = async (title) => (await allSessions()).find(row => row.title === title) ?? null
const discover = (rows, preferred, predicate) => {
  if (preferred !== undefined && preferred !== '') {
    const hit = rows.find(row => row.title === preferred)
    if (hit) return hit
  }
  return rows.find(predicate) ?? null
}
let uiTitle = ''
let closedTitle = ''
const seedGoal = '历史详情验收 · UI 选择'
{
  const stamp = Date.now().toString(36)
  const rows = await allSessions()
  const ui = discover(rows, preferredUi, row => row.wf?.closed !== true && (row.wf?.phases?.[2]?.artifacts?.length ?? 0) >= 2 && row.wf?.current === 2)
  const closed = discover(rows, preferredClosed, row => row.wf?.closed === true && typeof row.wf?.handoff === 'string' && row.wf.handoff !== '')
  const forkAndRename = async (source, title) => {
    if (source === null) return null
    const forked = await rpc('session/fork', { request: { sessionId: source.sid } })
    const sid = forked?.value?.sessionId
    if (sid === undefined) return null
    await rpc('session/rename', { request: { sessionId: sid, title } })
    return { sid, title }
  }
  const uiPrepared = await forkAndRename(ui, `E2E UI · ${stamp}`)
  uiTitle = uiPrepared?.title ?? ui?.title ?? ''
  // Build a deterministic closed archive with a chosen option and feedback.
  const clean = rows.find(row => row.wf?.closed !== true && row.wf?.current === 0 && (row.wf?.phases ?? []).filter(phase => phase.gate).length >= 6 && (row.wf?.phases?.[2]?.artifacts?.length ?? 0) >= 2) ?? null
  const historySeed = await forkAndRename(clean ?? ui, `历史详情验收 · UI 选择`)
  if (historySeed !== null) {
    const sid = historySeed.sid
    await run(sid, `/workflow goal ${seedGoal}`)
    const afterGoal = (await rpc('session/projections', { request: { sessionId: sid } }))?.value?.values?.rdWorkflow
    if (afterGoal?.goal !== seedGoal) throw new Error(`goal command failed: ${afterGoal?.goal}`)
    for (const phase of ['goal', 'contract']) {
      const state = (await rpc('session/projections', { request: { sessionId: sid } }))?.value?.values?.rdWorkflow
      if ((state?.current ?? 0) <= 1) await run(sid, `/workflow advance ${phase}`)
    }
    await run(sid, '/workflow choose ui a2')
    await run(sid, `/workflow feedback ${JSON.stringify({ phase: 'ui', text: '标题再大一点', artifact: 'a2', thread: 't-e2e-ui', quote: '标题' })}`)
    const seeded = (await rpc('session/projections', { request: { sessionId: sid } }))?.value?.values?.rdWorkflow
    const uiFeedback = seeded?.phases?.[2]?.feedback ?? []
    for (let index = uiFeedback.length - 1; index >= 0; index -= 1) {
      if (uiFeedback[index].resolved !== true) await run(sid, `/workflow resolve ${index} ui`)
    }
    for (const phase of ['ui', 'build', 'test', 'accept', 'deliver']) await run(sid, `/workflow advance ${phase}`)
    closedTitle = historySeed.title
    const finalSeed = (await rpc('session/projections', { request: { sessionId: sid } }))?.value?.values?.rdWorkflow
    console.log('seeded closed workflow:', JSON.stringify({ goal: finalSeed?.goal, closed: finalSeed?.closed }))
    if (finalSeed?.goal !== seedGoal || finalSeed?.closed !== true) throw new Error('seeded archive does not match the requested goal/closed state')
  } else {
    closedTitle = closed?.title ?? ''
  }
  console.log('prepared UI:', uiTitle, '| closed:', closedTitle)
}

const chromeBin = process.env.CHROME_BIN ?? 'google-chrome'
const chrome = spawn(chromeBin, ['--headless=new', '--window-size=1440,900', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=9281', `--user-data-dir=${process.cwd()}/.e2e-ui-profile`, '--no-first-run', 'about:blank'], { stdio: 'ignore' })
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))
let failures = 0
const check = (name, ok, detail = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`); if (!ok) failures += 1 }
try {
  for (let i = 0; i < 40; i += 1) { try { await (await fetch('http://127.0.0.1:9281/json/version')).json(); break } catch { await sleep(250) } }
  const page = await (await fetch(`http://127.0.0.1:9281/json/new?${encodeURIComponent(`${origin}/?token=${token}`)}`, { method: 'PUT' })).json()
  const ws = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject })
  let id = 0
  const pending = new Map()
  const exceptions = []
  ws.onmessage = (event) => {
    const message = JSON.parse(event.data)
    if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id) }
    if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails?.exception?.description ?? message.params.exceptionDetails?.text ?? 'exception')
  }
  const call = (method, params = {}) => new Promise(resolve => { const mid = ++id; pending.set(mid, resolve); ws.send(JSON.stringify({ id: mid, method, params })) })
  await call('Runtime.enable')
  const ev = async (expression) => (await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }))?.result?.result?.value
  await sleep(12000)
  await ev(`(()=>{const el=[...document.querySelectorAll('button,div,span')].find(n=>/展开其余/.test(n.textContent||'')&&(n.textContent||'').length<30);if(el)el.click();return true})()`)
  await sleep(600)
  const openSession = async (title) => {
    const opened = await ev(`(()=>{const e=[...document.querySelectorAll('[class*="sessionRow"]')].find(x=>(x.innerText||'').includes(${JSON.stringify(title)}));if(!e)return false;e.click();return true})()`)
    await sleep(2200)
    return opened
  }
  const openFlow = async () => {
    await ev(`(()=>{const c=document.querySelector('.rd-flow-chip')||document.querySelector('.rd-pipe-open');if(c)c.click();return true})()`)
    await sleep(1600)
  }
  // 1) UI step opens the full-screen comparison automatically
  check('opens UI session', await openSession(uiTitle))
  await openFlow()
  await ev(`(()=>{const n=document.querySelector('.rd-flow-node.is-current');if(n)n.click();return true})()`)
  await sleep(1800)
  const overlay = await ev(`(()=>{const o=document.querySelector('.rd-compare');if(!o)return null;const r=o.getBoundingClientRect();const body=document.querySelector('.rd-compare-body');const cols=[...document.querySelectorAll('.rd-compare-option')];return {w:r.width,h:r.height,cols:cols.length,previews:document.querySelectorAll('.rd-cmp-preview').length,widths:cols.map(c=>Math.round(c.getBoundingClientRect().width)),fits:cols.every(c=>c.getBoundingClientRect().right<=window.innerWidth+1),noHScroll:body?body.scrollWidth<=body.clientWidth+1:false,innerWidth:window.innerWidth}})()`)
  check('UI step auto-opens full-screen compare', overlay !== null && overlay.w >= 1200, JSON.stringify(overlay))
  check('options are side by side and fit the screen', overlay !== null && overlay.cols >= 2 && overlay.fits && overlay.noHScroll, JSON.stringify(overlay))

  // 2) viewport matrix + mobile single column
  await ev(`(()=>{const b=[...document.querySelectorAll('.rd-compare-viewport')].find(x=>/手机|Mobile/.test(x.innerText||''));if(b)b.click();return true})()`)
  await sleep(400)
  const mobile = await ev(`(()=>{const g=document.querySelector('.rd-compare-body');if(!g)return null;return {tracks:getComputedStyle(g).gridTemplateColumns.split(' ').length,cols:document.querySelectorAll('.rd-compare-option').length}})()`)
  check('mobile viewport stacks options', mobile !== null && mobile.tracks === 1 && mobile.cols >= 2, JSON.stringify(mobile))

  // 3) choosing B persists to the projection
  await ev(`(()=>{const b=document.querySelector('.rd-compare-discuss');if(b)b.click();return true})()`)
  await sleep(800)
  const split = await ev(`({review:document.querySelectorAll('.rd-ui-review').length,left:document.querySelectorAll('.rd-ui-review-left').length,right:document.querySelectorAll('.rd-ui-review-right').length,chat:document.querySelectorAll('.rd-ui-chat').length})`)
  check('discuss opens the split UI review workspace', split.review === 1 && split.left === 1 && split.right === 1 && split.chat === 1, JSON.stringify(split))
  await ev(`(()=>{const b=document.querySelector('.rd-ui-review .rd-flow-back');if(b)b.click();return true})()`)
  await sleep(500)
  await ev(`(()=>{const b=document.querySelector('.rd-flow-back');if(b)b.click();return true})()`)
  await sleep(1400)

  const before = await sessionState(uiTitle)
  const uiArtifacts = before?.wf?.phases?.[2]?.artifacts ?? []
  const targetIndex = Math.max(0, uiArtifacts.findIndex(item => item.id !== before?.wf?.phases?.[2]?.chosen))
  const target = uiArtifacts[targetIndex]
  await ev(`(()=>{const col=document.querySelectorAll('.rd-compare-option')[${targetIndex}];if(!col)return false;const b=[...col.querySelectorAll('button')].find(x=>/选择此方案|Choose this option/.test(x.innerText||''));if(b)b.click();return true})()`)
  await sleep(1800)
  const after = await sessionState(uiTitle)
  check('choice is persisted to the projection', target !== undefined && after?.wf?.phases?.[2]?.chosen === target.id, `${after?.wf?.phases?.[2]?.chosen} vs ${target?.id}`)
  const chosenView = await ev(`({full:document.querySelectorAll('.rd-doc-shell.is-fullscreen').length,page:document.querySelectorAll('.rd-artpage').length})`)
  console.log('after choose:', JSON.stringify(await ev(`({shell:document.querySelectorAll('.rd-doc-shell').length,art:document.querySelectorAll('.rd-artpage').length,flow:document.querySelectorAll('.rd-flow').length,text:document.querySelector('.rd-doc')?.innerText?.slice(0,160)})`)))
  const chosenKind = after?.wf?.phases?.[2]?.artifacts?.find(item => item.id === target?.id)?.kind
  check('choosing an HTML option opens the full-screen region review', chosenKind !== 'html' || (chosenView.full > 0 && chosenView.page > 0), `${chosenKind} ${JSON.stringify(chosenView)}`)
  await ev(`(()=>{const b=document.querySelector('.rd-flow-back');if(b)b.click();return true})()`)
  await sleep(800)
  await ev(`(()=>{const b=document.querySelector('.rd-compare-close');if(b)b.click();return true})()`)
  await sleep(500)

  // 4) closed workflow shows handoff + history
  check('opens closed session', await openSession(closedTitle))
  await openFlow()
  const closed = await ev(`({closed:document.querySelectorAll('.rd-closed').length,handoff:document.querySelectorAll('.rd-closed-handoff').length})`)
  check('closed workflow shows the handoff', closed.closed > 0 && closed.handoff > 0, JSON.stringify(closed))
  await ev(`(()=>{const b=[...document.querySelectorAll('.rd-closed button')].find(x=>/查看历史|View history/.test(x.innerText||''));if(b)b.click();return true})()`)
  await sleep(400)
  const rows = await ev(`document.querySelectorAll('.rd-closed-row').length`)
  check('closed workflow exposes the seven-phase route', rows === 7, `rows=${rows}`)
  await ev(`(()=>{const r=document.querySelector('.rd-closed-row');if(r)r.click();return true})()`)
  await sleep(900)
  const phaseDetail = await ev(`({doc:document.querySelectorAll('.rd-doc').length,title:document.querySelector('.rd-doc-title')?.innerText})`)
  check('past phase opens its read-only detail', phaseDetail.doc > 0 && typeof phaseDetail.title === 'string' && phaseDetail.title !== '', JSON.stringify(phaseDetail))
  await ev(`(()=>{const b=[...document.querySelectorAll('.rd-doc-head button')].find(x=>/返回流程|Back to flow/.test(x.innerText||''));if(b)b.click();return true})()`)
  await sleep(700)
  await ev(`(()=>{const b=[...document.querySelectorAll('.rd-closed-foot button, .rd-closed button')].find(x=>/目标历史|Goal history/.test(x.innerText||''));if(b)b.click();return true})()`)
  await sleep(600)
  const historyRows = await ev(`document.querySelectorAll('.rd-history-row').length`)
  check('goal history lists archived workflows', historyRows >= 1, `rows=${historyRows}`)
  await ev(`(()=>{const rows=[...document.querySelectorAll('.rd-history-row')];const r=rows[rows.length-1];if(r)r.click();return true})()`)
  await sleep(700)
  const archived = await ev(`({goal:document.querySelector('.rd-doc-title')?.innerText,phases:document.querySelectorAll('.rd-archive-phase').length,handoff:document.querySelectorAll('.rd-closed-handoff').length,chips:[...document.querySelectorAll('.rd-doc-chip')].map(c=>c.innerText),branches:document.querySelector('.rd-archive-branches')?.innerText})`)
  check('archive keeps the requested goal', archived.goal === seedGoal, `${archived.goal} vs ${seedGoal}`)
  check('archived workflow opens with its phases', archived.phases >= 1 && archived.handoff >= 1, JSON.stringify(archived))
  check('archived workflow keeps artifact labels/paths', archived.chips.length >= 1 && archived.chips.some(chip => /（html）|（markdown）/u.test(chip) || chip.includes('/')), JSON.stringify(archived.chips.slice(0, 3)))
  check('archived workflow shows its branch trail', typeof archived.branches === 'string' && archived.branches !== '', archived.branches)
  await ev(`(()=>{const rows=[...document.querySelectorAll('.rd-archive-phase.is-clickable')];const hit=rows.find(row=>/UI 设计/.test(row.innerText||''))??rows[0];if(hit)hit.click();return true})()`)
  await sleep(900)
  const archivedPhase = await ev(`({title:document.querySelector('.rd-doc-title')?.innerText,labels:document.querySelectorAll('.rd-doc-label').length,chosen:[...document.querySelectorAll('.rd-doc-chipbtn')].map(b=>b.innerText).filter(t=>t.startsWith('✓')),feedback:document.querySelectorAll('.rd-doc-note').length})`)
  check('archived phase opens its read-only detail', typeof archivedPhase.title === 'string' && archivedPhase.title !== '' && archivedPhase.labels >= 2, JSON.stringify(archivedPhase))
  check('archived phase shows the chosen option and feedback', archivedPhase.chosen.length >= 1 && archivedPhase.feedback === 1, JSON.stringify(archivedPhase))
  check('no uncaught page exceptions', exceptions.length === 0, JSON.stringify(exceptions.slice(0, 3)))
  ws.close()
} finally {
  chrome.kill('SIGKILL')
}
console.log(failures === 0 ? '\nUI E2E PASS' : `\nUI E2E FAIL (${failures})`)
process.exit(failures === 0 ? 0 : 1)
