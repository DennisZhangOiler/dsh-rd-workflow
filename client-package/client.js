/** Always-visible workflow controls: intensity chip, pipeline chip, panel, sidebar badge. */
window.__ModuleLoader__.load({
  id: '@denniszhangoiler/dsh-rd-workflow-client',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useRef, useState } = React
    const EN = {
      label: 'Workflow', aria: 'R&D workflow intensity', light: 'Light', standard: 'Standard', deep: 'Deep', error: 'Switch failed',
      flowLabel: 'Pipeline', flowAria: 'R&D pipeline', flowGoal: 'Goal', flowNoGoal: 'No goal set',
      flowPause: 'Pause', flowResume: 'Resume', flowRollback: 'Step back', flowAdvance: 'Next step',
      flowCurrent: 'Current', flowCheckpoint: 'Checkpoint', flowNotStarted: 'Pipeline not started',
      flowClose: 'Close', flowPhase: 'Phase', flowUiHint: 'pick a design skill',
    }
    const ZH = {
      label: '流程', aria: '研发流程强度', light: '轻量', standard: '标准', deep: '深度', error: '切换失败',
      flowLabel: '流程进度', flowAria: '研发流程进度', flowGoal: '目标', flowNoGoal: '未设置目标',
      flowPause: '暂停', flowResume: '继续', flowRollback: '回退一步', flowAdvance: '下一步',
      flowCurrent: '当前', flowCheckpoint: '检查点', flowNotStarted: '流程尚未开始',
      flowClose: '关闭', flowPhase: '阶段', flowUiHint: '可选设计插件',
    }
    const COPY = {
      zh: ZH, en: EN, ja: EN, es: EN, fr: EN, de: EN, ru: EN, pt: EN,
    }
    const MODES = ['light', 'standard', 'deep']

    /** Live client context, captured in `apply` for components that receive no ctx prop. */
    let ctxRef = null

    /** In-memory `/mode` sync markers: a reload or Host restart re-sends the mode. */
    const modeSynced = new Set()

    // One frame-wide menu/panel instance. The triggers live in their slots; the
    // menu and the pipeline panel live in shell.overlay so nothing is clipped.
    const store = {
      state: {
        open: false, top: 0, left: 0, mode: 'standard', labels: null, onSelect: null, triggerEl: null, sessionId: null,
        flowOpen: false, flowSession: null, flowLeft: 0, flowTop: 0,
      },
      listeners: new Set(),
      update(patch) { this.state = { ...this.state, ...patch }; for (const fn of this.listeners) fn() },
      subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn) },
    }
    function useStore() {
      const [state, setState] = useState(store.state)
      useEffect(() => store.subscribe(() => setState(store.state)), [])
      return state
    }

    /** Read one session's pipeline projection without requiring a retained session. */
    function readFlow(ctx, sessionId) {
      if (!sessionId) return null
      try {
        const list = ctx.sessions?.list
        const value = list?.getSnapshot?.().byId?.[sessionId]?.projectionValues?.rdWorkflow
        if (value !== undefined) return value
      } catch {}
      try {
        const face = ctx.sessions?.binding?.(sessionId)?.session?.projections?.faceOf?.('rdWorkflow')
        const value = face?.getSnapshot?.()
        if (value !== undefined) return value
      } catch {}
      return null
    }

    /** Subscribe to the projection through the session list and the retained session. */
    function useFlow(ctx, sessionId) {
      const [value, setValue] = useState(() => readFlow(ctx, sessionId))
      useEffect(() => {
        const update = () => setValue(readFlow(ctx, sessionId))
        update()
        const disposers = []
        const list = ctx.sessions?.list
        if (typeof list?.subscribe === 'function') disposers.push(list.subscribe(update))
        let session
        try { session = ctx.sessions?.binding?.(sessionId)?.session } catch {}
        if (typeof session?.subscribe === 'function') disposers.push(session.subscribe(update))
        try {
          const face = session?.projections?.faceOf?.('rdWorkflow')
          if (typeof face?.subscribe === 'function') disposers.push(face.subscribe(update))
        } catch {}
        return () => {
          for (const dispose of disposers) { try { dispose() } catch {} }
        }
      }, [ctx, sessionId])
      // Keep the value fresh even when neither store exposes a subscription.
      return readFlow(ctx, sessionId) ?? value
    }

    /** Run a `/workflow` line in the session that owns the panel. */
    function runWorkflow(ctx, sessionId, line) {
      try {
        const live = ctx.sessions?.binding?.(sessionId)?.session
        if (typeof live?.command === 'function') void live.command(line)
      } catch {}
    }

    /** Locale-independent short pipeline label shared by the chip and the badge. */
    function flowPosition(flow) {
      if (!flow || !Array.isArray(flow.phases) || flow.phases.length === 0) return null
      const total = flow.phases.length
      const current = Math.min(Math.max(flow.current ?? 0, 0), total - 1)
      return { current, total, index: current + 1, phase: flow.phases[current], paused: flow.paused === true }
    }

    const css = `
      .rd-mode-chip{position:relative;display:inline-flex;align-items:center;gap:4px;min-width:0;max-width:180px;height:28px;padding:0 4px 0 8px;border:none;border-radius:var(--dsw-radius-sm);outline:none;background:transparent;color:var(--dsw-alias-label-secondary);font-family:inherit;font-size:13px;line-height:20px;font-weight:500;cursor:pointer}
      .rd-mode-chip:hover{background:var(--dsw-alias-interactive-bg-hover)}
      .rd-mode-chip:focus-visible{box-shadow:0 0 0 2px var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary))}
      .rd-mode-label{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .rd-mode-chevron{display:inline-flex;flex:0 0 auto;color:var(--dsw-alias-label-caption);transition:transform 120ms ease}
      .rd-mode-chevron.open{transform:rotate(180deg)}
      .rd-mode-menu{position:fixed;z-index:1001;box-sizing:border-box;width:184px;padding:4px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);box-shadow:0 6px 20px rgba(0,0,0,.12);font-family:inherit;pointer-events:auto}
      .rd-mode-option{display:flex;align-items:center;gap:8px;width:100%;height:32px;padding:0 8px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-primary);font-family:inherit;font-size:13px;line-height:20px;font-weight:500;text-align:left;cursor:pointer}
      .rd-mode-option:hover{background:var(--dsw-alias-interactive-bg-hover)}
      .rd-mode-option-icon{display:inline-flex;flex:0 0 auto;color:var(--dsw-alias-label-caption)}
      .rd-mode-check{margin-left:auto;color:var(--dsw-alias-brand-primary);opacity:0}
      .rd-mode-option[aria-selected="true"] .rd-mode-check{opacity:1}
      .rd-flow-chip{display:inline-flex;align-items:center;gap:5px;height:28px;max-width:200px;padding:0 8px;border:none;border-radius:var(--dsw-radius-sm);outline:none;background:transparent;color:var(--dsw-alias-label-secondary);font-family:inherit;font-size:12px;line-height:20px;font-weight:500;font-variant-numeric:tabular-nums;cursor:pointer}
      .rd-flow-chip:hover{background:var(--dsw-alias-interactive-bg-hover)}
      .rd-flow-chip:focus-visible{box-shadow:0 0 0 2px var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary))}
      .rd-flow-chip.is-paused{color:var(--dsw-alias-state-warning-primary)}
      .rd-flow-chip-label{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .rd-flow-badge{display:inline-flex;align-items:center;height:16px;padding:0 5px;border-radius:999px;background:var(--dsw-alias-bg-layer-2,var(--dsw-alias-interactive-bg-hover));color:var(--dsw-alias-label-caption);font-family:inherit;font-size:11px;line-height:16px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
      .rd-flow-badge.is-paused{color:var(--dsw-alias-state-warning-primary)}
      .rd-flow-panel{position:fixed;z-index:1002;box-sizing:border-box;width:320px;padding:12px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);box-shadow:0 10px 30px rgba(0,0,0,.16);color:var(--dsw-alias-label-primary);font-family:inherit;font-size:13px;line-height:20px;pointer-events:auto}
      .rd-flow-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}
      .rd-flow-title{font-size:13px;font-weight:600}
      .rd-flow-x{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-caption);font-size:16px;line-height:1;cursor:pointer}
      .rd-flow-x:hover{background:var(--dsw-alias-interactive-bg-hover)}
      .rd-flow-goal{margin:0 0 10px;color:var(--dsw-alias-label-secondary);font-size:12px;overflow-wrap:anywhere}
      .rd-flow-phases{display:flex;flex-direction:column;gap:2px;margin:0;padding:0;list-style:none;max-height:260px;overflow:auto}
      .rd-flow-phase{display:flex;align-items:center;gap:8px;height:28px;padding:0 4px;border-radius:6px;color:var(--dsw-alias-label-secondary)}
      .rd-flow-phase.is-current{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);font-weight:600}
      .rd-flow-phase.is-done{color:var(--dsw-alias-label-secondary)}
      .rd-flow-phase.is-pending{color:var(--dsw-alias-label-caption)}
      .rd-flow-dot{display:inline-flex;align-items:center;justify-content:center;width:14px;color:var(--dsw-alias-label-caption)}
      .rd-flow-phase.is-current .rd-flow-dot{color:var(--dsw-alias-brand-primary)}
      .rd-flow-hint{margin-left:auto;font-size:11px;font-weight:400;color:var(--dsw-alias-label-caption)}
      .rd-flow-note{margin-top:8px;font-size:12px;color:var(--dsw-alias-label-caption);overflow-wrap:anywhere}
      .rd-flow-actions{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}
      .rd-flow-btn{display:inline-flex;align-items:center;justify-content:center;height:28px;padding:0 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font-family:inherit;font-size:12px;font-weight:500;cursor:pointer}
      .rd-flow-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}
      .rd-flow-btn:disabled{opacity:.45;cursor:default}
      .rd-flow-btn.primary{border-color:transparent;background:var(--dsw-alias-state-business-primary,var(--dsw-alias-brand-primary));color:var(--dsw-alias-label-inverse,var(--dsw-alias-bg-layer-1))}
      .rd-flow-current{margin-top:8px;font-size:12px;color:var(--dsw-alias-label-caption)}
    `

    const glyph = (id, size = 14) => {
      const d = id === 'light' ? 'M2.5 8h11' : id === 'standard' ? 'M2.5 6h11M2.5 10h7' : 'M2.5 5h11M2.5 8h7M2.5 11h4'
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
        h('path', { d, stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }))
    }
    const flowGlyph = h('svg', { width: 13, height: 13, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
      h('path', { d: 'M2.5 4h11M2.5 8h7M2.5 12h4', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }))
    const chevron = h('svg', { width: 12, height: 12, viewBox: '0 0 10 10', fill: 'none', 'aria-hidden': true },
      h('path', { d: 'M2.2 3.8 5 6.6l2.8-2.8', stroke: 'currentColor', strokeWidth: 1.2, strokeLinecap: 'round', strokeLinejoin: 'round' }))
    const check = h('svg', { className: 'rd-mode-check', width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
      h('path', { d: 'm2.4 6.2 2.3 2.3 4.9-4.9', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }))

    function ModeMenu({ t }) {
      const state = useStore()
      const ref = useRef(null)
      useEffect(() => {
        if (!state.open) return undefined
        const close = () => store.update({ open: false })
        const onPointer = (event) => {
          if (ref.current?.contains(event.target)) return
          if (event.target?.closest?.('.rd-mode-chip')) return
          close()
        }
        const onKey = (event) => {
          if (event.key === 'Escape') { close(); state.triggerEl?.focus?.(); return }
          if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
          const items = [...(ref.current?.querySelectorAll('.rd-mode-option') ?? [])]
          if (items.length === 0) return
          const current = items.indexOf(document.activeElement)
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : event.key === 'ArrowDown' ? (current + 1) % items.length : (current - 1 + items.length) % items.length
          event.preventDefault(); items[next].focus()
        }
        const onViewport = () => close()
        document.addEventListener('mousedown', onPointer)
        document.addEventListener('keydown', onKey)
        window.addEventListener('resize', onViewport)
        window.addEventListener('scroll', onViewport, true)
        return () => {
          document.removeEventListener('mousedown', onPointer)
          document.removeEventListener('keydown', onKey)
          window.removeEventListener('resize', onViewport)
          window.removeEventListener('scroll', onViewport, true)
        }
      }, [state.open])
      useEffect(() => {
        if (!state.open) return
        const selected = ref.current?.querySelector('[aria-selected="true"]')
        selected?.focus?.()
      }, [state.open])
      if (!state.open) return null
      const label = state.labels ?? { aria: t('aria'), light: t('light'), standard: t('standard'), deep: t('deep') }
      return h(React.Fragment, null,
        h('style', { key: 'rd-mode-css' }, css),
        h('div', { ref, id: 'rd-mode-menu', className: 'rd-mode-menu', role: 'listbox', 'aria-label': label.aria, style: { top: state.top, left: state.left }, onKeyDown: (event) => { if (event.key === 'Escape') { store.update({ open: false }); state.triggerEl?.focus?.() } } },
          MODES.map(id => h('button', {
            key: id, type: 'button', role: 'option', className: 'rd-mode-option',
            'aria-selected': id === state.mode,
            onClick: () => { const action = state.onSelect; store.update({ open: false }); action?.(id) },
          }, h('span', { className: 'rd-mode-option-icon' }, glyph(id)), h('span', null, label[id]), check))))
    }

    function makeControl(ctx) {
      return function ModeControl({ sessionId, useSessions, t }) {
        const preset = useSessions(state => state.byId[sessionId]?.projectionValues?.agentPreset)
        const initial = (() => { try { return localStorage.getItem(`rd-mode:${sessionId}`) || 'standard' } catch { return 'standard' } })()
        const [mode, setMode] = useState(initial)
        const [failed, setFailed] = useState(false)
        const trigger = useRef(null)
        const menuState = useStore()
        const open = menuState.open && menuState.sessionId === sessionId

        useEffect(() => () => { if (store.state.open && store.state.sessionId === sessionId) store.update({ open: false }) }, [sessionId])

        useEffect(() => {
          if (!sessionId || preset !== 'dev-workflow') return
          const key = `${sessionId}:${mode}`
          if (modeSynced.has(key)) return
          const live = ctx.sessions.binding(sessionId)?.session
          if (!live) return
          void live.command(`/mode ${mode}`).then((result) => {
            // Only a command that actually matched synced the Host mode; the
            // marker is in-memory so a page reload or Host restart re-syncs.
            if (result?.ok && result?.value?.matched) modeSynced.add(key)
          })
        // Sync the server's mode section to the chip once per session mount.
        }, [sessionId, preset])

        if (preset !== 'dev-workflow') return null

        const label = { aria: t('aria'), light: t('light'), standard: t('standard'), deep: t('deep'), error: t('error') }
        const choose = (next) => {
          if (next === mode) return
          const previous = mode
          setMode(next); setFailed(false)
          try { localStorage.setItem(`rd-mode:${sessionId}`, next) } catch {}
          const live = ctx.sessions.binding(sessionId)?.session
          if (!live) return
          void live.command(`/mode ${next}`).then((result) => {
            if (result?.ok && result?.value?.matched) modeSynced.add(`${sessionId}:${next}`)
            if (!result?.ok || !result?.value?.matched) {
              setMode(previous); setFailed(true)
              try { localStorage.setItem(`rd-mode:${sessionId}`, previous) } catch {}
            }
          }).catch(() => { setMode(previous); setFailed(true) })
        }
        const openMenu = () => {
          if (open) { store.update({ open: false }); return }
          const rect = trigger.current?.getBoundingClientRect()
          if (!rect) return
          const width = 184
          const height = MODES.length * 32 + 8
          const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))
          const top = rect.top >= height + 8 ? rect.top - height - 6 : rect.bottom + 6
          store.update({ open: true, top, left, mode, labels: label, onSelect: choose, sessionId, triggerEl: trigger.current })
        }

        return h(React.Fragment, null,
          h('style', { key: 'rd-mode-css' }, css),
          h('button', {
            ref: trigger, type: 'button', className: 'rd-mode-chip', title: failed ? label.error : label.aria,
            'aria-label': label.aria, 'aria-haspopup': 'listbox', 'aria-expanded': open, 'aria-controls': 'rd-mode-menu',
            disabled: !sessionId, onClick: openMenu,
          },
          glyph(mode),
          h('span', { className: 'rd-mode-label' }, label[mode]),
          h('span', { className: `rd-mode-chevron${open ? ' open' : ''}` }, chevron)))
      }
    }

    /** Compact pipeline chip in the composer tool row; opens the floating panel. */
    function makeFlowChip(ctx) {
      return function FlowChip({ sessionId, t }) {
        const flow = useFlow(ctx, sessionId)
        const position = flowPosition(flow)
        const trigger = useRef(null)
        const state = useStore()
        const open = state.flowOpen && state.flowSession === sessionId
        if (!position) return null
        const text = `${position.index}/${position.total}`
        const aria = `${t('flowAria')}: ${position.phase?.label ?? ''} (${text})${position.paused ? ` · ${t('flowResume')}` : ''}`
        const toggle = () => {
          if (open) { store.update({ flowOpen: false, flowSession: null }); return }
          const rect = trigger.current?.getBoundingClientRect()
          const width = 320
          const height = 380
          const left = rect ? Math.max(8, Math.min(rect.left, window.innerWidth - width - 8)) : 12
          const top = rect ? (rect.top >= height + 8 ? rect.top - height - 6 : rect.bottom + 6) : 120
          store.update({ flowOpen: true, flowSession: sessionId, flowLeft: left, flowTop: top, open: false })
        }
        return h(React.Fragment, null,
          h('style', { key: 'rd-flow-css' }, css),
          h('button', {
            ref: trigger, type: 'button', className: `rd-flow-chip${position.paused ? ' is-paused' : ''}`,
            title: `${t('flowLabel')} · ${position.phase?.label ?? ''}${flow?.goal ? ` · ${flow.goal}` : ''}`,
            'aria-label': aria, 'aria-haspopup': 'dialog', 'aria-expanded': open,
            disabled: !sessionId, onClick: toggle,
          },
          flowGlyph,
          h('span', { className: 'rd-flow-chip-label' }, `${t('flowLabel')} ${text}`),
          position.paused ? h('span', { className: 'rd-mode-label' }, '⏸') : null))
      }
    }

    /** Floating pipeline panel: goal, phases, pause/resume, rollback and advance. */
    function FlowPanel({ t }) {
      const state = useStore()
      const flow = useFlow(ctxRef, state.flowSession)
      const ref = useRef(null)
      useEffect(() => {
        if (!state.flowOpen) return undefined
        const onPointer = (event) => {
          if (ref.current?.contains(event.target)) return
          if (event.target?.closest?.('.rd-flow-chip')) return
          store.update({ flowOpen: false, flowSession: null })
        }
        const onKey = (event) => {
          if (event.key === 'Escape') store.update({ flowOpen: false, flowSession: null })
        }
        document.addEventListener('mousedown', onPointer)
        document.addEventListener('keydown', onKey)
        return () => {
          document.removeEventListener('mousedown', onPointer)
          document.removeEventListener('keydown', onKey)
        }
      }, [state.flowOpen])
      if (!state.flowOpen) return null
      const position = flowPosition(flow)
      const phases = flow?.phases ?? []
      const current = position?.phase
      const command = (line) => runWorkflow(ctxRef, state.flowSession, line)
      return h(React.Fragment, null,
        h('style', { key: 'rd-flow-css' }, css),
        h('div', {
          ref, className: 'rd-flow-panel', role: 'dialog', 'aria-modal': 'false', 'aria-label': t('flowAria'),
          style: { left: state.flowLeft, top: state.flowTop },
        },
        h('div', { className: 'rd-flow-head' },
          h('span', { className: 'rd-flow-title' }, t('flowLabel')),
          h('button', { type: 'button', className: 'rd-flow-x', 'aria-label': t('flowClose'), onClick: () => store.update({ flowOpen: false, flowSession: null }) }, '×')),
        h('div', { className: 'rd-flow-goal' }, flow?.goal || t('flowNoGoal')),
        position === null
          ? h('div', { className: 'rd-flow-goal' }, t('flowNotStarted'))
          : h('ol', { className: 'rd-flow-phases' }, phases.map((phase, index) => h('li', {
            key: phase.id, className: `rd-flow-phase is-${index === flow.current ? 'current' : phase.status}`,
          }, h('span', { className: 'rd-flow-dot' }, index < flow.current ? '✓' : index === flow.current ? '●' : '○'),
             h('span', null, phase.label),
             phase.id === 'ui' ? h('span', { className: 'rd-flow-hint' }, t('flowUiHint')) : null))),
        flow?.checkpoint ? h('div', { className: 'rd-flow-note' }, `${t('flowCheckpoint')}: ${flow.checkpoint}`) : null,
        h('div', { className: 'rd-flow-actions' },
          h('button', { type: 'button', className: 'rd-flow-btn', disabled: !position, onClick: () => command(flow?.paused ? '/workflow resume' : '/workflow pause') },
            flow?.paused ? t('flowResume') : t('flowPause')),
          h('button', {
            type: 'button', className: 'rd-flow-btn', disabled: !position || position.current === 0,
            onClick: () => command(`/workflow rollback ${phases[Math.max(0, (flow?.current ?? 0) - 1)]?.id ?? ''}`),
          }, t('flowRollback')),
          h('button', { type: 'button', className: 'rd-flow-btn primary', disabled: !position, onClick: () => command('/workflow advance') }, t('flowAdvance'))),
        current ? h('div', { className: 'rd-flow-current' }, `${t('flowCurrent')}: ${current.label}`) : null))
    }

    /** Non-interactive progress badge in one sidebar session row. */
    function makeFlowBadge(ctx) {
      return function FlowBadge({ sessionId }) {
        const flow = useFlow(ctx, sessionId)
        const position = flowPosition(flow)
        if (!position) return null
        const text = position.paused ? '⏸' : `${position.index}/${position.total}`
        const label = `${position.index}/${position.total} · ${position.phase?.label ?? ''}${position.paused ? ' · paused' : ''}`
        return h(React.Fragment, null,
          h('style', { key: 'rd-flow-css' }, css),
          h('span', {
            className: `rd-flow-badge${position.paused ? ' is-paused' : ''}`,
            title: flow?.goal ? `${label} · ${flow.goal}` : label,
            'aria-label': label,
          }, text))
      }
    }

    return {
      inject: ['slots', 'sessions', 'locale'],
      apply(ctx) {
        ctxRef = ctx
        ctx.effect(() => ctx.locale.register('rd.mode', COPY), 'rd-workflow.mode-locale')
        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left', id: 'rd-mode', order: 30, locale: 'rd.mode',
        }, makeControl(ctx)))
        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left', id: 'rd-flow-chip', order: 31, locale: 'rd.mode',
        }, makeFlowChip(ctx)))
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay', id: 'rd-mode-menu', order: 40, locale: 'rd.mode',
        }, ModeMenu))
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay', id: 'rd-flow-panel', order: 60, locale: 'rd.mode',
        }, FlowPanel))
        ctx.slots.inject('sidebar.session.row.trailing', () => ctx.slots.register({
          name: 'sidebar.session.row.trailing', id: 'rd-flow-badge', order: 20, locale: 'rd.mode',
        }, makeFlowBadge(ctx)))
      },
    }
  },
})
