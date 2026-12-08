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
      pipeTitle: 'Pipeline', pipeOpen: 'Pipeline', pipeEmpty: 'No pipeline yet — start one with /workflow start <goal>.',
      pipeNoGoal: 'No goal set', pipeApproved: 'approved', pipeRollback: 'Roll back to here',
      pipeSummary: 'Done', pipePlan: 'Plan', pipeGate: 'Gate', pipeFeedback: 'Change requests',
      pipeFeedbackPlaceholder: 'What should change in this step? The agent only reworks this step and waits for your confirmation.',
      pipeSend: 'Send request', pipeCancel: 'Cancel', pipeApprove: 'Approve and continue',
      pipePaused: 'paused', pipeFootnote: 'The agent advances only after you approve. Feedback and rollback are recorded in this session.',
      pipeActivity: 'What happened', flowAbandoned: 'left behind', flowOpenDetail: 'open the step', flowBack: 'Back to flow', flowPending: 'not started', flowHistory: 'Previous pass', flowCurrentPass: 'This pass', flowHeadline: 'Workflow route', flowKicker: 'Pipeline · Route', flowStatePrev: 'previous pass', flowStateDone: 'done', flowHistoryLabel: 'previous', flowLegendDone: 'Done', flowLegendCurrent: 'Current', flowLegendBranch: 'Abandoned', flowLegendPending: 'Not started', pipeArtifactHint: 'UI artifact — usually belongs to the UI step', flowBranchRow: 'branch', flowRedo: 'Needs redo', flowRedoTag: 'redo', flowHistoryReadonly: 'read-only', flowChosen: 'selected', flowOptions: 'options', flowHistoryNote: 'read-only; reopening clears downstream records', flowOpenPage: 'Open the comparison page', pipeModeRegion: 'Box a region', pipeModeText: 'Point at text', pipeZoom: 'Scale', pipeTextModeHint: 'Region picking is off. Select text in the page: it fills the quote field in the drawer above automatically (copy/paste also works).', pipeQuotePlaceholder: 'Quoted passage (paste what you selected)', pipeQuoteAction: 'Quote this', pipeRegionAction: 'Comment on this area', pipeSelectHint: 'Pick a passage, or drag a box on the design, then write what should change.',
      pipeQuote: 'Selected passage', pipeArtifact: 'artifact', pipeRegion: 'Selected area', pipeResolved: 'resolved', pipeOpenState: 'open', pipeCopyCmd: 'Copy the command template', pipeNoSession: 'This conversation does not use the R&D workflow preset. Open a 研发流程 conversation, or start one with /workflow start <goal>.', pipeCopied: 'Copied', pipeConfirm: 'Roll back',
      pipeNoContent: 'No inline preview (path only)', pipeLoadingPage: 'Loading the comparison page…', pipeComment: 'Your change request', pipeSendComment: 'Send request',
      pipeApproveHint: 'Only this button marks the phase approved.', pipeUnrecorded: 'not recorded yet', pipeRollbackConfirm: 'Roll back to this step? Downstream approvals and records are cleared, and the current branch is kept as abandoned.', pipeFeedbackOpen: 'Resolve the open change requests before confirming this step.', pipeGateMissing: 'Record a gate before confirming this phase.',
    }
    const ZH = {
      label: '流程', aria: '研发流程强度', light: '轻量', standard: '标准', deep: '深度', error: '切换失败',
      flowLabel: '流程进度', flowAria: '研发流程进度', flowGoal: '目标', flowNoGoal: '未设置目标',
      flowPause: '暂停', flowResume: '继续', flowRollback: '回退一步', flowAdvance: '下一步',
      flowCurrent: '当前', flowCurrentMeta: '等待你确认', flowAbandonedMeta: '回退时放弃，仅作记录', flowCurrentLabel: '当前', flowRound: '第', flowContinue: '继续', flowArtifacts: '产物', flowRoundSuffix: '轮', flowBranchLine: '分支 · 回退时放弃', flowCanvasTools: '框选 · 文字 · 100%', flowBarRegion: '框选', flowBarText: '文字', flowConfirm: '确认通过', flowViewOption: '查看', flowChooseOption: '选择此方案', flowDiscussOption: '在此方案上讨论修改', flowBackPhase: '返回阶段', flowArtifactTitle: '方案', flowOpenBig: '大屏查看', flowDiscussion: '讨论', flowBackOption: '返回方案', flowThreadHint: '可以多轮讨论，直到修改意见明确', flowThreadEmpty: '还没有消息，先描述你要改什么。', flowThreadPlaceholder: '继续补充你的想法…', flowThreadSend: '发送', flowFinished: '已完成', flowFinishedLabel: '流程已完成', flowYou: '我', flowClose: '关闭', flowOverlayHint: '预览、选择方案，或直接开始讨论', flowBranchSnapshot: '分支快照', flowBranchReadonly: '只读分支快照', flowSwitchBranch: '切换到此分支', flowAbandonedShort: '已放弃', flowOpenDetailShort: '点击进入', flowCheckpoint: '检查点', flowNotStarted: '流程尚未开始',
      flowClose: '关闭', flowPhase: '阶段', flowUiHint: '可选设计插件',
      pipeTitle: '流程', pipeOpen: '流程', pipeEmpty: '还没有流程 —— 发 /workflow start <目标> 开始。',
      pipeNoGoal: '未设置目标', pipeApproved: '已确认', pipeRollback: '回退到此步',
      pipeSummary: '做了什么', pipePlan: '怎么规划', pipeGate: '为什么能过', pipeFeedback: '修改意见',
      pipeFeedbackPlaceholder: '这一步要怎么改？agent 只会重做这一步，改完等你确认。',
      pipeSend: '提交意见', pipeCancel: '取消', pipeApprove: '确认通过，下一步',
      pipePaused: '已暂停', pipeFootnote: '你确认后流程才会往下走；意见与回退都会记录在本会话里。',
      pipeActivity: '系统记录（实际做了什么）', flowAbandoned: '已放弃的分支', flowOpenDetail: '点击进入这一步', flowBack: '返回流程', flowPending: '未开始', flowHistory: '上一轮路径', flowCurrentPass: '本轮', flowHeadline: '流程路线', flowKicker: 'Pipeline · Route', flowStatePrev: '上一轮', flowStateDone: '已完成', flowHistoryLabel: '上一轮', flowLegendDone: '已完成', flowLegendCurrent: '当前', flowLegendBranch: '已放弃', flowLegendPending: '未开始', pipeArtifactHint: '界面类产物，通常应放在 UI 设计阶段', flowBranchRow: '分支', flowRedo: '需重做', flowRedoTag: '重做', flowHistoryReadonly: '只读', flowChosen: '已选', flowOptions: '套方案', flowHistoryNote: '只读；重开时下游记录会清空', flowOpenPage: '打开对比页面', pipeModeRegion: '框选区域', pipeModeText: '文字定位', pipeZoom: '缩放', pipeTextModeHint: '已切到文字模式：在页面里选中文字，会自动填入上方抽屉的「引用段落」（也支持复制粘贴）。', pipeQuotePlaceholder: '引用段落（粘贴你选中的文字）', pipeQuoteAction: '引用这段', pipeRegionAction: '对这块提意见', pipeSelectHint: '选中一段文字，或在设计稿上框选区域，然后写修改意见。',
      pipeQuote: '选中段落', pipeArtifact: '产物', pipeRegion: '框选区域', pipeResolved: '已解决', pipeOpenState: '待处理', pipeCopyCmd: '复制命令模板', pipeNoSession: '当前会话没有启用「研发流程」预设。请切到研发流程会话，或在新会话里发 /workflow start <目标>。', pipeCopied: '已复制', pipeConfirm: '确认回退',
      pipeNoContent: '没有内联预览（仅有路径）', pipeLoadingPage: '正在加载对比页面…', pipeComment: '修改意见', pipeSendComment: '提交意见',
      pipeApproveHint: '只有这个按钮会把阶段标记为已确认。', pipeUnrecorded: '尚未记录', pipeRollbackConfirm: '回退到这一步？下游的确认与记录会被清除，当前分支会保留为「已放弃的分支」。', pipeFeedbackOpen: '还有未解决的修改意见，处理完并标记为已解决后才能确认。', pipeGateMissing: '先记录通过依据，再确认这一阶段。',
    }
    Object.assign(EN, {"flowAbandonedShort": "abandoned", "flowArtifactTitle": "Option", "flowArtifacts": "Artifacts", "flowBackOption": "Back to option", "flowBackPhase": "Back to step", "flowBarRegion": "Box", "flowBarText": "Text", "flowBranchLine": "Branch · abandoned on rollback", "flowBranchReadonly": "read-only branch snapshot", "flowBranchRows": "history branches", "flowBranchSnapshot": "branch snapshot", "flowChooseOption": "Choose this option", "flowClosedHint": "Simple follow-ups can be done directly; start a workflow only for multi-phase work.", "flowClosedTitle": "Workflow complete", "flowCompare": "Side by side", "flowGrid": "3 columns", "flowEnlarge": "Enlarge", "flowRegionReview": "Full-screen box review", "flowUiEmpty": "No UI options yet. Generate 3–5 options to compare, choose and discuss.", "flowUiReviewHint": "Box an area on the left or type on the right; the agent edits this option each round.", "flowUiDraftPlaceholder": "What should change in this area?", "flowUiChatEmpty": "Box an area on the left, or write a change request on the right.", "flowUiChatPlaceholder": "Continue the UI change discussion…", "flowUiRefresh": "Refresh preview", "flowUiFinalize": "Finalize UI and continue", "flowUiUnresolved": "Unresolved comments", "flowUiReady": "No unresolved comments. Finalize when ready.", "flowAgentWorking": "Agent is updating this UI", "flowAgentPending": "comments pending", "flowUiDone": "Changes are in. Check the latest preview.", "flowUiCompare": "Before / after", "flowUiConfirmPending": "waiting for your confirmation", "flowUiConfirmed": "Confirmed resolved", "flowUiConfirmResolved": "Yes, resolved", "flowUiStillBroken": "Needs more work", "flowUiAgentResolvedAsk": "Agent changed this. Confirm it is resolved, or ask for another round.", "flowUiFollowup": "Not resolved yet:", "flowUiBefore": "Before", "flowUiAfter": "Current", "flowUiGenerate": "Generate options", "flowUseComparison": "Use this comparison page", "flowFit": "Fit", "flowCompareHint": "Click a column to compare, choose, or start a discussion", "flowConfirm": "Confirm", "flowContinue": "Continue", "flowEnterStep": "Enter current step", "flowCurrentLabel": "Current", "flowCurrentMeta": "waiting for your confirmation", "flowDiscussOption": "Discuss changes", "flowDiscussion": "Discussion", "flowFinished": "finished", "flowFinishedLabel": "Pipeline complete", "flowHandoff": "Handoff summary", "flowOpenBig": "Compare view", "flowOpenDetailShort": "enter", "flowRound": "round", "flowRoundSuffix": "", "flowStartNew": "Start a new goal", "flowStartGoal": "Start", "flowGoalPlaceholder": "What is the next goal?", "flowSwitchBranch": "Switch to this branch", "flowThreadEmpty": "No messages yet. Describe the change you want.", "flowThreadHint": "Keep talking until the change is clear", "flowThreadPlaceholder": "Write another message…", "flowThreadSend": "Send", "flowViewOption": "View", "flowViewHistory": "View history", "flowHistoryTitle": "Goal history", "flowCompareWorkspace": "Comparison workspace", "flowSingle": "Single", "flowSelected": "viewing", "flowChosenKeep": "Chosen", "flowChooseSelected": "Choose this option", "flowChooseFirst": "Select an option before approving", "flowHistoryScope": "This conversation · goal history", "flowGoals": "goals", "flowArchived": "archived", "flowNoHistory": "No archived goals yet. Finish a workflow and it will appear here.", "flowPhases": "phases", "flowArchiveDetail": "Archived workflow", "flowViewportDesktop": "Desktop 1440", "flowViewportMobile": "Mobile 390", "flowViewportTablet": "Tablet 768", "flowYou": "you", "modeTitle": "R&D workflow intensity", "modeChipPrefix": "Flow: ", "modeLightHint": "fewer stages", "modeStandardHint": "default gates", "modeDeepHint": "more review and evidence", "flowAgentResolved": "Agent handled this in the conversation and marked it resolved; see the chat for the details.", "flowCopied": "Copied", "flowFullscreen": "Full screen", "flowFrameError": "The page failed to load. Check the artifact path and retry.", "flowRetry": "Retry"})
    Object.assign(ZH, {"flowAbandonedShort": "已放弃", "flowArtifactTitle": "方案", "flowArtifacts": "产物", "flowBackOption": "返回方案", "flowBackPhase": "返回阶段", "flowBarRegion": "框选", "flowBarText": "文字", "flowBranchLine": "分支 · 回退时放弃", "flowBranchReadonly": "只读分支快照", "flowBranchRows": "历史分支", "flowBranchSnapshot": "分支快照", "flowChooseOption": "选择此方案", "flowClosedHint": "简单改动可直接做，多阶段工作再开启新流程。", "flowClosedTitle": "流程已完成", "flowCompare": "并排对比", "flowGrid": "三列总览", "flowEnlarge": "放大查看", "flowRegionReview": "全屏框选", "flowUiEmpty": "UI 阶段还没有方案。先生成 3–5 套，再对比、选择或讨论。", "flowUiReviewHint": "左侧框选或右侧直接输入修改意见；agent 每一轮只改这套方案。", "flowUiDraftPlaceholder": "这个区域要怎么改？", "flowUiChatEmpty": "在左侧框选一块区域，或在右侧输入修改意见。", "flowUiChatPlaceholder": "继续讨论这版 UI 的修改…", "flowUiRefresh": "刷新预览", "flowUiFinalize": "UI 定型，进入下一步", "flowUiUnresolved": "未解决意见", "flowUiReady": "意见已全部解决，可以定型。", "flowAgentWorking": "agent 正在修改这套 UI", "flowAgentPending": "条意见待处理", "flowUiDone": "修改已完成，请检查左侧最新效果。", "flowUiCompare": "改动前后对比", "flowUiConfirmPending": "条待你确认", "flowUiConfirmed": "已确认解决", "flowUiConfirmResolved": "已解决", "flowUiStillBroken": "还需修改", "flowUiAgentResolvedAsk": "agent 已修改，请确认是否解决；未解决会继续讨论。", "flowUiFollowup": "这条还没解决：", "flowUiBefore": "改动前", "flowUiAfter": "当前", "flowUiGenerate": "生成方案", "flowUseComparison": "使用插件对比页", "flowFit": "适应", "flowCompareHint": "点击一列进行对比、选择或讨论", "flowConfirm": "确认通过", "flowContinue": "继续", "flowEnterStep": "进入当前阶段", "flowCurrentLabel": "当前", "flowCurrentMeta": "等待你确认", "flowDiscussOption": "在此方案上讨论修改", "flowDiscussion": "讨论", "flowFinished": "已完成", "flowFinishedLabel": "流程已完成", "flowHandoff": "交接摘要", "flowOpenBig": "并排对比", "flowOpenDetailShort": "点击进入", "flowRound": "第", "flowRoundSuffix": "轮", "flowStartNew": "开始新目标", "flowStartGoal": "开始", "flowGoalPlaceholder": "下一个目标是什么？", "flowSwitchBranch": "切换到此分支", "flowThreadEmpty": "还没有消息，先描述你要改什么。", "flowThreadHint": "可以多轮讨论，直到修改意见明确", "flowThreadPlaceholder": "继续补充你的想法…", "flowThreadSend": "发送", "flowViewOption": "查看", "flowViewHistory": "查看历史", "flowHistoryTitle": "目标历史", "flowCompareWorkspace": "方案工作台", "flowSingle": "单列", "flowSelected": "当前查看", "flowChosenKeep": "已选择", "flowChooseSelected": "选择此方案", "flowChooseFirst": "先选择一个方案，再确认通过", "flowHistoryScope": "本对话 · 目标历史", "flowGoals": "个目标", "flowArchived": "已归档", "flowNoHistory": "还没有已完成的目标记录；完成一次流程后会自动归档。", "flowPhases": "阶段", "flowArchiveDetail": "历史流程", "flowViewportDesktop": "桌面 1440", "flowViewportMobile": "手机 390", "flowViewportTablet": "平板 768", "flowYou": "我", "modeTitle": "研发流程强度", "modeChipPrefix": "流程：", "modeLightHint": "更少阶段", "modeStandardHint": "默认门禁", "modeDeepHint": "更多评审与证据", "flowAgentResolved": "agent 已在会话中处理并标记为已解决；具体改动请回看会话。", "flowCopied": "已复制", "flowFullscreen": "全屏查看", "flowFrameError": "页面加载失败，请检查产物路径后重试。", "flowRetry": "重试"})
    const COPY = {
      zh: ZH, en: EN, ja: EN, es: EN, fr: EN, de: EN, ru: EN, pt: EN,
    }
    const MODES = ['light', 'standard', 'deep']

    /** Right-sidebar tab identity for the pipeline pane. */
    const PIPELINE_KIND = 'rd-pipeline'
    const PIPELINE_ID = '@denniszhangoiler/dsh-rd-workflow-client/pipeline'

    /** Live client context, captured in `apply` for components that receive no ctx prop. */
    /** Open the pipeline pane in the right sidebar, for a slot trigger element. */
    function openPipelinePane(ctx, element) {
      try {
        const target = ctx.sidebarRight?.commandTarget?.(element)
        if (target === undefined) {
          ctx.sidebarRight?.openTab?.(PIPELINE_KIND)
          return true
        }
        ctx.sidebarRight.openTabFromTarget(PIPELINE_KIND, target)
        return true
      } catch (error) {
        console.error('rd-workflow: cannot open the pipeline pane', error)
        return false
      }
    }

    /** Run a `/workflow` line without requiring a retained session scope. */
    function runCommand(ctx, sessionId, line) {
      try {
        const remote = ctx.remote
        if (remote?.commands?.execute) {
          void remote.commands.execute(sessionId, line, []).catch((error) => { console.error('rd-workflow: command failed', error) })
          return
        }
        void ctx.sessions?.binding?.(sessionId)?.session?.command?.(line)
      } catch {}
    }

    /** Wake the agent with one user message; the pane's buttons never act silently. */
    function runPrompt(ctx, sessionId, text) {
      try {
        const remote = ctx.remote
        if (remote?.session?.prompt) {
          const clientTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
          void remote.session.prompt({
            requestId: crypto.randomUUID(), sessionId, mode: 'queue',
            content: [{ type: 'text', text }], clientTimeZone,
          }).catch((error) => { console.error('rd-workflow: prompt failed', error) })
          return
        }
        void ctx.sessions?.binding?.(sessionId)?.session?.prompt?.([{ type: 'text', text }], 'queue')
      } catch {}
    }

    /** Record a pipeline action and (optionally) tell the agent why it happened. */
    function act(ctx, sessionId, line, message) {
      if (line) runCommand(ctx, sessionId, line)
      if (message) runPrompt(ctx, sessionId, message)
    }

    /** Round a percentage for stable wire values. */
    function pct(value) {
      return Math.max(0, Math.min(100, Math.round(value * 10) / 10))
    }

    /** Quote currently selected inside one container, or an empty string. */
    function selectionQuote(container) {
      try {
        const selection = window.getSelection?.()
        if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return ''
        const range = selection.getRangeAt(0)
        if (!container.contains(range.commonAncestorContainer)) return ''
        return selection.toString().trim().slice(0, 500)
      } catch {
        return ''
      }
    }

    /** Inject a tiny bridge so a sandboxed page can hand its selected text to the pane. */
    function withQuoteBridge(html) {
      const script = '<script>(function(){document.addEventListener("mouseup",function(){try{var s=window.getSelection();var q=s&&s.toString().trim();if(q)parent.postMessage({__rdQuote:q.slice(0,500)},"*")}catch(e){}})})();</script>'
      return html.includes('</body>') ? html.replace('</body>', `${script}</body>`) : `${html}${script}`
    }

/** Render one artifact: interactive HTML, image, or selectable text, plus region selection. */
    function ArtifactViewer({ artifact, notes, draftRegion, tall, t, sessionId, onComment, onRegionSelected, controlledMode, onModeChange, controlledZoom, onZoomChange, initialMode = 'region', showOpenPage = false }) {
      const [drag, setDrag] = useState(null)
      const [src, setSrc] = useState('')
      const [ratio, setRatio] = useState('')
      const [bubble, setBubble] = useState(null)
      const [pageSrc, setPageSrc] = useState('')
      const [pageLoading, setPageLoading] = useState(false)
      const [frameReady, setFrameReady] = useState(false)
      const [frameError, setFrameError] = useState(false)
      const [frameKey, setFrameKey] = useState(0)
      const [reloadKey, setReloadKey] = useState(0)
      const [localMode, setLocalMode] = useState(initialMode)
      const [localZoom, setLocalZoom] = useState(100)
      const mode = controlledMode ?? localMode
      const setMode = onModeChange ?? setLocalMode
      const zoom = controlledZoom ?? localZoom
      const setZoom = onZoomChange ?? setLocalZoom
      useEffect(() => { if (controlledMode === undefined) setLocalMode(initialMode) }, [artifact.id, controlledMode, initialMode])
      useEffect(() => { setFrameReady(false); setFrameError(false) }, [artifact.id, artifact.path, artifact.content])
      const dragRef = useRef(null)
      const textRef = useRef(null)

      useEffect(() => {
        if (artifact.kind !== 'image') return undefined
        setSrc('')
        setRatio('')
        const inline = typeof artifact.content === 'string' ? artifact.content : ''
        if (/^(data:|https?:)/u.test(inline)) { setSrc(inline); return undefined }
        if (!artifact.path) return undefined
        const remote = ctxRef?.remote?.workspaceFiles
        if (typeof remote?.readBytes !== 'function') return undefined
        let active = true
        let url = ''
        void remote.readBytes(sessionId, artifact.path, {}).then((result) => {
          if (result?.ok === false) {
            console.error('rd-workflow: image read failed', result.error)
            return
          }
          const data = result?.value?.data ?? result?.data
          if (!active || !(data instanceof Uint8Array)) return
          const lower = artifact.path.toLowerCase()
          const type = lower.endsWith('.jpg') || lower.endsWith('.jpeg') ? 'image/jpeg'
            : lower.endsWith('.webp') ? 'image/webp'
              : lower.endsWith('.gif') ? 'image/gif'
                : lower.endsWith('.svg') ? 'image/svg+xml' : 'image/png'
          url = URL.createObjectURL(new Blob([data], { type }))
          setSrc(url)
        }).catch((error) => { console.error('rd-workflow: image read failed', error) })
        return () => { active = false; if (url !== '') URL.revokeObjectURL(url) }
      }, [artifact.id, artifact.kind, artifact.path, artifact.content, sessionId, reloadKey])

      useEffect(() => {
        if (artifact.kind !== 'html') return undefined
        setPageSrc('')
        setPageLoading(false)
        if (typeof artifact.content === 'string' && artifact.content !== '') return undefined
        if (!artifact.path) return undefined
        const remote = ctxRef?.remote?.workspaceFiles
        if (typeof remote?.readBytes !== 'function') return undefined
        let active = true
        let url = ''
        setPageLoading(true)
        void remote.readBytes(sessionId, artifact.path, {}).then((result) => {
          if (result?.ok === false) { console.error('rd-workflow: artifact read failed', result.error); setFrameError(true); return }
          const data = result?.value?.data ?? result?.data
          if (!active || !(data instanceof Uint8Array)) return
          const html = withQuoteBridge(new TextDecoder('utf-8').decode(data))
          url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }))
          setPageSrc(url)
        }).catch((error) => { console.error('rd-workflow: artifact read failed', error) })
          .finally(() => { if (active) setPageLoading(false) })
        return () => { active = false; if (url !== '') URL.revokeObjectURL(url) }
      }, [artifact.id, artifact.kind, artifact.path, artifact.content, sessionId])

      useEffect(() => {
        const listener = (event) => {
          if (typeof event.data?.__rdQuote !== 'string') return
          const quote = event.data.__rdQuote.trim()
          if (quote !== '') setBubble({ quote, x: 50, y: 12 })
        }
        window.addEventListener('message', listener)
        return () => window.removeEventListener('message', listener)
      }, [onComment])

      const dragHandlers = {
        onMouseDown: (event) => {
          const rect = event.currentTarget.getBoundingClientRect()
          const x = ((event.clientX - rect.left) / rect.width) * 100
          const y = ((event.clientY - rect.top) / rect.height) * 100
          dragRef.current = { rect, x, y }
          setBubble(null)
          setDrag({ x: pct(x), y: pct(y), w: 0, h: 0 })
        },
        onMouseMove: (event) => {
          const start = dragRef.current
          if (!start) return
          const x = ((event.clientX - start.rect.left) / start.rect.width) * 100
          const y = ((event.clientY - start.rect.top) / start.rect.height) * 100
          const rect = { x: pct(Math.min(start.x, x)), y: pct(Math.min(start.y, y)), w: pct(Math.abs(x - start.x)), h: pct(Math.abs(y - start.y)) }
          start.value = rect
          setDrag(rect)
        },
        onMouseUp: () => {
          const start = dragRef.current
          dragRef.current = null
          if (!start) return
          const value = start.value !== undefined && start.value.w > 2 && start.value.h > 2
            ? start.value
            : { x: pct(start.x - 3), y: pct(start.y - 3), w: 6, h: 6 }
          setDrag(null)
          if (typeof onRegionSelected === 'function') onRegionSelected(value)
          else setBubble({ region: value, x: value.x + value.w, y: value.y })
        },
      }
      const marks = (notes ?? []).filter(note => note.region !== undefined).map((note, index) => h('div', {
        key: `note-${index}`,
        className: 'rd-pipe-region-rect',
        style: { left: `${note.region.x}%`, top: `${note.region.y}%`, width: `${note.region.w}%`, height: `${note.region.h}%` },
      }, h('span', { className: 'rd-pipe-region-num' }, `#${note.index}`)))
      const draw = drag !== null
        ? h('div', { className: 'rd-pipe-region-rect', style: { left: `${drag.x}%`, top: `${drag.y}%`, width: `${drag.w}%`, height: `${drag.h}%` } })
        : draftRegion
          ? h('div', { className: 'rd-pipe-region-rect is-draft', style: { left: `${draftRegion.x}%`, top: `${draftRegion.y}%`, width: `${draftRegion.w}%`, height: `${draftRegion.h}%` } })
          : null
      const modeBar = artifact.kind === 'html' && controlledMode === undefined
        ? h('div', { className: 'rd-pipe-modes' },
          h('button', { type: 'button', className: `rd-pipe-btn${mode === 'region' ? ' primary' : ''}`, onClick: () => setMode('region') }, t('pipeModeRegion')),
          h('button', { type: 'button', className: `rd-pipe-btn${mode === 'text' ? ' primary' : ''}`, onClick: () => setMode('text') }, t('pipeModeText')))
        : null
      const frame = (inner) => h('div', { className: `rd-pipe-view${tall ? ' is-tall' : ''}` },
        modeBar,
        mode === 'text' && controlledMode === undefined ? h('div', { className: 'rd-pipe-hint' }, t('pipeTextModeHint')) : null,
        artifact.kind === 'html' && controlledZoom === undefined
          ? h('div', { className: 'rd-pipe-modes' },
            h('span', { className: 'rd-pipe-hint' }, t('pipeZoom')),
            [75, 100, 125].map(level => h('button', {
              key: level, type: 'button', className: `rd-pipe-btn${zoom === level ? ' primary' : ''}`,
              onClick: () => setZoom(level),
            }, `${level}%`)))
          : null,
        h('div', { className: 'rd-pipe-frame', 'data-frame-state': frameError ? 'error' : frameReady ? 'ready' : 'loading' },
          inner,
          frameError
            ? h('div', { className: 'rd-frame-state' }, h('span', null, t('flowFrameError')), h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => { setFrameError(false); setFrameReady(false); setFrameKey(value => value + 1) } }, t('flowRetry')))
            : (!frameReady && artifact.kind === 'html' ? h('div', { className: 'rd-frame-skeleton', 'data-frame-skeleton': 'true' }, h('span', null, t('pipeLoadingPage'))) : null),
          h('div', { className: 'rd-pipe-region-layer', style: mode === 'text' ? { pointerEvents: 'none' } : undefined, ...dragHandlers }),
          mode === 'text' ? null : marks,
          mode === 'text' ? null : draw,
          bubble !== null && artifact.kind !== 'text' ? h('button', {
            type: 'button', className: 'rd-quote-bubble',
            style: { left: `${bubble.x}%`, top: `${bubble.y}%` },
            onClick: () => { const pending = bubble; setBubble(null); onComment(pending) },
          }, `↪ ${bubble.quote ? t('pipeQuoteAction') : t('pipeRegionAction')}`) : null))

      if (artifact.kind === 'html') {
        const source = typeof artifact.content === 'string' && artifact.content !== ''
          ? { srcDoc: withQuoteBridge(artifact.content) }
          : pageSrc !== '' ? { src: pageSrc } : null
        if (source === null) {
          if (frameError) {
            return h('div', { className: 'rd-pipe-frame', 'data-frame-state': 'error' },
              h('div', { className: 'rd-frame-state' },
                h('span', null, t('flowFrameError')),
                h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => { setFrameError(false); setReloadKey(value => value + 1) } }, t('flowRetry'))))
          }
          return h('div', { className: 'rd-pipe-artifact-empty' },
            pageLoading ? t('pipeLoadingPage') : t('pipeNoContent'),
            artifact.path ? ` · ${artifact.path}` : '')
        }
        const scale = zoom / 100
        return h(React.Fragment, null,
          frame(h('div', {
            className: 'rd-pipe-zoom',
            'data-zoom': zoom,
            style: { width: `${100 / scale}%`, height: `${100 / scale}%`, transform: `scale(${scale})`, transformOrigin: 'top left' },
          }, h('iframe', { className: 'rd-pipe-frame-inner', sandbox: 'allow-scripts allow-forms', title: artifact.label, ...source, key: frameKey, onLoad: () => setTimeout(() => setFrameReady(true), 400), onError: () => setFrameError(true) }))),
          showOpenPage ? h('button', {
            type: 'button', className: 'rd-pipe-btn rd-pipe-openpage',
            onClick: () => {
              try {
                const inline = typeof artifact.content === 'string' && artifact.content !== ''
                const url = inline ? URL.createObjectURL(new Blob([artifact.content], { type: 'text/html;charset=utf-8' })) : pageSrc
                if (url === '') return
                window.open(url, '_blank', 'noopener')
                if (inline) setTimeout(() => URL.revokeObjectURL(url), 60000)
              } catch (error) { console.error('rd-workflow: cannot open the comparison page', error) }
            },
          }, t('flowOpenPage')) : null)
      }
      if (artifact.kind === 'image' && src !== '') {
        return h('div', { className: 'rd-pipe-view' },
          h('div', {
            className: 'rd-pipe-frame is-image',
            style: { height: 'auto', aspectRatio: ratio === '' ? '16 / 9' : ratio },
          },
          h('img', {
            className: 'rd-pipe-frame-inner', src, alt: artifact.label, style: { objectFit: 'fill', height: 'auto' },
            onLoad: (event) => {
              const node = event.currentTarget
              if (node.naturalWidth > 0 && node.naturalHeight > 0) setRatio(`${node.naturalWidth} / ${node.naturalHeight}`)
            },
          }),
          h('div', { className: 'rd-pipe-region-layer', ...dragHandlers }),
          ...marks,
          draw))
      }
      if (typeof artifact.content === 'string' && artifact.content !== '') {
        return h('div', { className: 'rd-pipe-view' },
          h('div', { className: 'rd-pipe-text', ref: textRef, onMouseUp: () => {
            const quote = selectionQuote(textRef.current)
            if (quote === '') return
            const range = window.getSelection?.()?.rangeCount > 0 ? window.getSelection().getRangeAt(0) : null
            const box = range?.getBoundingClientRect?.()
            const host = textRef.current?.getBoundingClientRect?.()
            const x = box && host ? ((box.left + box.width / 2 - host.left) / host.width) * 100 : 50
            const y = box && host ? ((box.top - host.top) / host.height) * 100 : 8
            setBubble({ quote, x, y })
          } },
          h('pre', { className: 'rd-pipe-pre' }, artifact.content),
          bubble !== null ? h('button', {
            type: 'button', className: 'rd-quote-bubble',
            style: { left: `${bubble.x}%`, top: `${bubble.y}%` },
            onClick: () => { const pending = bubble; setBubble(null); onComment(pending) },
          }, `↪ ${t('pipeQuoteAction')}`) : null))
      }
      return h('div', { className: 'rd-pipe-artifact-empty' }, t('pipeNoContent'), artifact.path ? ` · ${artifact.path}` : '')
    }

    /** Render the handoff markdown as headings/list rows instead of raw text. */
    function HandoffView({ text }) {
      const lines = String(text ?? '').split('\n')
      const nodes = []
      lines.forEach((line, index) => {
        if (/^#\s+/u.test(line)) nodes.push(h('h3', { key: index }, line.replace(/^#\s+/u, '')))
        else if (/^##\s+/u.test(line)) nodes.push(h('h4', { key: index }, line.replace(/^##\s+/u, '')))
        else if (/^-\s+/u.test(line)) nodes.push(h('div', { key: index, className: 'rd-handoff-item' }, line.replace(/^-\s+/u, '')))
        else if (line.trim() !== '') nodes.push(h('p', { key: index }, line))
      })
      return h('div', { className: 'rd-handoff' }, nodes.length > 0 ? nodes : h('p', null, '未记录'))
    }

    /** Scaled browser-like preview of one option, with fit/100% and pan. */
    function OptionPreview({ artifact, frame, t, zoomable = true, initialZoom = 'fit' }) {
      const hostRef = useRef(null)
      const [fitScale, setFitScale] = useState(0.42)
      const [hostWidth, setHostWidth] = useState(0)
      const [zoom, setZoom] = useState(initialZoom)
      useEffect(() => {
        const host = hostRef.current
        if (!host) return undefined
        const measure = () => {
          const width = host.clientWidth
          if (width > 0) { setHostWidth(width); setFitScale(Math.min(1, width / frame.width)) }
        }
        measure()
        if (typeof ResizeObserver === 'function') {
          const observer = new ResizeObserver(measure)
          observer.observe(host)
          return () => observer.disconnect()
        }
        window.addEventListener('resize', measure)
        return () => window.removeEventListener('resize', measure)
      }, [frame.width])
      const scale = zoom === 'fit' ? fitScale : 1
      const html = typeof artifact.content === 'string' && artifact.content !== '' ? artifact.content : ''
      const contentHeight = Math.max(120, Math.round((zoom === 'fit' ? frame.height * scale : 420)))
      return h('div', { className: `rd-cmp-preview${zoom === 'fit' ? '' : ' is-actual'}`, ref: hostRef, style: { height: `${26 + contentHeight}px` } },
        h('div', { className: 'rd-cmp-browser' },
          h('span', { className: 'rd-cmp-dots' }, h('i'), h('i'), h('i')),
          h('span', { className: 'rd-cmp-url' }, artifact.label || t('flowArtifactTitle')),
          zoomable ? h('span', { className: 'rd-cmp-zoombtns' },
            h('button', { type: 'button', className: `rd-cmp-zoombtn${zoom === 'fit' ? ' is-on' : ''}`, onClick: () => setZoom('fit') }, t('flowFit')),
            h('button', { type: 'button', className: `rd-cmp-zoombtn${zoom === 'actual' ? ' is-on' : ''}`, onClick: () => setZoom('actual') }, '100%')) : null),
        h('div', { className: 'rd-cmp-canvas', style: { height: `${contentHeight}px` } },
          h('div', {
            className: 'rd-cmp-scale',
            style: { width: `${Math.round(frame.width * scale)}px`, height: `${Math.round(frame.height * scale)}px`, marginLeft: `${Math.max(0, Math.round((hostWidth - frame.width * scale) / 2))}px` },
          },
          html !== ''
            ? h('iframe', {
              className: 'rd-cmp-frame',
              title: artifact.label,
              sandbox: 'allow-scripts',
              srcDoc: withQuoteBridge(html),
              style: { width: `${frame.width}px`, height: `${frame.height}px`, transform: `scale(${scale})` },
            })
            : h('div', { className: 'rd-cmp-empty' }, h('strong', null, artifact.label), h('span', null, artifact.path || t('pipeNoContent'))))))
    }

    /** Full-viewport comparison workspace: big previews, viewport matrix, per-option actions. */
    function OptionOverlay({ phase, artifacts, chosenId, onChoose, onClose, onDiscuss, t, sessionId }) {
      const [mode, setMode] = useState('compare')
      const [viewport, setViewport] = useState('desktop')
      const [selected, setSelected] = useState(chosenId ?? artifacts[0]?.id ?? '')
      const frames = [
        { id: 'desktop', label: t('flowViewportDesktop'), width: 1440, height: 900 },
        { id: 'tablet', label: t('flowViewportTablet'), width: 768, height: 1024 },
        { id: 'mobile', label: t('flowViewportMobile'), width: 390, height: 844 },
      ]
      const frame = frames.find(item => item.id === viewport) ?? frames[0]
      const selectedArtifact = artifacts.find(item => item.id === selected) ?? artifacts[0]
      useEffect(() => {
        const onKey = (event) => { if (event.key === 'Escape') onClose() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [onClose])
      return h('div', { className: 'rd-compare', role: 'dialog', 'aria-modal': true },
        h('div', { className: 'rd-compare-head' },
          h('button', { type: 'button', className: 'rd-compare-back', onClick: onClose }, '←'),
          h('div', { className: 'rd-compare-heading' },
            h('div', { className: 'rd-compare-kicker' }, t('flowCompareWorkspace')),
            h('div', { className: 'rd-compare-title' }, phase.label),
            h('div', { className: 'rd-compare-sub' }, `${artifacts.length} ${t('flowOptions')} · ${t('flowCompareHint')}`)),
          mode === 'single'
            ? h('div', { className: 'rd-compare-tabs' }, artifacts.map((artifact, i) => h('button', {
              key: artifact.id, type: 'button', className: `rd-compare-tab${artifact.id === selected ? ' is-on' : ''}`,
              onClick: () => setSelected(artifact.id),
            }, `${String.fromCharCode(65 + i)} · ${artifact.label}`)))
            : null,
          h('div', { className: 'rd-compare-modes' },
            h('button', { type: 'button', className: `rd-compare-mode${mode === 'compare' ? ' is-on' : ''}`, onClick: () => setMode('compare') }, t('flowCompare')),
            h('button', { type: 'button', className: `rd-compare-mode${mode === 'single' ? ' is-on' : ''}`, onClick: () => setMode('single') }, t('flowSingle'))),
          h('div', { className: 'rd-compare-viewports' }, frames.map(item => h('button', {
            key: item.id, type: 'button', className: `rd-compare-viewport${viewport === item.id ? ' is-on' : ''}`,
            onClick: () => setViewport(item.id),
          }, item.label))),
          h('button', { type: 'button', className: 'rd-compare-close', onClick: onClose, 'aria-label': t('flowClose') }, '✕')),
        h('div', { className: `rd-compare-body is-${mode} is-vp-${viewport}` },
          artifacts.map((artifact, i) => h('section', {
            key: artifact.id,
            className: `rd-compare-option${artifact.id === selected ? ' is-on' : ''}${mode === 'single' && artifact.id !== selected ? ' is-hidden' : ''}`,
            onClick: () => setSelected(artifact.id),
          },
          h('header', { className: 'rd-compare-optionhead' },
            h('span', { className: 'rd-compare-letter' }, String.fromCharCode(65 + i)),
            h('div', { className: 'rd-compare-name' }, artifact.label),
            artifact.kind ? h('span', { className: 'rd-compare-kind' }, artifact.kind.toUpperCase()) : null,
            chosenId === artifact.id ? h('span', { className: 'rd-compare-chosen' }, t('flowChosen')) : null,
            artifact.id === selected ? h('span', { className: 'rd-compare-selected' }, t('flowSelected')) : null,
            h('button', { type: 'button', className: 'rd-compare-zoom', onClick: (event) => { event.stopPropagation(); setSelected(artifact.id); setMode('single') } }, t('flowEnlarge'))),
          h(OptionPreview, { artifact, frame, t }),
          h('footer', { className: 'rd-compare-optionfoot' },
            h('button', { type: 'button', className: 'rd-compare-discuss', onClick: (event) => { event.stopPropagation(); onDiscuss({ artifactId: artifact.id }) } }, t('flowDiscussOption')),
            h('button', { type: 'button', className: 'rd-compare-choose', onClick: (event) => { event.stopPropagation(); onChoose(artifact.id) } }, chosenId === artifact.id ? t('flowChosenKeep') : t('flowChooseOption')))))),
        h('div', { className: 'rd-compare-foot' },
          h('div', { className: 'rd-compare-footinfo' },
            h('strong', null, selectedArtifact?.label ?? ''),
            h('span', null, selectedArtifact ? `${selectedArtifact.kind.toUpperCase()} · ${viewport}` : '')),
          h('button', { type: 'button', className: 'rd-compare-choose primary', onClick: () => onChoose(selected) }, t('flowChooseSelected')),
          h('button', { type: 'button', className: 'rd-compare-closebtn', onClick: onClose }, t('flowClose'))))
    }

/** Flow chart page: only where the pipeline stands, with branches left behind. */
    function FlowView({ flow, t, onOpen, onHistory, onStartGoal }) {
      const [showHistory, setShowHistory] = useState(false)
      const [goalOpen, setGoalOpen] = useState(false)
      const [goalText, setGoalText] = useState('')
      const goalCardRef = useRef(null)
      const startBtnRef = useRef(null)
      useEffect(() => {
        if (!goalOpen) return undefined
        const card = goalCardRef.current
        const focusables = () => Array.from(card?.querySelectorAll('button, textarea') ?? [])
        const onKey = (event) => {
          if (event.key === 'Escape') { setGoalOpen(false); return }
          if (event.key !== 'Tab') return
          const items = focusables().filter(node => node.disabled !== true)
          if (items.length === 0) return
          const first = items[0]
          const last = items[items.length - 1]
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
        }
        window.addEventListener('keydown', onKey)
        return () => { window.removeEventListener('keydown', onKey); startBtnRef.current?.focus?.() }
      }, [goalOpen])
      const position = flowPosition(flow)
      const trail = flow.trail ?? [{ phase: flow.phases[position?.current ?? 0]?.id, status: 'current' }]
      const lastAbandoned = trail.reduce((found, entry, index) => (entry.status === 'abandoned' ? index : found), -1)
      const history = trail.slice(0, lastAbandoned + 1)
      const currentPass = trail.slice(lastAbandoned + 1)
      const trailIds = new Set(trail.map(entry => entry.phase))
      const redoIds = new Set(history.filter(entry => entry.status === 'abandoned').map(entry => entry.phase))
      const pending = flow.phases.filter(phase => !trailIds.has(phase.id) && !redoIds.has(phase.id))
      const redo = flow.phases.filter(phase => redoIds.has(phase.id))
      const currentRef = useRef(null)
      useEffect(() => {
        const node = currentRef.current
        if (node && typeof node.scrollIntoView === 'function') node.scrollIntoView({ block: 'nearest' })
      }, [flow.current, trail.length])
      const openCount = (id) => (flow.phases.find(phase => phase.id === id)?.feedback ?? []).filter(item => item.resolved !== true).length
      const approvedOf = (id) => flow.phases.find(phase => phase.id === id)?.approved === true
      const labelOf = (id) => flow.phases.find(phase => phase.id === id)?.label ?? id
      const metaOf = (id) => (flow.phases.find(phase => phase.id === id)?.summary ?? '').trim()
      const metaText = (id, kind) => {
        if (kind === 'abandoned') return ''
        const summary = metaOf(id)
        if (summary !== '') return summary
        if (kind === 'current') return t('flowCurrentMeta')
        return ''
      }
      const globalIndex = (id) => flow.phases.findIndex(phase => phase.id === id)
      const stateText = (kind, phaseId) => {
        if (kind === 'history-done') return t('flowStatePrev')
        if (kind === 'abandoned') return t('flowAbandonedShort')
        if (kind === 'current' && flow.finished === true) return t('flowFinished')
        if (kind === 'current') return `${t('flowCurrent')} · ${t('flowOpenDetailShort')}`
        if (kind === 'done') return approvedOf(phaseId) === true ? t('pipeApproved') : t('flowStateDone')
        if (kind === 'redo') return t('flowRedo')
        return t('flowPending')
      }
      const station = (entry, key, opts) => {
        const { kind, clickable, isCurrent, phaseId, feedbackCount, trailIndex } = opts
        const Tag = clickable ? 'button' : 'div'
        return h(Tag, {
          key,
          ...(clickable ? { type: 'button', onClick: () => onOpen(phaseId, trailIndex) } : {}),
          ref: isCurrent ? currentRef : null,
          className: `rd-flow-node is-${kind === 'history-done' ? 'done is-history' : kind}`,
        },
        h('span', { className: 'rd-flow-node-dot' }, kind === 'abandoned' ? '↩' : kind === 'done' || kind === 'history-done' ? '✓' : kind === 'current' ? '●' : kind === 'redo' ? '↺' : '○'),
        h('span', { className: 'rd-flow-node-body' },
          h('span', { className: 'rd-flow-node-top' },
            h('span', { className: 'rd-flow-node-num' }, String(globalIndex(phaseId) + 1).padStart(2, '0')),
            h('span', { className: 'rd-flow-node-label' }, labelOf(phaseId)),
            feedbackCount > 0 ? h('span', { className: 'rd-flow-status is-open' }, `${feedbackCount}`) : null,
            h('span', { className: 'rd-flow-node-state' }, stateText(kind, phaseId))),
          metaText(phaseId, kind) !== ''
            ? h('span', { className: 'rd-flow-node-meta' }, metaText(phaseId, kind))
            : null,
          kind === 'abandoned'
            ? h('span', { className: 'rd-flow-node-branchline' }, t('flowBranchLine'))
            : null),
        isCurrent ? h('span', { className: 'rd-flow-node-hint' }, t('flowOpenDetail')) : null,
        isCurrent ? h('span', { className: 'rd-flow-node-caret' }, '›') : null)
      }
      const currentNodes = currentPass.map((entry, index) => station(entry, `p-${index}`, {
        kind: entry.status === 'current' ? 'current' : 'done',
        clickable: true,
        isCurrent: entry.status === 'current',
        trailIndex: lastAbandoned + 1 + index,
        phaseId: entry.phase,
        feedbackCount: openCount(entry.phase),
      }))
      const historyNodes = history.map((entry, index) => station(entry, `h-${index}`, {
        kind: entry.status === 'abandoned' ? 'abandoned' : 'history-done',
        clickable: true,
        trailIndex: index,
        phaseId: entry.phase,
        feedbackCount: openCount(entry.phase),
      }))
      const redoNodes = redo.map(phase => station({ phase: phase.id, status: 'redo' }, `r-${phase.id}`, {
        kind: 'redo', clickable: false, phaseId: phase.id, feedbackCount: openCount(phase.id),
      }))
      const pendingNodes = pending.map(phase => station({ phase: phase.id, status: 'pending' }, `n-${phase.id}`, {
        kind: 'pending', clickable: false, phaseId: phase.id, feedbackCount: openCount(phase.id),
      }))
      const activePhase = flow.phases[flow.current]
      const activeFeedback = (activePhase?.feedback ?? []).filter(item => item.resolved !== true)
      const hasHandledFeedback = (activePhase?.feedback ?? []).length > 0 && activeFeedback.length === 0

      const graph = h('div', { className: 'rd-graph' },
        h('div', { className: 'rd-graph-caption' }, t('flowCurrentPass')),
        ...currentNodes,
        ...redoNodes,
        ...pendingNodes,
        historyNodes.length > 0
          ? h('div', { className: 'rd-graph-past' },
            h('div', { className: 'rd-graph-caption' }, `${t('flowHistory')} · ${t('flowAbandoned')}`),
            ...historyNodes)
          : null)
      if (flow.closed === true) {
        return h('div', { className: 'rd-flow rd-closed' },
          h('style', null, css),
          h('div', { className: 'rd-flow-panel' },
            h('div', { className: 'rd-closed-head' },
              h('div', { className: 'rd-flow-kicker' }, t('flowKicker')),
              h('div', { className: 'rd-flow-headline' }, t('flowClosedTitle')),
              h('div', { className: 'rd-flow-counter' }, `${position.total}/${position.total}`)),
            h('div', { className: 'rd-closed-body' },
              h('div', { className: 'rd-closed-stats' },
                h('div', null, h('strong', null, `${flow.phases.filter(phase => phase.approved).length}/${flow.phases.length}`), h('span', null, t('flowPhases'))),
                h('div', null, h('strong', null, `${flow.phases.reduce((n, phase) => n + (phase.artifacts?.length ?? 0), 0)}`), h('span', null, t('flowArtifacts'))),
                h('div', null, h('strong', null, `${flow.phases.filter(phase => phase.chosen).length}`), h('span', null, t('flowChosen'))),
                (flow.trail ?? []).filter(entry => entry.status === 'abandoned').length > 0
                  ? h('div', null, h('strong', null, `${(flow.trail ?? []).filter(entry => entry.status === 'abandoned').length}`), h('span', null, t('flowBranchRows')))
                  : null),
              h('div', { className: 'rd-closed-list' },
                (flow.phases ?? []).map(phase => h('button', { key: phase.id, type: 'button', className: 'rd-closed-row', onClick: () => onOpen(phase.id) },
                  h('span', null, phase.label),
                  h('em', null, phase.approved === true ? t('pipeApproved') : phase.status)))),
              h('details', { className: 'rd-closed-handoff' },
                h('summary', null, t('flowHandoff')),
                h(HandoffView, { text: flow.handoff }))),
            h('div', { className: 'rd-flow-foot' },
              (flow.history ?? []).length > 0 ? h('button', { type: 'button', className: 'rd-pipe-btn', onClick: onHistory }, t('flowHistoryTitle')) : null,
              h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => setShowHistory(value => !value) }, t('flowViewHistory')),
              h('button', { type: 'button', className: 'rd-pipe-btn primary', ref: startBtnRef, onClick: () => setGoalOpen(true) }, t('flowStartNew')),
              h('span', { className: 'rd-flow-foot-label' }, t('flowClosedHint')))),
          goalOpen
            ? h('div', { className: 'rd-goal-dialog', role: 'dialog', 'aria-modal': 'true' },
              h('div', { className: 'rd-goal-card', ref: goalCardRef },
                h('div', { className: 'rd-goal-title' }, t('flowStartNew')),
                h('div', { className: 'rd-goal-hint' }, t('flowClosedHint')),
                h('textarea', { className: 'rd-pipe-input', rows: 2, autoFocus: true, value: goalText, placeholder: t('flowGoalPlaceholder'), onChange: (event) => setGoalText(event.target.value) }),
                h('div', { className: 'rd-goal-actions' },
                  h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => setGoalOpen(false) }, t('pipeCancel')),
                  h('button', { type: 'button', className: 'rd-pipe-btn primary', disabled: goalText.trim() === '', onClick: () => { const goal = goalText.trim(); setGoalOpen(false); setGoalText(''); onStartGoal?.(goal) } }, t('flowStartGoal')))))
            : null)
      }
      return h('div', { className: 'rd-flow' },
        h('style', null, css),
        h('div', { className: 'rd-flow-panel' },
        h('div', { className: 'rd-flow-top' },
          h('div', { className: 'rd-pipe-head' },
            h('div', null,
              h('div', { className: 'rd-flow-kicker' }, t('flowKicker')),
              h('div', { className: 'rd-flow-headline' }, t('flowHeadline')),
              h('div', { className: 'rd-pipe-goal' }, flow.goal || t('pipeNoGoal'))),
            h('div', { className: 'rd-flow-headright' },
              h('span', { className: 'rd-flow-counter' }, `${String(position.index).padStart(2, '0')}/${String(position.total).padStart(2, '0')}`))),
          h('div', { className: 'rd-flow-toolbar' },
            h('button', { type: 'button', className: 'rd-pipe-pill', onClick: () => act(ctxRef, flow.sessionId, flow.paused ? '/workflow resume' : '/workflow pause') }, flow.paused ? t('flowResume') : t('flowPause')),
            h('button', { type: 'button', className: 'rd-pipe-pill', onClick: onHistory }, `${t('flowHistoryTitle')}${(flow.history ?? []).filter(item => item.closed === true).length > 0 ? ` (${(flow.history ?? []).filter(item => item.closed === true).length})` : ''}`),
            h('span', { className: 'rd-pipe-pill is-solid' }, t('flowCurrentPass'))),
          activeFeedback.length > 0
            ? h('div', { className: 'rd-agent-strip is-working' }, h('i'), `${t('flowAgentWorking')} · ${activeFeedback.length} ${t('flowAgentPending')}`)
            : (hasHandledFeedback && activePhase.approved !== true
              ? h('button', { type: 'button', className: 'rd-agent-strip is-done', onClick: () => onOpen(activePhase.id) }, `✓ ${t('flowUiDone')}`)
              : null),
          h('div', { className: 'rd-flow-progress' }, h('span', { style: { width: `${Math.round((position.index / position.total) * 100)}%` } })),
          h('div', { className: 'rd-flow-legend' },
            h('span', null, h('i', { className: 'is-done' }), t('flowLegendDone')),
            h('span', null, h('i', { className: 'is-current' }), t('flowLegendCurrent')),
            h('span', null, h('i', { className: 'is-branch' }), t('flowLegendBranch')),
            h('span', null, h('i', { className: 'is-pending' }), t('flowLegendPending')))),
        graph,
        h('div', { className: 'rd-flow-foot' },
          h('span', { className: 'rd-flow-foot-label' },
            flow.finished === true ? t('flowFinishedLabel') : `${t('flowCurrentLabel')}：${labelOf(currentPass[currentPass.length - 1]?.phase)} · ${t('flowRound')} ${history.filter(entry => entry.status === 'abandoned').length + 1}${t('flowRoundSuffix')}`),
          h('button', {
            type: 'button', className: 'rd-pipe-cta',
            onClick: () => onOpen(currentPass[currentPass.length - 1]?.phase),
          }, t('flowEnterStep'))),
        flow.checkpoint ? h('div', { className: 'rd-pipe-checkpoint' }, `${t('flowCheckpoint')}: ${flow.checkpoint}`) : null))
    }

    /** Full pipeline workspace in the right sidebar: records, artifacts, gates. */
    /** Safe shell: a tab can outlive the session it was opened for, so never
     * call session hooks without an identity and always render a visible state. */
    function PipelineBody(props) {
      const tr = typeof props.t === 'function' ? props.t : (key) => key
      if (!props.sessionId) {
        return h('div', { className: 'rd-pipe-empty' },
          h('style', null, css),
          h('div', { className: 'rd-pipe-empty-mark' }, '◌'),
          h('div', { className: 'rd-pipe-empty-title' }, tr('pipeNoSession')),
          h('div', { className: 'rd-pipe-empty-cmd' }, '/workflow start <goal>'))
      }
      return h(PipelineBodyInner, props)
    }

    function PipelineBodyInner({ sessionId, useProjection, t }) {
      const flow = useProjection('rdWorkflow')
      const [draft, setDraft] = useState(null)
      const draftRef = useRef(null)
      const inputRef = useRef(null)
      useEffect(() => {
        if (draft === null) return
        const node = draftRef.current
        if (node && typeof node.scrollIntoView === 'function') node.scrollIntoView({ block: 'center' })
        inputRef.current?.focus?.()
      }, [draft?.phase, draft?.artifact, draft?.quote, draft?.region])
      const [view, setView] = useState({ kind: 'flow' })
      const [copied, setCopied] = useState(false)
      const [rollbackTarget, setRollbackTarget] = useState(null)
      const [choices, setChoices] = useState({})
      const [docMode, setDocMode] = useState('region')
      const [docMenu, setDocMenu] = useState(false)
      const [overlay, setOverlay] = useState(null)
      const goDiscussion = (phase, artifactId, target = {}) => {
        if (phase === undefined || artifactId === undefined) return
        const existing = (phase.feedback ?? []).find(item => item.artifact === artifactId && typeof item.thread === 'string' && item.thread !== '')
        const initialDraft = target.quote !== undefined || target.region !== undefined ? { quote: target.quote, region: target.region, text: '' } : null
        setOverlay(null)
        if (phase.id === 'ui') {
          setUiDraft(initialDraft)
          setView({ kind: 'uiReview', phaseId: phase.id, artifactId, threadId: existing?.thread ?? `ui-${Date.now()}`, trailIndex: view.trailIndex })
          return
        }
        setThreadQuote(initialDraft === null ? null : { quote: target.quote, region: target.region })
        setView({ kind: 'thread', phaseId: phase.id, artifactId, threadId: existing?.thread ?? `t-${Date.now()}`, trailIndex: view.trailIndex })
      }
      const [threadText, setThreadText] = useState('')
      const [threadQuote, setThreadQuote] = useState(null)
      const [uiDraft, setUiDraft] = useState(null)
      const [reviewText, setReviewText] = useState('')
      const [uiPreviewKey, setUiPreviewKey] = useState(0)
      const [uiCompare, setUiCompare] = useState(false)
      const [uiConfirmed, setUiConfirmed] = useState([])
      const [archiveArtifact, setArchiveArtifact] = useState('')
      const [previewArtifact, setPreviewArtifact] = useState('')
      useEffect(() => {
        if (view.kind === 'uiReview') setUiConfirmed(readUiConfirmed(sessionId, view.artifactId, view.threadId))
        else setUiConfirmed([])
      }, [view.kind, view.artifactId, view.threadId, sessionId])
      useEffect(() => { setThreadText(''); setReviewText(''); setUiDraft(null); setArchiveArtifact(''); setPreviewArtifact(''); setUiPreviewKey(0); setUiCompare(false) }, [view.kind, view.threadId, view.phaseId])
      useEffect(() => {
        if (flow.closed === true) return
        if (view.kind !== 'phase' || view.id !== 'ui') return
        const uiPhase = (flow.phases ?? []).find(phase => phase.id === 'ui')
        if (uiPhase?.chosen && uiPhase.approved !== true && (uiPhase.artifacts ?? []).some(item => item.id === uiPhase.chosen)) {
          const existing = (uiPhase.feedback ?? []).find(item => item.artifact === uiPhase.chosen && typeof item.thread === 'string' && item.thread !== '')
          setView({ kind: 'uiReview', phaseId: 'ui', artifactId: uiPhase.chosen, threadId: existing?.thread ?? `ui-${uiPhase.chosen}`, trailIndex: view.trailIndex })
          return
        }
        if ((uiPhase?.artifacts ?? []).length > 0) setOverlay({ phaseId: 'ui' })
      }, [view.kind, view.id, flow.closed])
      const [docZoom, setDocZoom] = useState(100)
      useEffect(() => { setDocMode('region'); setDocZoom(100); setDocMenu(false) }, [view.kind === 'detail' ? view.id : null])
      useEffect(() => { setView({ kind: 'flow' }); setChoices({}); setDraft(null) }, [sessionId])
      const position = flowPosition(flow)
      if (!position) {
        return h('div', { className: 'rd-pipe-empty' },
          h('style', null, css),
          h('div', { className: 'rd-pipe-empty-mark' },
            h('svg', { width: 22, height: 22, viewBox: '0 0 22 22', fill: 'none', 'aria-hidden': true },
              h('circle', { cx: 11, cy: 11, r: 8, stroke: 'currentColor', strokeWidth: 1.5 }),
              h('path', { d: 'M11 6.5v5l3 2', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }))),
          h('div', { className: 'rd-pipe-empty-title' }, t('pipeEmpty')),
          h('code', { className: 'rd-pipe-empty-cmd' }, '/workflow start <goal>'),
          h('button', {
            type: 'button', className: 'rd-pipe-btn primary',
            onClick: () => {
              try {
                void navigator.clipboard?.writeText('/workflow start <goal>')
                setCopied(true)
                setTimeout(() => setCopied(false), 1500)
              } catch (error) { console.error('rd-workflow: clipboard unavailable', error) }
            },
          }, copied ? t('pipeCopied') : t('pipeCopyCmd')))
      }
      const phases = flow.phases
      const current = position.current

      const openDraft = (phase, extra = {}) => setDraft({ phase: phase.id, text: '', ...extra })
      const send = (phase, line, message) => act(ctxRef, sessionId, line, message)

      const submit = () => {
        if (draft === null) return
        const text = (draft.text ?? '').trim()
        if (text === '') return
        const phase = phases.find(item => item.id === draft.phase)
        if (!phase) return
        const artifact = (phase.artifacts ?? []).find(item => item.id === draft.artifact)
        const payload = { phase: phase.id, text }
        if (draft.artifact) payload.artifact = draft.artifact
        const localChoice = choices[phase.id]
        if (localChoice !== undefined && localChoice !== phase.chosen) payload.choose = localChoice
        if (draft.quote) payload.quote = draft.quote
        if (draft.region) payload.region = draft.region
        const details = []
        if (artifact) details.push(`产物：${artifact.label}（${artifact.id}）`)
        if (draft.quote) details.push(`选中段落：「${draft.quote}」`)
        if (draft.region) details.push(`框选区域：x=${draft.region.x}% y=${draft.region.y}% w=${draft.region.w}% h=${draft.region.h}%`)
        const message = `【流程反馈 · ${phase.label}】${details.length > 0 ? `\n${details.join('\n')}` : ''}\n意见：${text}\n请只修改「${phase.label}」里对应的产物，改完停在当前阶段等我确认；能对应上时用 pipeline 的 resolve 把这条意见标为已解决。`
        send(phase, `/workflow feedback ${JSON.stringify(payload)}`, message)
        setDraft(null)
      }

      const phaseCard = (phase, index, trailStatus) => {
        const artifacts = phase.artifacts ?? []
        const localChoice = choices[phase.id]
        const chosen = artifacts.find(item => item.id === (localChoice ?? phase.chosen)) ?? artifacts[0]
        const isChosen = artifacts.find(item => item.id === (localChoice ?? phase.chosen))?.id ?? chosen?.id
        const notes = (phase.feedback ?? [])
          .map((item, i) => ({ ...item, index: i + 1 }))
          .filter(item => item.artifact === undefined || chosen === undefined || item.artifact === chosen.id)
          .filter(item => item.region !== undefined)
        return h('section', {
          key: phase.id,
          className: `rd-pipe-phase is-${trailStatus ?? phase.status}`,
        },
        h('header', { className: 'rd-pipe-phase-head' },
          h('span', { className: 'rd-pipe-dot' }, trailStatus === 'done' ? '✓' : trailStatus === 'current' ? '●' : trailStatus === 'abandoned' ? '↩' : '○'),
          h('span', { className: 'rd-pipe-phase-label' }, `${index + 1}. ${phase.label}`),
          phase.approved ? h('span', { className: 'rd-pipe-tag ok' }, t('pipeApproved')) : null,
          index < current ? h('button', { type: 'button', className: 'rd-pipe-link', onClick: () => {
          setRollbackTarget(phase.id)
        } }, t('pipeRollback')) : null),
        true
          ? (draft !== null && draft.phase === phase.id
            ? h('div', { className: 'rd-pipe-draft', ref: draftRef },
              h('div', { className: 'rd-pipe-target' },
                draft.quote ? h('span', { className: 'rd-pipe-target-chip' }, `${t('pipeQuote')}：「${draft.quote.slice(0, 60)}${draft.quote.length > 60 ? '…' : ''}」`) : null,
                draft.region ? h('span', { className: 'rd-pipe-target-chip' }, `${t('pipeRegion')} ${draft.region.x}%,${draft.region.y}% · ${draft.region.w}×${draft.region.h}%`) : null,
                draft.artifact ? h('span', { className: 'rd-pipe-target-chip' }, (phase.artifacts ?? []).find(item => item.id === draft.artifact)?.label ?? t('pipeArtifact')) : null),
              h('input', {
                className: 'rd-pipe-input', value: draft.quote ?? '', placeholder: t('pipeQuotePlaceholder'),
                'aria-label': t('pipeQuote'),
                onChange: (event) => setDraft({ ...draft, quote: event.target.value }),
              }),
              h('textarea', {
                className: 'rd-pipe-input', rows: 3, ref: inputRef, value: draft.text ?? '', placeholder: t('pipeFeedbackPlaceholder'), 'aria-label': t('pipeComment'),
                onChange: (event) => setDraft({ ...draft, text: event.target.value }),
              }),
              h('div', { className: 'rd-pipe-actions' },
                h('button', { type: 'button', className: 'rd-pipe-btn primary', disabled: (draft.text ?? '').trim() === '', onClick: submit }, t('pipeSendComment')),
                h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => setDraft(null) }, t('pipeCancel'))))
            : h('div', { className: 'rd-pipe-actions' },
              h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => openDraft(phase) }, t('pipeFeedback')),
              index === current
                ? h('button', {
                  type: 'button', className: 'rd-pipe-btn primary',
                  disabled: !phase.gate || (phase.feedback ?? []).some(item => item.resolved !== true),
                  title: phase.gate ? '' : t('pipeGateMissing'),
                  onClick: () => { act(ctxRef, sessionId, `/workflow advance ${phase.id}${isChosen ? ` ${isChosen}` : ''}`, `【流程确认】「${phase.label}」阶段我已确认通过，请进入下一阶段。`); setView({ kind: 'flow' }) },
                }, t('pipeApprove'))
                : null,
              index === current && !phase.gate ? h('div', { className: 'rd-pipe-hint' }, t('pipeGateMissing')) : null,
              index === current && (phase.feedback ?? []).some(item => item.resolved !== true)
                ? h('div', { className: 'rd-pipe-hint' }, t('pipeFeedbackOpen'))
                : null))
          : null,
        recordRow(t('pipeSummary'), phase.summary, index === current ? t('pipeUnrecorded') : ''),
        recordRow(t('pipePlan'), phase.plan, index === current ? t('pipeUnrecorded') : ''),
        recordRow(t('pipeGate'), phase.gate, index === current ? t('pipeUnrecorded') : ''),
        (phase.evidence ?? []).length > 0
          ? h('ul', { className: 'rd-pipe-evidence' }, phase.evidence.map((item, i) => h('li', { key: i },
            `${item.label}${item.path ? ` · ${item.path}` : ''}`)))
          : null,
        null,
        artifacts.length > 0
          ? h('div', { className: 'rd-pipe-artifacts' }, artifacts.map(artifact => h('button', {
            key: artifact.id,
            type: 'button',
            className: `rd-pipe-artifact${isChosen === artifact.id ? ' is-chosen' : ''}`,
            title: artifact.note || artifact.path || artifact.label,
            onClick: () => { setChoices(previous => ({ ...previous, [phase.id]: artifact.id })) },
          },
          h('span', { className: 'rd-arte-chip-letter' }, String.fromCharCode(65 + Math.max(0, artifacts.findIndex(item => item.id === artifact.id)))),
          h('span', null, artifact.label),
          artifact.path ? h('span', { className: 'rd-pipe-artifact-path' }, artifact.path) : null)))
          : null,
        chosen
          ? h(React.Fragment, null,
            h('div', { className: 'rd-arte-head' },
              h('span', { className: 'rd-arte-letter' }, String.fromCharCode(65 + Math.max(0, artifacts.findIndex(item => item.id === chosen.id)))),
              h('strong', { className: 'rd-arte-title' }, chosen.label),
              chosen.kind === 'html' && phase.id !== 'ui' ? h('span', { className: 'rd-pipe-checkpoint' }, t('pipeArtifactHint')) : null,
              isChosen === chosen.id ? h('span', { className: 'rd-pipe-tag ok' }, t('flowChosen')) : null,
              artifacts.length > 1 ? h('span', { className: 'rd-pipe-checkpoint' }, `${Math.max(1, artifacts.findIndex(item => item.id === chosen.id) + 1)}/${artifacts.length} ${t('flowOptions')}`) : null),
            h(ArtifactViewer, {
              artifact: chosen, notes, t, sessionId, tall: true,
              draftRegion: draft !== null && draft.phase === phase.id && draft.artifact === chosen.id ? draft.region : null,
              onComment: (target) => openDraft(phase, { artifact: chosen.id, ...target }),
            }),
            h('div', { className: 'rd-pipe-hint' }, t('pipeSelectHint')))
          : null,
        (phase.activity ?? []).length > 0
          ? h('details', { className: 'rd-pipe-activity' },
            h('summary', { className: 'rd-pipe-activity-title' }, `${t('pipeActivity')} (${phase.activity.length})`),
            phase.activity.map((item, i) => h('div', { key: i, className: 'rd-pipe-activity-item' },
              h('span', { className: 'rd-pipe-activity-tool' }, item.tool),
              h('span', null, item.detail || ''))))
          : null,
        (phase.feedback ?? []).length > 0
          ? h('div', { className: 'rd-pipe-fb' }, phase.feedback.map((item, i) => h('div', {
            key: `fb-${i}`,
            className: `rd-pipe-fb-item${item.resolved === true ? ' is-resolved' : ''}`,
          },
          h('div', { className: 'rd-pipe-fb-head' },
            h('span', null, item.resolved === true ? `✓ ${t('pipeResolved')}` : t('pipeOpenState')),
            item.quote ? h('span', { className: 'rd-pipe-target-chip' }, t('pipeQuote')) : null,
            item.region ? h('span', { className: 'rd-pipe-target-chip' }, `${t('pipeRegion')} ${Math.round(item.region.x)},${Math.round(item.region.y)}`) : null),
          item.quote ? h('p', { className: 'rd-pipe-fb-quote' }, `「${item.quote}」`) : null,
          h('div', null, item.text))))
          : null,
        )
      }

      if (view.kind === 'flow') {
        return h(React.Fragment, null,
          h(FlowView, { flow: { ...flow, sessionId }, t, onOpen: (id, trailIndex) => {
            const phase = (flow.phases ?? []).find(item => item.id === id)
            if (id === 'ui' && phase?.chosen && phase.approved !== true && flow.closed !== true) {
              const existing = (phase.feedback ?? []).find(item => item.artifact === phase.chosen && typeof item.thread === 'string' && item.thread !== '')
              setView({ kind: 'uiReview', phaseId: 'ui', artifactId: phase.chosen, threadId: existing?.thread ?? `ui-${phase.chosen}`, trailIndex })
              return
            }
            setView({ kind: 'phase', id, trailIndex })
          }, onHistory: () => setView({ kind: 'history' }), onStartGoal: (goal) => { act(ctxRef, sessionId, `/workflow start ${goal}`, `【新目标】开始新流程：${goal}`); setView({ kind: 'flow' }) } }),
          overlay !== null ? h(OptionOverlay, {
            phase: phases.find(p => p.id === overlay.phaseId) ?? phases[current],
            artifacts: (phases.find(p => p.id === overlay.phaseId) ?? phases[current]).artifacts ?? [],
            chosenId: (phases.find(p => p.id === overlay.phaseId) ?? phases[current]).chosen,
            onChoose: (artifactId) => {
              setChoices(previous => ({ ...previous, [overlay.phaseId]: artifactId }))
              if (flow.closed !== true && phases[current]?.id === overlay.phaseId) act(ctxRef, sessionId, `/workflow choose ${overlay.phaseId} ${artifactId}`)
              setOverlay(null)
              const chosenPhase = phases.find(item => item.id === overlay.phaseId)
              const picked = (chosenPhase?.artifacts ?? []).find(item => item.id === artifactId)
              if (chosenPhase?.id === 'ui') goDiscussion(chosenPhase, artifactId)
              else if (picked?.kind === 'html') setView({ kind: 'artifact', phaseId: overlay.phaseId, artifactId, trailIndex: view.trailIndex, fullScreen: true, mode: 'region' })
              else setView({ kind: 'flow' })
            },
            onClose: () => setOverlay(null),
            onDiscuss: (target) => { const pid = overlay.phaseId; setOverlay(null); openDraft(phases.find(p => p.id === pid) ?? detailPhase, target) },
            t, sessionId,
            notes: [],
          }) : null)
      }
      if (view.kind === 'history') {
        const items = (flow.history ?? []).filter(item => item.closed === true)
        return h('div', { className: 'rd-doc-shell' },
          h('style', null, css),
          h('div', { className: 'rd-doc rd-historypage' },
            h('div', { className: 'rd-doc-head' },
              h('button', { type: 'button', className: 'rd-flow-back', onClick: () => setView({ kind: 'flow' }) }, `← ${t('flowBack')}`),
              h('div', { className: 'rd-doc-headmain' },
                h('div', { className: 'rd-doc-kicker' }, t('flowHistoryScope')),
                h('div', { className: 'rd-doc-title' }, `${items.length} ${t('flowGoals')}`)),
              items.length > 0 ? h('span', { className: 'rd-doc-status' }, t('flowArchived')) : null),
            h('div', { className: 'rd-doc-body' },
              items.length === 0
                ? h('div', { className: 'rd-thread-empty' }, t('flowNoHistory'))
                : items.map((item, index) => h('button', {
                  key: item.id ?? index, type: 'button', className: 'rd-history-row',
                  onClick: () => setView({ kind: 'archive', index }),
                },
                h('span', { className: 'rd-history-goal' }, item.goal || t('pipeNoGoal')),
                h('span', { className: 'rd-history-meta' }, [
                  item.closed ? t('pipeApproved') : t('flowStatePrev'),
                  `${item.phases?.length ?? 0} ${t('flowPhases')}`,
                  `${(item.phases ?? []).reduce((n, phase) => n + ((phase.artifacts ?? []).length), 0)} ${t('flowArtifacts')}`,
                  (item.phases ?? []).find(phase => phase.chosen) ? `${t('flowChosen')} ${(item.phases.find(phase => phase.chosen).artifacts ?? []).find(a => a.id === item.phases.find(phase => phase.chosen).chosen)?.label ?? ''}` : null,
                  (item.archivedAt ?? '').slice(0, 16).replace('T', ' '),
                ].filter(Boolean).join(' · ')),
                h('span', { className: 'rd-history-chevron' }, '›'))))))
      }
      if (view.kind === 'archive') {
        const entry = (flow.history ?? [])[view.index]
        if (entry === undefined) return h('div', { className: 'rd-doc-shell' }, h('style', null, css), h('div', { className: 'rd-doc' }, h('div', { className: 'rd-doc-body' }, t('flowNoHistory'))))
        return h('div', { className: 'rd-doc-shell' },
          h('style', null, css),
          h('div', { className: 'rd-doc rd-historypage' },
            h('div', { className: 'rd-doc-head' },
              h('button', { type: 'button', className: 'rd-flow-back', onClick: () => setView({ kind: 'history' }) }, `← ${t('flowHistoryTitle')}`),
              h('div', { className: 'rd-doc-headmain' },
                h('div', { className: 'rd-doc-kicker' }, `${t('flowHistoryScope')} · ${t('flowArchiveDetail')}`),
                h('div', { className: 'rd-doc-title' }, entry.goal || t('pipeNoGoal'))),
              h('span', { className: 'rd-doc-status' }, entry.closed ? t('pipeApproved') : t('flowStatePrev'))),
            h('div', { className: 'rd-doc-body' },
              h('div', { className: 'rd-doc-label' }, t('flowHandoff')),
              h('div', { className: 'rd-closed-handoff' }, h(HandoffView, { text: entry.handoff })),
              h('div', { className: 'rd-archive-branches' },
                `${t('flowBranchRows')}：`,
                (entry.trail ?? []).filter(item => item.status === 'abandoned').length === 0
                  ? '—'
                  : (entry.trail ?? []).filter(item => item.status === 'abandoned').map(item => phases.find(phase => phase.id === item.phase)?.label ?? item.phase).join('、')),
              (entry.phases ?? []).map(phase => h('button', {
                key: phase.id, type: 'button', className: 'rd-archive-phase is-clickable',
                onClick: () => setView({ kind: 'archivePhase', index: view.index, phaseId: phase.id }),
              },
              h('div', { className: 'rd-archive-title' }, phase.label, h('em', null, phase.approved ? t('pipeApproved') : phase.status)),
              phase.summary ? h('div', { className: 'rd-doc-text' }, phase.summary) : null,
              phase.chosen ? h('div', { className: 'rd-archive-gate' }, `${t('flowChosen')}：${(phase.artifacts ?? []).find(item => item.id === phase.chosen)?.label ?? phase.chosen}`) : null,
              (phase.artifacts ?? []).length > 0
                ? h('div', { className: 'rd-doc-chips' }, phase.artifacts.map((artifact, i) => h('span', { key: i, className: 'rd-doc-chip' }, `${artifact.label}（${artifact.kind}）${artifact.path ? ` · ${artifact.path}` : ''}`)))
                : null)))))
      }
      if (view.kind === 'archivePhase') {
        const entry = (flow.history ?? [])[view.index]
        const archived = (entry?.phases ?? []).find(item => item.id === view.phaseId)
        if (entry === undefined || archived === undefined) {
          return h('div', { className: 'rd-doc-shell' }, h('style', null, css), h('div', { className: 'rd-doc' }, h('div', { className: 'rd-doc-body' }, t('flowNoHistory'))))
        }
        const chosenId = archiveArtifact !== '' ? archiveArtifact : (archived.chosen ?? archived.artifacts?.[0]?.id ?? '')
        const preview = (archived.artifacts ?? []).find(item => item.id === chosenId)
        return h('div', { className: 'rd-doc-shell' },
          h('style', null, css),
          h('div', { className: 'rd-doc rd-historypage' },
            h('div', { className: 'rd-doc-head' },
              h('button', { type: 'button', className: 'rd-flow-back', onClick: () => setView({ kind: 'archive', index: view.index }) }, `← ${t('flowArchiveDetail')}`),
              h('div', { className: 'rd-doc-headmain' },
                h('div', { className: 'rd-doc-kicker' }, `${t('flowHistoryScope')} · ${t('flowArchiveDetail')}`),
                h('div', { className: 'rd-doc-title' }, archived.label)),
              h('span', { className: 'rd-doc-status' }, archived.approved ? t('pipeApproved') : archived.status)),
            h('div', { className: 'rd-doc-body' },
              h('div', { className: 'rd-doc-section' }, h('div', { className: 'rd-doc-label' }, t('pipeSummary')), h('div', { className: 'rd-doc-text' }, archived.summary || t('pipeUnrecorded'))),
              h('div', { className: 'rd-doc-section' }, h('div', { className: 'rd-doc-label' }, t('pipePlan')), h('div', { className: 'rd-doc-text' }, archived.plan || t('pipeUnrecorded'))),
              h('div', { className: 'rd-doc-section' }, h('div', { className: 'rd-doc-label' }, t('pipeGate')), h('div', { className: 'rd-doc-text' }, archived.gate || t('pipeUnrecorded'))),
              (archived.evidence ?? []).length > 0 ? h('div', { className: 'rd-doc-chips' }, archived.evidence.map((item, i) => h('span', { key: i, className: 'rd-doc-chip' }, item.label + (item.path ? ` · ${item.path}` : '')))) : null,
              (archived.artifacts ?? []).length > 0
                ? h('div', { className: 'rd-doc-section' },
                  h('div', { className: 'rd-doc-label' }, t('flowArtifacts')),
                  h('div', { className: 'rd-doc-chips' }, archived.artifacts.map(item => h('button', {
                    key: item.id, type: 'button', className: `rd-doc-chip rd-doc-chipbtn${item.id === chosenId ? ' is-on' : ''}`,
                    onClick: () => setArchiveArtifact(item.id),
                  }, `${item.id === (archived.chosen ?? '') ? '✓ ' : ''}${item.label}（${item.kind}）`))),
                  preview
                    ? (preview.kind === 'html' && typeof preview.content === 'string' && preview.content !== ''
                      ? h('iframe', { className: 'rd-archive-frame', sandbox: 'allow-scripts', srcDoc: preview.content, title: preview.label })
                      : h('div', { className: 'rd-doc-text' }, preview.path !== '' ? preview.path : t('pipeNoContent')))
                    : null)
                : null,
              (archived.feedback ?? []).length > 0
                ? h('div', { className: 'rd-doc-section' },
                  h('div', { className: 'rd-doc-label' }, t('pipeFeedback')),
                  archived.feedback.map((item, i) => h('div', { key: i, className: 'rd-doc-note' },
                    item.quote ? h('div', { className: 'rd-doc-quote' }, `「${item.quote}」`) : null,
                    h('div', null, `${item.source === 'user' ? t('flowYou') : 'agent'}${item.resolved === true ? ` · ${t('pipeResolved')}` : ''}：${item.text}`))))
                : null,
              (archived.activity ?? []).length > 0
                ? h('details', { className: 'rd-pipe-activity' },
                  h('summary', null, `${t('pipeActivity')} (${archived.activity.length})`),
                  archived.activity.map((item, i) => h('div', { key: i, className: 'rd-pipe-activity-item' }, h('span', { className: 'rd-pipe-activity-tool' }, item.tool), h('span', null, item.detail || ''))))
                : null)))
      }
      if (view.kind === 'uiReview') {
        const reviewPhase = phases.find(phase => phase.id === view.phaseId)
        const reviewArtifact = reviewPhase?.artifacts?.find(item => item.id === view.artifactId)
        if (reviewPhase === undefined || reviewArtifact === undefined) {
          return h('div', { className: 'rd-doc-shell' }, h('style', null, css), h('div', { className: 'rd-doc' }, h('div', { className: 'rd-doc-body' }, t('pipeNoContent'))))
        }
        const snapshot = readUiSnapshot(sessionId, reviewArtifact.id)
        const canCompare = typeof snapshot?.content === 'string' && snapshot.content !== '' && typeof reviewArtifact.content === 'string' && reviewArtifact.content !== '' && snapshot.content !== reviewArtifact.content
        const reviewMessages = (reviewPhase.feedback ?? []).filter(item => item.artifact === reviewArtifact.id && item.thread === view.threadId)
        const confirmedSet = new Set(uiConfirmed)
        const itemConfirmed = (item, index) => confirmedSet.has(uiConfirmKey(sessionId, reviewArtifact.id, view.threadId, item, index))
        const openReviewFeedback = reviewMessages.filter(item => item.resolved !== true)
        const unconfirmedResolved = reviewMessages.filter((item, index) => item.resolved === true && !itemConfirmed(item, index))
        const visibleNotes = (reviewPhase.feedback ?? []).filter(item => {
          if (item.artifact !== reviewArtifact.id) return false
          const index = reviewMessages.indexOf(item)
          return !(item.resolved === true && index >= 0 && itemConfirmed(item, index))
        })
        const isCurrentUi = flow.closed !== true && reviewPhase.id === phases[current]?.id
        const canFinalize = isCurrentUi && openReviewFeedback.length === 0 && unconfirmedResolved.length === 0 && Boolean(reviewPhase.gate)
        const confirmReviewItem = (item, index) => {
          const key = uiConfirmKey(sessionId, reviewArtifact.id, view.threadId, item, index)
          const next = [...new Set([...uiConfirmed, key])]
          setUiConfirmed(next)
          writeUiConfirmed(sessionId, reviewArtifact.id, view.threadId, next)
        }
        const reopenReviewItem = (item) => {
          setUiDraft({ quote: item.quote, region: item.region, text: t('flowUiFollowup') })
        }
        const sendReview = (text, quote, region) => {
          const value = String(text ?? '').trim()
          if (value === '') return
          writeUiSnapshot(sessionId, reviewArtifact)
          const payload = { phase: reviewPhase.id, text: value, artifact: reviewArtifact.id, thread: view.threadId }
          if (quote) payload.quote = quote
          if (region) payload.region = region
          act(ctxRef, sessionId,
            `/workflow feedback ${JSON.stringify(payload)}`,
            `【UI 讨论】在「${reviewPhase.label}」的「${reviewArtifact.label}」上${quote ? `引用「${quote}」` : region ? `框选区域 ${region.x}%,${region.y}%` : ''}提出修改：${value}。请直接修改该方案，回复改了什么，完成后用 resolve 标记对应条目。`)
          setReviewText('')
          setUiDraft(null)
        }
        const finalizeUi = async () => {
          if (!canFinalize) return
          const remote = ctxRef?.remote?.commands
          try {
            if (remote?.execute) {
              try { await remote.execute(sessionId, `/workflow choose ui ${reviewArtifact.id}`, []) } catch (error) { console.error('rd-workflow: UI choose failed', error) }
              await remote.execute(sessionId, '/workflow advance ui', [])
            } else {
              runCommand(ctxRef, sessionId, `/workflow choose ui ${reviewArtifact.id}`)
              runCommand(ctxRef, sessionId, '/workflow advance ui')
            }
          } catch (error) {
            console.error('rd-workflow: UI finalize failed', error)
            return
          }
          runPrompt(ctxRef, sessionId, `【UI 定稿】「${reviewArtifact.label}」已确认修改完毕，UI 已定型。请进入开发实现阶段，按该方案实现。`)
          setView({ kind: 'flow' })
        }
        return h('div', { className: 'rd-ui-review' },
          h('style', null, css),
          h('div', { className: 'rd-ui-review-head' },
            h('button', { type: 'button', className: 'rd-flow-back', onClick: () => setView({ kind: 'flow' }) }, `← ${t('flowBack')}`),
            h('div', { className: 'rd-ui-review-headmain' },
              h('div', { className: 'rd-ui-review-kicker' }, `${t('flowDiscussion')} · ${reviewPhase.label}`),
              h('div', { className: 'rd-ui-review-title' }, reviewArtifact.label),
              h('div', { className: 'rd-ui-review-sub' }, t('flowUiReviewHint'))),
            h('div', { className: 'rd-ui-review-actions' },
              (reviewPhase.artifacts ?? []).length > 1 ? h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => setOverlay({ phaseId: reviewPhase.id }) }, t('flowCompare')) : null,
              canCompare ? h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => setUiCompare(true) }, t('flowUiCompare')) : null,
              h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => setUiPreviewKey(value => value + 1) }, t('flowUiRefresh')),
              canFinalize
                ? h('button', { type: 'button', className: 'rd-pipe-btn primary', onClick: finalizeUi }, t('flowUiFinalize'))
                : h('button', { type: 'button', className: 'rd-pipe-btn primary', disabled: true, title: !isCurrentUi ? t('flowStatePrev') : !reviewPhase.gate ? t('pipeGateMissing') : t('flowUiUnresolved') }, (openReviewFeedback.length + unconfirmedResolved.length) > 0 ? `${t('flowUiFinalize')} · ${openReviewFeedback.length + unconfirmedResolved.length}` : t('flowUiFinalize')))),
          openReviewFeedback.length > 0
            ? h('div', { className: 'rd-agent-strip is-working' }, h('i'), `${t('flowAgentWorking')} · ${openReviewFeedback.length} ${t('flowAgentPending')}`)
            : (reviewMessages.length > 0
              ? h('div', { className: 'rd-agent-strip is-done' },
                h('span', null, `✓ ${t('flowUiDone')}${unconfirmedResolved.length > 0 ? ` · ${unconfirmedResolved.length} ${t('flowUiConfirmPending')}` : ''}`),
                canCompare ? h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => setUiCompare(true) }, t('flowUiCompare')) : null)
              : null),
          h('div', { className: 'rd-ui-review-body' },
            h('section', { className: 'rd-ui-review-left' },
              h(ArtifactViewer, {
                key: `${reviewArtifact.id}-${uiPreviewKey}-${reviewMessages.filter(item => item.resolved === true).length}`,
                artifact: reviewArtifact,
                notes: visibleNotes,
                t, sessionId, tall: true, initialMode: 'region',
                onRegionSelected: (region) => setUiDraft({ region, text: '' }),
                onComment: (target) => setUiDraft({ quote: target.quote, region: target.region, text: '' }),
              }),
              uiDraft !== null
                ? h('div', { className: 'rd-ui-draft' },
                  h('div', { className: 'rd-ui-draft-head' },
                    uiDraft.quote ? `「${uiDraft.quote}」` : uiDraft.region ? `区域 ${uiDraft.region.x}%,${uiDraft.region.y}% · ${uiDraft.region.w}×${uiDraft.region.h}%` : t('flowUiFollowup')),
                  h('textarea', { className: 'rd-pipe-input', rows: 2, autoFocus: true, value: uiDraft.text ?? '', placeholder: t('flowUiDraftPlaceholder'), onChange: (event) => setUiDraft({ ...uiDraft, text: event.target.value }) }),
                  h('div', { className: 'rd-ui-draft-actions' },
                    h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => setUiDraft(null) }, t('pipeCancel')),
                    h('button', { type: 'button', className: 'rd-pipe-btn primary', disabled: (uiDraft.text ?? '').trim() === '', onClick: () => sendReview(uiDraft.text, uiDraft.quote, uiDraft.region) }, t('flowThreadSend'))))
                : null),
            h('aside', { className: 'rd-ui-review-right' },
              h('div', { className: 'rd-ui-chat' },
                reviewMessages.length === 0
                  ? h('div', { className: 'rd-ui-chat-empty' }, t('flowUiChatEmpty'))
                  : reviewMessages.map((item, i) => h('div', { key: i, className: `rd-ui-msg${item.resolved === true ? ' is-resolved' : ''}` },
                    h('div', { className: 'rd-ui-msg-meta' }, `${item.source === 'user' ? t('flowYou') : 'agent'}${item.resolved === true ? ` · ${t('pipeResolved')}` : ''}`),
                    item.quote ? h('div', { className: 'rd-thread-quote' }, `「${item.quote}」`) : null,
                    item.region ? h('div', { className: 'rd-thread-quote' }, `区域 ${item.region.x}%,${item.region.y}% · ${item.region.w}×${item.region.h}%`) : null,
                    h('div', { className: 'rd-ui-msg-text' }, item.text),
                    item.resolved === true
                      ? (itemConfirmed(item, i)
                        ? h('div', { className: 'rd-ui-confirmed' }, `✓ ${t('flowUiConfirmed')}`)
                        : h('div', { className: 'rd-ui-confirm-row' },
                          h('span', { className: 'rd-thread-agentnote' }, t('flowUiAgentResolvedAsk')),
                          h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => confirmReviewItem(item, i) }, t('flowUiConfirmResolved')),
                          h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => reopenReviewItem(item) }, t('flowUiStillBroken'))))
                      : null))),
              h('div', { className: 'rd-ui-review-compose' },
                h('textarea', { className: 'rd-pipe-input', rows: 3, value: reviewText, placeholder: t('flowUiChatPlaceholder'), onChange: (event) => setReviewText(event.target.value) }),
                h('div', { className: 'rd-ui-compose-actions' },
                  h('button', { type: 'button', className: 'rd-pipe-btn primary', disabled: reviewText.trim() === '', onClick: () => sendReview(reviewText) }, t('flowThreadSend')))),
              h('div', { className: 'rd-ui-review-foot' },
                openReviewFeedback.length > 0
                  ? h('span', { className: 'rd-ui-review-note' }, `${t('flowUiUnresolved')}：${openReviewFeedback.length}`)
                  : unconfirmedResolved.length > 0
                    ? h('span', { className: 'rd-ui-review-note' }, `${t('flowUiConfirmPending')}：${unconfirmedResolved.length}`)
                    : h('span', { className: 'rd-ui-review-note' }, canFinalize ? t('flowUiReady') : isCurrentUi ? t('pipeGateMissing') : t('flowStatePrev')),
                h('button', { type: 'button', className: 'rd-pipe-btn primary', disabled: !canFinalize, onClick: finalizeUi }, t('flowUiFinalize'))))),
          overlay !== null
            ? h(OptionOverlay, {
              phase: reviewPhase,
              artifacts: reviewPhase.artifacts,
              chosenId: reviewPhase.chosen,
              onChoose: (artifactId) => {
                setOverlay(null)
                setChoices(previous => ({ ...previous, [reviewPhase.id]: artifactId }))
                if (isCurrentUi) act(ctxRef, sessionId, `/workflow choose ${reviewPhase.id} ${artifactId}`)
                goDiscussion(reviewPhase, artifactId)
              },
              onClose: () => setOverlay(null),
              onDiscuss: (target) => { setOverlay(null); goDiscussion(reviewPhase, target.artifactId, target) },
              t, sessionId, notes: reviewPhase.feedback ?? [],
            })
            : null,
          uiCompare && canCompare
            ? h('div', { className: 'rd-ui-compare-modal' },
              h('div', { className: 'rd-ui-compare-head' }, h('strong', null, t('flowUiCompare')), h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => setUiCompare(false) }, t('flowClose'))),
              h('div', { className: 'rd-ui-compare-grid' },
                h('section', null, h('div', { className: 'rd-doc-label' }, t('flowUiBefore')), h('iframe', { className: 'rd-ui-compare-frame', sandbox: 'allow-scripts', srcDoc: snapshot.content, title: t('flowUiBefore') })),
                h('section', null, h('div', { className: 'rd-doc-label' }, t('flowUiAfter')), h('iframe', { className: 'rd-ui-compare-frame', sandbox: 'allow-scripts', srcDoc: reviewArtifact.content, title: t('flowUiAfter') }))))
            : null)
      }
      if (view.kind === 'thread') {
        const threadPhase = phases.find(phase => phase.id === view.phaseId)
        const threadArtifact = threadPhase?.artifacts?.find(item => item.id === view.artifactId)
        const messages = (threadPhase?.feedback ?? []).filter(item => item.artifact === view.artifactId && item.thread === view.threadId)
        const sendMessage = () => {
          const text = threadText.trim()
          if (text === '' || threadPhase === undefined || threadArtifact === undefined) return
          const payload = { phase: threadPhase.id, text, artifact: threadArtifact.id, thread: view.threadId }
          if (threadQuote?.quote) payload.quote = threadQuote.quote
          if (threadQuote?.region) payload.region = threadQuote.region
          act(ctxRef, sessionId,
            `/workflow feedback ${JSON.stringify(payload)}`,
            `【方案讨论】在「${threadPhase.label}」的「${threadArtifact.label}」上继续讨论：${text}${threadQuote?.quote ? `（引用：${threadQuote.quote}）` : ''} 请回复并处理这些修改意见，完成后用 resolve 标记对应条目。`)
          setThreadText('')
          setThreadQuote(null)
        }
        return h('div', { className: 'rd-doc-shell' },
          h('style', null, css),
          h('div', { className: 'rd-doc rd-threadpage' },
            h('div', { className: 'rd-doc-head' },
              h('button', { type: 'button', className: 'rd-flow-back', onClick: () => setView({ kind: 'artifact', phaseId: view.phaseId, artifactId: view.artifactId, trailIndex: view.trailIndex }) }, `← ${t('flowBackOption')}`),
              h('div', { className: 'rd-doc-headmain' },
                h('div', { className: 'rd-doc-kicker' }, `${t('flowDiscussion')} · ${threadPhase?.label ?? ''}`),
                h('div', { className: 'rd-doc-title' }, threadArtifact?.label ?? ''),
                h('div', { className: 'rd-doc-sub' }, t('flowThreadHint'))),
              h('span', { className: 'rd-doc-status' }, `${messages.filter(item => item.resolved !== true).length} ${t('pipeOpenState')}`)),
            h('div', { className: 'rd-doc-body rd-thread-body' },
              threadQuote !== null
                ? h('div', { className: 'rd-thread-quoted is-top' },
                  threadQuote.quote ? `「${threadQuote.quote}」` : `区域 ${threadQuote.region?.x}%,${threadQuote.region?.y}% · ${threadQuote.region?.w}×${threadQuote.region?.h}%`)
                : null,
              threadArtifact?.kind === 'html' && typeof threadArtifact.content === 'string' && threadArtifact.content !== ''
                ? h('iframe', { className: 'rd-thread-preview', sandbox: 'allow-scripts', srcDoc: threadArtifact.content, title: threadArtifact.label })
                : null,
              messages.length === 0
                ? h('div', { className: 'rd-thread-empty' }, t('flowThreadEmpty'))
                : messages.map((item, i) => h('div', { key: i, className: `rd-thread-msg${item.resolved === true ? ' is-resolved' : ''}` },
                  h('div', { className: 'rd-thread-meta' }, `${item.source === 'user' ? t('flowYou') : 'agent'}${item.resolved === true ? ` · ${t('pipeResolved')}` : ''}`),
                  item.quote ? h('div', { className: 'rd-thread-quote' }, `「${item.quote}」`) : null,
                  h('div', { className: 'rd-thread-text' }, item.text),
                  item.resolved === true ? h('div', { className: 'rd-thread-agentnote' }, t('flowAgentResolved')) : null))),
              threadQuote !== null
                ? h('div', { className: 'rd-thread-quoted' },
                  threadQuote.quote ? `「${threadQuote.quote}」` : `区域 ${threadQuote.region?.x}%,${threadQuote.region?.y}% · ${threadQuote.region?.w}×${threadQuote.region?.h}%`)
                : null,
              h('div', { className: 'rd-thread-composer' },
                h('textarea', {
                  className: 'rd-pipe-input', rows: 3, value: threadText,
                  placeholder: t('flowThreadPlaceholder'),
                  onChange: (event) => setThreadText(event.target.value),
                }),
                h('button', { type: 'button', className: 'rd-pipe-btn primary', disabled: threadText.trim() === '', onClick: sendMessage }, t('flowThreadSend')))),
            h('div', { className: 'rd-doc-foot', style: { flexWrap: 'wrap' } },
              h('span', { className: 'rd-doc-foot-space' })))
      }
      if (view.kind === 'artifact') {
        const pagePhase = phases.find(phase => phase.id === view.phaseId)
        const pageArtifact = pagePhase?.artifacts?.find(item => item.id === view.artifactId)
        if (pagePhase === undefined || pageArtifact === undefined) {
          return h('div', { className: 'rd-doc-shell' }, h('style', null, css), h('div', { className: 'rd-doc' }, h('div', { className: 'rd-doc-body' }, t('pipeNoContent'))))
        }
        return h(React.Fragment, null,
          h('div', { className: `rd-doc-shell${view.fullScreen === true ? ' is-fullscreen' : ''}` },
          h('style', null, css),
          h('div', { className: 'rd-doc rd-artpage' },
            h('div', { className: 'rd-doc-head' },
              h('button', { type: 'button', className: 'rd-flow-back', onClick: () => setView({ kind: 'phase', id: pagePhase.id, trailIndex: view.trailIndex }) }, `← ${t('flowBackPhase')}`),
              h('div', { className: 'rd-doc-headmain' },
                h('div', { className: 'rd-doc-kicker' }, `${t('flowArtifactTitle')} · ${pagePhase.label}`),
                h('div', { className: 'rd-doc-title' }, pageArtifact.label),
                h('div', { className: 'rd-doc-sub' }, flow.goal || t('pipeNoGoal')),
                (pagePhase.artifacts ?? []).length > 1
                  ? h('div', { className: 'rd-doc-headtabs' }, pagePhase.artifacts.map((artifact, i) => h('button', {
                    key: artifact.id, type: 'button',
                    className: `rd-doc-headtab${artifact.id === pageArtifact.id ? ' is-on' : ''}`,
                    onClick: () => setView({ kind: 'artifact', phaseId: pagePhase.id, artifactId: artifact.id, trailIndex: view.trailIndex }),
                  }, `${String.fromCharCode(65 + i)} · ${artifact.label}`)))
                  : null),
              h('span', { className: 'rd-doc-status' }, pageArtifact.kind.toUpperCase()),
              pageArtifact.kind === 'html' && typeof pageArtifact.content === 'string' && pageArtifact.content !== ''
                ? h('button', { type: 'button', className: 'rd-doc-headbtn', onClick: () => {
                  try {
                    const title = String(pageArtifact.label || t('flowArtifactTitle')).replace(/[<>&]/gu, '')
                    const source = /<title[\s>]/iu.test(pageArtifact.content)
                      ? pageArtifact.content
                      : pageArtifact.content.replace(/<head([^>]*)>/iu, `<head$1><title>${title}</title>`)
                    const html = /<head[\s>]/iu.test(source) && /<title[\s>]/iu.test(source) ? source : `<!doctype html><html><head><title>${title}</title></head><body>${pageArtifact.content}</body></html>`
                    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }))
                    window.open(url, '_blank', 'noopener')
                    setTimeout(() => URL.revokeObjectURL(url), 60000)
                  } catch (error) { console.error('rd-workflow: cannot open fullscreen', error) }
                } }, t('flowFullscreen'))
                : null),
            h('div', { className: 'rd-doc-body rd-artpage-body' },
              h(ArtifactViewer, {
                artifact: pageArtifact, notes: (pagePhase.feedback ?? []).filter(item => item.artifact === pageArtifact.id).map((item, i) => ({ ...item, index: i + 1 })), t, sessionId, tall: true, initialMode: view.mode === 'region' ? 'region' : 'text',
                draftRegion: draft !== null && draft.phase === pagePhase.id && draft.artifact === pageArtifact.id ? draft.region : null,
                onComment: (target) => goDiscussion(pagePhase, pageArtifact.id, target),
              })),
            h('div', { className: 'rd-doc-foot', style: { flexWrap: 'wrap' } },
              h('button', {
                type: 'button', className: 'rd-pipe-btn primary',
                disabled: pagePhase.chosen === pageArtifact.id,
                onClick: () => {
                  setChoices(previous => ({ ...previous, [pagePhase.id]: pageArtifact.id }))
                  if (flow.closed !== true && pagePhase.id === phases[current]?.id) act(ctxRef, sessionId, `/workflow choose ${pagePhase.id} ${pageArtifact.id}`)
                },
              }, pagePhase.chosen === pageArtifact.id ? t('flowChosenKeep') : t('flowChooseOption')),
              h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => goDiscussion(pagePhase, pageArtifact.id) }, t('flowDiscussOption')),
              h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => setOverlay({ phaseId: pagePhase.id, artifactId: pageArtifact.id }) }, t('flowOpenBig'))))),
          overlay !== null ? h(OptionOverlay, {
            phase: pagePhase, artifacts: pagePhase.artifacts, chosenId: pagePhase.chosen,
            onChoose: (artifactId) => {
              setChoices(previous => ({ ...previous, [pagePhase.id]: artifactId }))
              if (flow.closed !== true && pagePhase.id === phases[current]?.id) act(ctxRef, sessionId, `/workflow choose ${pagePhase.id} ${artifactId}`)
              setOverlay(null)
              const picked = (pagePhase.artifacts ?? []).find(item => item.id === artifactId)
              if (pagePhase.id === 'ui') goDiscussion(pagePhase, artifactId)
              else if (picked?.kind === 'html') setView({ kind: 'artifact', phaseId: pagePhase.id, artifactId, trailIndex: view.trailIndex, fullScreen: true, mode: 'region' })
              else setView({ kind: 'flow' })
            },
            onClose: () => setOverlay(null),
            onDiscuss: (target) => goDiscussion(pagePhase, target.artifactId ?? target.artifact, target),
            t, sessionId, notes: [],
          }) : null)
      }
      const detailIndex = Math.max(0, phases.findIndex(phase => phase.id === view.id))
      const basePhase = phases[detailIndex] ?? phases[current]
      const explicitEntry = typeof view.trailIndex === 'number' ? (flow.trail ?? [])[view.trailIndex] : undefined
      const historical = explicitEntry !== undefined && explicitEntry.snapshot !== undefined && explicitEntry.status !== 'current'
      const detailPhase = historical ? { ...basePhase, ...explicitEntry.snapshot, approved: false } : basePhase
      const trailEntry = explicitEntry !== undefined ? explicitEntry : [...(flow.trail ?? [])].reverse().find(entry => entry.phase === detailPhase.id)
      const trailStatus = trailEntry?.status ?? detailPhase.status
      const detailArtifacts = detailPhase.artifacts ?? []
      const chosenId = choices[detailPhase.id] ?? detailPhase.chosen ?? ''
      const detailChosen = detailArtifacts.find(item => item.id === chosenId) ?? (detailArtifacts.length === 1 ? detailArtifacts[0] : undefined)
      const detailNotes = (detailPhase.feedback ?? [])
        .map((item, i) => ({ ...item, index: i + 1 }))
        .filter(item => item.region !== undefined)
      const openFeedback = (detailPhase.feedback ?? []).filter(item => item.resolved !== true)
      const canConfirm = trailStatus === 'current' && !historical && detailPhase.approved !== true && flow.closed !== true && !((detailArtifacts.length >= 2) && (choices[detailPhase.id] ?? detailPhase.chosen ?? '') === '')
      const statusLabel = flow.closed === true ? t('flowFinished') : historical ? t('flowBranchSnapshot') : detailPhase.approved ? t('pipeApproved') : trailStatus === 'current' ? t('flowCurrent') : trailStatus === 'abandoned' ? t('flowAbandoned') : t('flowStatePrev')
      const record = (label, value) => h('section', { className: 'rd-doc-sec' },
        h('div', { className: 'rd-doc-label' }, label),
        h('div', { className: value ? 'rd-doc-text' : 'rd-doc-text is-empty' }, value || t('pipeUnrecorded')))
      const evidence = (detailPhase.evidence ?? []).length > 0
        ? h('div', { className: 'rd-doc-chips' }, detailPhase.evidence.map((item, i) => h('button', { key: i, type: 'button', className: 'rd-doc-chip', title: item.path || item.label, onClick: (event) => { try { void navigator.clipboard?.writeText(item.path || item.label) } catch (error) { console.error('rd-workflow: clipboard unavailable', error) } const node = event.currentTarget; const previous = node.innerText; node.innerText = t('flowCopied'); setTimeout(() => { node.innerText = previous }, 1200) } }, item.label + (item.path ? ` · ${item.path}` : ''))))
        : null
      return h('div', { className: 'rd-doc-shell' },
        h('style', null, css),
        h('div', { className: 'rd-doc' },
        h('div', { className: 'rd-doc-head' },
          h('button', { type: 'button', className: 'rd-flow-back', onClick: () => setView({ kind: 'flow' }) }, `← ${t('flowBack')}`),
          h('div', { className: 'rd-doc-headmain' },
            h('div', { className: 'rd-doc-kicker' }, `Pipeline · Step ${String(detailIndex + 1).padStart(2, '0')}`),
            h('div', { className: 'rd-doc-title' }, detailPhase.label),
            h('div', { className: 'rd-doc-sub' }, flow.goal || t('pipeNoGoal'))),
          h('span', { className: 'rd-doc-status' }, statusLabel)),
        h('div', { className: 'rd-doc-body' },
          overlay !== null ? h(OptionOverlay, {
            phase: detailPhase, artifacts: detailArtifacts, chosenId: detailChosen?.id,
            onChoose: (artifactId) => {
              setChoices(previous => ({ ...previous, [detailPhase.id]: artifactId }))
              if (flow.closed !== true && detailPhase.id === phases[current]?.id) act(ctxRef, sessionId, `/workflow choose ${detailPhase.id} ${artifactId}`)
              setOverlay(null)
              const picked = detailArtifacts.find(item => item.id === artifactId)
              if (detailPhase.id === 'ui') goDiscussion(detailPhase, artifactId)
              else if (picked?.kind === 'html') setView({ kind: 'artifact', phaseId: detailPhase.id, artifactId, trailIndex: view.trailIndex, fullScreen: true, mode: 'region' })
              else setView({ kind: 'flow' })
            },
            onClose: () => setOverlay(null),
            onDiscuss: (target) => goDiscussion(detailPhase, target.artifactId ?? target.artifact, target),
            t, sessionId, notes: [],
          }) : null,
          h('div', { className: 'rd-doc-meta' }, `${flow.goal || t('pipeNoGoal')} · ${detailIndex + 1}/${phases.length} · ${historical ? t('flowBranchReadonly') : detailPhase.approved ? t('pipeApproved') : t('flowCurrentMeta')}`),
          record(t('pipeSummary'), detailPhase.summary),
          record(t('pipePlan'), detailPhase.plan),
          record(t('pipeGate'), detailPhase.gate),
          evidence,
          detailPhase.id === 'ui' && detailArtifacts.length === 0
            ? h('div', { className: 'rd-ui-empty' },
              h('div', null, t('flowUiEmpty')),
              h('button', {
                type: 'button', className: 'rd-pipe-btn primary',
                onClick: () => act(ctxRef, sessionId, '', '【UI 方案】当前 UI 阶段还没有方案。请生成 3–5 套不同风格的 HTML 方案，注册到 UI 阶段，并打开对比工作台；不要只写文字说明。'),
              }, t('flowUiGenerate')))
            : null,
          detailArtifacts.length > 0
            ? h('section', { className: 'rd-doc-sec' },
              h('div', { className: 'rd-doc-labelrow' },
                h('span', { className: 'rd-doc-label' }, t('flowArtifacts')),
                h('div', { className: 'rd-doc-headerbtns' },
                  detailArtifacts.length > 0
                    ? h('button', { type: 'button', className: 'rd-pipe-btn rd-doc-bigbtn', onClick: () => setView({ kind: 'artifact', phaseId: detailPhase.id, artifactId: detailChosen?.id ?? detailArtifacts[0].id, trailIndex: view.trailIndex, fullScreen: true, mode: 'region' }) }, t('flowRegionReview'))
                    : null,
                  h('button', { type: 'button', className: 'rd-pipe-btn rd-doc-bigbtn', onClick: () => setOverlay({ phaseId: detailPhase.id }) }, t('flowOpenBig')))),
              detailArtifacts.length > 1
                ? h('div', { className: 'rd-doc-gallerytabs' },
                  h('div', { className: 'rd-doc-tabs' }, detailArtifacts.map((artifact, i) => h('button', {
                    key: artifact.id, type: 'button',
                    className: `rd-doc-tab${(previewArtifact !== '' ? previewArtifact : detailChosen?.id) === artifact.id ? ' is-on' : ''}`,
                    onClick: () => setPreviewArtifact(artifact.id),
                  }, h('b', null, String.fromCharCode(65 + i)), h('span', { className: 'rd-doc-tab-sep' }, '·'), artifact.label, detailChosen?.id === artifact.id ? h('em', { className: 'rd-doc-tab-chosen' }, t('flowChosen')) : null))),
                  (() => {
                    const previewId = previewArtifact !== '' ? previewArtifact : (detailChosen?.id ?? detailArtifacts[0]?.id ?? '')
                    const preview = detailArtifacts.find(item => item.id === previewId) ?? detailArtifacts[0]
                    return h('div', { className: 'rd-doc-canvas' },
                      h('div', { className: 'rd-doc-galactions' },
                        h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => setView({ kind: 'artifact', phaseId: detailPhase.id, artifactId: preview.id, trailIndex: view.trailIndex }) }, t('flowViewOption')),
                        h('button', { type: 'button', className: 'rd-pipe-btn primary', disabled: detailChosen?.id === preview.id, onClick: () => { setChoices(previous => ({ ...previous, [detailPhase.id]: preview.id })); setPreviewArtifact(preview.id); if (detailPhase.id === phases[current]?.id) act(ctxRef, sessionId, `/workflow choose ${detailPhase.id} ${preview.id}`); if (detailPhase.id === 'ui') goDiscussion(detailPhase, preview.id)
                        else if (preview.kind === 'html') setView({ kind: 'artifact', phaseId: detailPhase.id, artifactId: preview.id, trailIndex: view.trailIndex, fullScreen: true, mode: 'region' }) } }, detailChosen?.id === preview.id ? t('flowChosenKeep') : t('flowChooseOption'))),
                      h(OptionPreview, { artifact: preview, frame: { id: 'doc', label: '', width: 1440, height: 900 }, t, initialZoom: 'actual' }))
                  })())
                : h(React.Fragment, null,
              h('div', { className: 'rd-doc-tabs' }, detailArtifacts.map((artifact, i) => h('button', {
                key: artifact.id, type: 'button',
                className: `rd-doc-tab${(detailChosen?.id === artifact.id) ? ' is-on' : ''}`,
                onClick: () => setChoices(previous => ({ ...previous, [detailPhase.id]: artifact.id })),
              }, h('b', null, String.fromCharCode(65 + i)), h('span', { className: 'rd-doc-tab-sep' }, '·'), artifact.label))),
              h('div', { className: 'rd-doc-canvas' },
                detailChosen
                  ? h('div', {
                    className: 'rd-doc-canvasbar',
                    onMouseEnter: () => setDocMenu(true),
                    onMouseLeave: () => setDocMenu(false),
                  },
                    h('b', null, String.fromCharCode(65 + Math.max(0, detailArtifacts.findIndex(item => item.id === detailChosen.id)))),
                    h('span', null, detailChosen.label),
                    h('span', { className: 'rd-doc-canvasbar-static' },
                      `${t('flowBarRegion')} · ${t('flowBarText')} · `,
                      h('span', { className: 'rd-doc-canvasbar-pct' }, `${docZoom}%`)),
                    docMenu
                      ? h('div', { className: 'rd-doc-canvasmenu' },
                        h('div', { className: 'rd-doc-canvasmenu-row' },
                          h('button', { type: 'button', className: `rd-pipe-btn${docMode === 'region' ? ' primary' : ''}`, onClick: () => setDocMode('region') }, t('pipeModeRegion')),
                          h('button', { type: 'button', className: `rd-pipe-btn${docMode === 'text' ? ' primary' : ''}`, onClick: () => setDocMode('text') }, t('pipeModeText'))),
                        h('div', { className: 'rd-doc-canvasmenu-row' },
                          [75, 100, 125].map(level => h('button', { key: level, type: 'button', className: `rd-pipe-btn${docZoom === level ? ' primary' : ''}`, onClick: () => setDocZoom(level) }, `${level}%`))))
                      : null)
                  : null,
                detailChosen
                  ? h(ArtifactViewer, {
                    artifact: detailChosen, notes: detailNotes, t, sessionId, tall: true,
                    controlledMode: detailChosen.kind === 'html' ? docMode : undefined,
                    onModeChange: detailChosen.kind === 'html' ? setDocMode : undefined,
                    controlledZoom: detailChosen.kind === 'html' ? docZoom : undefined,
                    onZoomChange: detailChosen.kind === 'html' ? setDocZoom : undefined,
                    draftRegion: draft !== null && draft.phase === detailPhase.id && draft.artifact === detailChosen.id ? draft.region : null,
                    onComment: (target) => openDraft(detailPhase, { artifact: detailChosen.id, ...target }),
                  })
                  : h('div', { className: 'rd-pipe-artifact-empty' }, t('pipeNoContent')))),
              null)
            : null,
          openFeedback.length > 0
            ? h('section', { className: 'rd-doc-sec' },
              h('div', { className: 'rd-doc-label' }, `${t('pipeFeedback')} · ${openFeedback.length}`),
              openFeedback.map((item, i) => h('div', { key: i, className: 'rd-doc-note' },
                item.quote ? h('div', { className: 'rd-doc-quote' }, `「${item.quote}」`) : null,
                h('div', null, item.text))))
            : null,
          draft !== null && draft.phase === detailPhase.id
            ? h('section', { className: 'rd-doc-sec rd-doc-draft' },
              h('div', { className: 'rd-doc-label' }, t('pipeComment')),
              h('div', { className: 'rd-doc-chips' },
                draft.quote ? h('span', { className: 'rd-doc-chip' }, `${t('pipeQuote')}：「${draft.quote.slice(0, 60)}${draft.quote.length > 60 ? '…' : ''}」`) : null,
                draft.region ? h('span', { className: 'rd-doc-chip' }, `${t('pipeRegion')} ${draft.region.x}%,${draft.region.y}% · ${draft.region.w}×${draft.region.h}%`) : null),
              h('textarea', {
                className: 'rd-pipe-input', rows: 3, ref: inputRef, value: draft.text ?? '', placeholder: t('pipeFeedbackPlaceholder'),
                'aria-label': t('pipeComment'),
                onChange: (event) => setDraft({ ...draft, text: event.target.value }),
              }),
              h('div', { className: 'rd-pipe-actions' },
                h('button', { type: 'button', className: 'rd-pipe-btn primary', disabled: (draft.text ?? '').trim() === '', onClick: submit }, t('pipeSendComment')),
                h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => setDraft(null) }, t('pipeCancel'))))
            : null,
          null),
        rollbackTarget === detailPhase.id
          ? h('div', { className: 'rd-pipe-confirm' },
            h('div', null, t('pipeRollbackConfirm')),
            h('div', { className: 'rd-pipe-actions' },
              h('button', { type: 'button', className: 'rd-pipe-btn primary', onClick: () => {
                setRollbackTarget(null)
                act(ctxRef, sessionId, `/workflow rollback ${detailPhase.id}`, `【流程回退】我回退到「${detailPhase.label}」阶段，请恢复该阶段的检查点（必要时先备份当前状态），确认后从该阶段继续。`)
              } }, t('pipeConfirm')),
              h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => setRollbackTarget(null) }, t('pipeCancel'))))
          : null,
        historical || flow.closed === true ? null : (!canConfirm || !detailPhase.gate || openFeedback.length > 0
          ? h('div', { className: 'rd-doc-warning' }, !canConfirm ? (detailArtifacts.length >= 2 && (choices[detailPhase.id] ?? detailPhase.chosen ?? '') === '' ? t('flowChooseFirst') : t('flowStatePrev')) : !detailPhase.gate ? t('pipeGateMissing') : t('pipeFeedbackOpen'))
          : null),
        h('div', { className: 'rd-doc-foot', style: { flexWrap: 'wrap' } },
          historical || flow.closed === true ? null : h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => openDraft(detailPhase) }, t('pipeFeedback')),
          h('span', { className: 'rd-doc-foot-space' }),
          flow.closed === true ? null : h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => setRollbackTarget(detailPhase.id) }, t('pipeRollback')),
          historical
            ? h('button', {
              type: 'button', className: 'rd-pipe-btn primary',
              onClick: () => {
                act(ctxRef, sessionId, `/workflow switch ${view.trailIndex} ${detailPhase.id}`, `【切换分支】我要把「${detailPhase.label}」的上一轮分支切回当前，请从该分支继续。`)
                setView({ kind: 'flow' })
              },
            }, t('flowSwitchBranch'))
            : h('button', {
              type: 'button', className: 'rd-pipe-btn primary',
              disabled: !canConfirm || !detailPhase.gate || openFeedback.length > 0,
              title: !canConfirm ? (detailArtifacts.length >= 2 && (choices[detailPhase.id] ?? detailPhase.chosen ?? '') === '' ? t('flowChooseFirst') : t('flowStatePrev')) : !detailPhase.gate ? t('pipeGateMissing') : openFeedback.length > 0 ? t('pipeFeedbackOpen') : '',
              onClick: () => { act(ctxRef, sessionId, `/workflow advance ${detailPhase.id}`, `【流程确认】「${detailPhase.label}」阶段我已确认通过，请进入下一阶段。`); setView({ kind: 'flow' }) },
            }, t('flowConfirm'))))) 
    }

    /** One record row of a phase card. */
    function recordRow(label, value, placeholder) {
      if (value) return h('p', { className: 'rd-pipe-row' }, h('strong', null, `${label}：`), value)
      if (placeholder) return h('p', { className: 'rd-pipe-row is-empty' }, h('strong', null, `${label}：`), placeholder)
      return null
    }

    /** Tab title chip for the pipeline pane. */
    function PipelineTitle({ t }) {
      return h('span', null, t('pipeTitle'))
    }

    /** Session-header entry that opens the pipeline pane in the right sidebar. */
    function makePipelineButton(ctx) {
      return function PipelineButton({ sessionId, useSessions, t }) {
        const preset = useSessions(state => state.byId[sessionId]?.projectionValues?.agentPreset)
        if (preset !== 'dev-workflow') return null
        const flow = useFlow(ctx, sessionId)
        const position = flowPosition(flow)
        const open = (event) => { openPipelinePane(ctx, event.currentTarget) }
        return h('button', {
          type: 'button', className: 'rd-pipe-open', title: t('pipeOpen'),
          'aria-label': position ? `${t('pipeOpen')} (${position.index}/${position.total})` : t('pipeOpen'),
          onClick: open,
        }, h('style', null, css), h('span', null, position ? `${t('pipeOpen')} ${position.index}/${position.total}` : t('pipeOpen')))
      }
    }

    const isComparisonArtifact = (artifact) => /对比页|comparison/iu.test(`${artifact?.label ?? ''} ${artifact?.note ?? ''}`)
    const snapshotKey = (sessionId, artifactId) => `rd-ui-snapshot:${sessionId}:${artifactId}`
    function readUiSnapshot(sessionId, artifactId) {
      try {
        const raw = localStorage.getItem(snapshotKey(sessionId, artifactId))
        return raw ? JSON.parse(raw) : null
      } catch { return null }
    }
    const uiConfirmKey = (sessionId, artifactId, threadId, item, index) => `rd-ui-confirmed:${sessionId}:${artifactId}:${threadId}:${index}:${String(item?.text ?? '').slice(0, 40)}:${item?.quote ?? ''}:${JSON.stringify(item?.region ?? '')}`
    function readUiConfirmed(sessionId, artifactId, threadId) {
      try {
        const raw = localStorage.getItem(`rd-ui-confirmed-list:${sessionId}:${artifactId}:${threadId}`)
        return raw ? JSON.parse(raw) : []
      } catch { return [] }
    }
    function writeUiConfirmed(sessionId, artifactId, threadId, values) {
      try { localStorage.setItem(`rd-ui-confirmed-list:${sessionId}:${artifactId}:${threadId}`, JSON.stringify(values)) } catch {}
    }
    function writeUiSnapshot(sessionId, artifact) {
      try {
        if (typeof artifact?.content !== 'string' || artifact.content === '' || artifact.content.length > 500000) return
        localStorage.setItem(snapshotKey(sessionId, artifact.id), JSON.stringify({ content: artifact.content, label: artifact.label, at: Date.now() }))
      } catch (error) { console.error('rd-workflow: cannot snapshot UI', error) }
    }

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
      .rd-flow-badge{display:inline-flex;align-items:center;height:16px;padding:0 5px;border-radius:999px;background:var(--dsw-alias-bg-layer-2,var(--dsw-alias-interactive-bg-hover));color:var(--dsw-alias-label-caption);font-family:inherit;font-size:12px;line-height:17px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
      .rd-flow-badge.is-paused{color:var(--dsw-alias-state-warning-primary)}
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
      @keyframes rd-fade{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
      .rd-flow{container-type:inline-size;animation:rd-fade 180ms ease}
      .rd-pipe{animation:rd-fade 160ms ease;display:flex;flex-direction:column;gap:12px;box-sizing:border-box;height:100%;padding:12px;overflow:auto;color:var(--dsw-alias-label-primary);font-family:inherit;font-size:13px;line-height:20px}
      .rd-pipe-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}
      .rd-pipe-title{font-size:13px;font-weight:600}
      .rd-pipe-goal{margin-top:2px;color:var(--dsw-alias-label-secondary);font-size:12px;overflow-wrap:anywhere}
      .rd-pipe-meta{color:var(--dsw-alias-label-caption);font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}
      .rd-pipe-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
      .rd-pipe-checkpoint{color:var(--dsw-alias-label-caption);font-size:11px;overflow-wrap:anywhere}
      .rd-pipe-list{display:flex;flex-direction:column;gap:8px}
      .rd-pipe-phase{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:10px;background:var(--dsw-alias-bg-layer-1)}
      .rd-pipe-phase.is-current{border-color:var(--dsw-alias-brand-primary)}
      .rd-pipe-phase.is-pending{opacity:.72}
      .rd-pipe-phase-head{display:flex;align-items:center;gap:8px}
      .rd-pipe-dot{display:inline-flex;align-items:center;justify-content:center;width:14px;color:var(--dsw-alias-label-caption)}
      .rd-pipe-phase.is-current .rd-pipe-dot{color:var(--dsw-alias-brand-primary)}
      .rd-pipe-phase-label{font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .rd-pipe-tag{margin-left:auto;padding:0 6px;height:18px;border-radius:999px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-caption);font-size:11px;line-height:18px}
      .rd-pipe-tag.ok{color:var(--dsw-alias-state-success-primary,var(--dsw-alias-brand-primary))}
      .rd-pipe-link{margin-left:auto;border:0;background:transparent;color:var(--dsw-alias-label-caption);font-family:inherit;font-size:11px;cursor:pointer;padding:0 2px}
      .rd-pipe-link:hover{color:var(--dsw-alias-label-primary)}
      .rd-pipe-row{margin:6px 0 0;color:var(--dsw-alias-label-secondary);font-size:12px;overflow-wrap:anywhere}
      .rd-pipe-row strong{color:var(--dsw-alias-label-primary);font-weight:500}
      .rd-pipe-row.is-empty{color:var(--dsw-alias-label-caption);font-style:italic}
      .rd-pipe-evidence{margin:4px 0 0;padding-left:16px;color:var(--dsw-alias-label-secondary);font-size:11px}
      .rd-pipe-artifacts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
      .rd-pipe-artifact{display:flex;flex-direction:column;align-items:flex-start;gap:1px;max-width:100%;padding:5px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font-family:inherit;font-size:12px;cursor:pointer;text-align:left}
      .rd-pipe-artifact:hover{background:var(--dsw-alias-interactive-bg-hover)}
      .rd-pipe-artifact.is-chosen{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-interactive-bg-hover)}
      .rd-pipe-artifact-mark{color:var(--dsw-alias-brand-primary)}
      .rd-pipe-artifact-path{color:var(--dsw-alias-label-caption);font-size:11px;overflow-wrap:anywhere}
      .rd-pipe-feedback{margin-top:8px;display:flex;flex-direction:column;gap:2px}
      .rd-pipe-feedback-item{margin:0;color:var(--dsw-alias-label-caption);font-size:11px;overflow-wrap:anywhere}
      .rd-pipe-actions{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}
      .rd-pipe-draft{display:flex;flex-direction:column;gap:6px;margin-top:10px;width:100%}
      .rd-pipe-input{box-sizing:border-box;width:100%;min-height:64px;padding:6px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-family:inherit;font-size:12px;line-height:18px;resize:vertical}
      .rd-pipe-btn{transition:background 120ms ease,border-color 120ms ease;display:inline-flex;align-items:center;justify-content:center;height:26px;padding:0 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font-family:inherit;font-size:12px;font-weight:500;cursor:pointer}
      .rd-pipe-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}
      .rd-pipe-btn:disabled{opacity:.55;cursor:default}
      .rd-pipe-btn.primary:disabled{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-caption);border-color:var(--dsw-alias-border-l1)}
      .rd-pipe-activity summary{cursor:pointer}
      .rd-pipe-btn.primary{border-color:transparent;background:var(--dsw-alias-state-business-primary,var(--dsw-alias-brand-primary));color:var(--dsw-alias-label-inverse,var(--dsw-alias-bg-layer-1))}
      .rd-pipe-empty{display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;text-align:center;box-sizing:border-box;min-height:100%;padding:20px 16px;color:var(--dsw-alias-label-caption);font-family:inherit;font-size:12px;line-height:18px}
      .rd-pipe-empty-title{color:var(--dsw-alias-label-primary);font-size:13px;font-weight:600}
      .rd-pipe-empty-cmd{padding:4px 8px;border-radius:6px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary);font-size:12px}
      .rd-pipe-footnote{color:var(--dsw-alias-label-caption);font-size:12px;line-height:17px}
      .rd-flow{display:flex;flex-direction:column;gap:10px;box-sizing:border-box;height:100%;padding:12px;overflow:auto;color:var(--dsw-alias-label-primary);font-family:inherit;font-size:13px;line-height:20px}
      .rd-flow-track{position:relative;display:flex;flex-direction:column;gap:6px;padding:8px 0}
      .rd-flow-track::before{content:'';position:absolute;left:22px;top:10px;bottom:10px;width:1px;background:var(--dsw-alias-border-l1)}
      .rd-flow-node{position:relative;display:flex;align-items:center;gap:10px;min-height:34px;transition:background 120ms ease,border-color 120ms ease;padding:6px 10px 6px 8px;border:1px solid transparent;border-radius:10px;background:transparent;color:var(--dsw-alias-label-secondary);font-family:inherit;font-size:12px;text-align:left;cursor:pointer}
      .rd-flow-node:hover{background:var(--dsw-alias-interactive-bg-hover)}
      .rd-flow-node-dot{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;flex:0 0 auto;border-radius:999px;background:var(--dsw-alias-bg-layer-2,var(--dsw-alias-interactive-bg-hover));color:var(--dsw-alias-label-caption);font-size:12px}
      .rd-flow-node.is-done{color:var(--dsw-alias-label-secondary)}
      .rd-flow-node.is-done .rd-flow-node-dot{color:var(--dsw-alias-state-success-primary,var(--dsw-alias-brand-primary));border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary,var(--dsw-alias-border-l1)) 55%,var(--dsw-alias-border-l1))}
      .rd-flow-node.is-current{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);font-weight:600;min-height:44px}
      .rd-flow-node.is-current .rd-flow-node-dot{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-inverse,#fff);width:22px;height:22px;left:-32px}
      .rd-flow-node.is-abandoned{margin-left:22px;border-left:2px dashed var(--dsw-alias-border-l1);border-radius:0 10px 10px 0;color:var(--dsw-alias-label-caption);font-style:italic}
      .rd-flow-node.is-pending{color:var(--dsw-alias-label-caption);opacity:.78;cursor:default}
      .rd-flow-node.is-compact{min-height:28px;padding:4px 8px;cursor:default}
      .rd-flow-node.is-compact:hover{background:transparent}
      .rd-flow-node.is-redo{color:var(--dsw-alias-label-caption);border:1px dashed var(--dsw-alias-border-l1);opacity:.9;cursor:default}
      .rd-pipe-confirm{margin:8px 0;padding:10px;border:1px solid var(--dsw-alias-state-warning-primary,var(--dsw-alias-border-l1));border-radius:10px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
      .rd-flow-history{margin-bottom:4px}
      .rd-flow-history summary{cursor:pointer;color:var(--dsw-alias-label-caption);font-size:11px}
      .rd-flow-node-tag.is-open{color:var(--dsw-alias-state-warning-primary,var(--dsw-alias-brand-primary))}
      .rd-flow-node-hint{margin-left:auto;color:var(--dsw-alias-brand-primary);font-size:11px;font-weight:500}
      .rd-flow-section{color:var(--dsw-alias-label-caption);font-size:11px;letter-spacing:.04em;text-transform:uppercase}
      .rd-flow-back{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 8px 0 6px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font-family:inherit;font-size:11px;cursor:pointer}
      .rd-flow-back:hover{background:var(--dsw-alias-interactive-bg-hover)}
      .rd-pipe-view.is-tall .rd-pipe-frame{height:56vh}
      .rd-pipe-openpage{margin-top:6px;align-self:flex-start}
      .rd-pipe-modes{display:flex;gap:6px;padding:6px 8px;border-bottom:1px solid var(--dsw-alias-border-l1)}

      .rd-pipe{container-type:inline-size;padding:0;box-sizing:border-box}
      .rd-pipe.is-detail{animation:rd-slide 180ms ease}
      @keyframes rd-slide{from{opacity:0;transform:translateX(8px)}to{opacity:1;transform:none}}
      @keyframes rd-rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
      .rd-pipe-head{position:sticky;top:0;z-index:3;align-items:center;padding:12px;background:var(--dsw-alias-bg-layer-1);border-bottom:1px solid var(--dsw-alias-border-l1)}
      .rd-pipe-head-main{flex:1;min-width:0}
      .rd-pipe-list{padding:12px}
      .rd-pipe-phase{border:0;padding:0 12px 12px;background:transparent}
      .rd-pipe-footnote{padding:0 12px}
      .rd-pipe-row{display:grid;grid-template-columns:64px minmax(0,1fr);gap:8px;margin:8px 0 0;font-size:13px;line-height:20px}
      .rd-pipe-row strong{font-size:11px;font-weight:600;color:var(--dsw-alias-label-caption);padding-top:2px}
      .rd-pipe-row.is-empty{opacity:.7}
      .rd-pipe-evidence{display:flex;flex-wrap:wrap;gap:4px;padding:0;margin:6px 0 0;list-style:none}
      .rd-pipe-evidence li{padding:1px 8px;border-radius:999px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary);font-size:11px}
      .rd-pipe-activity{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;line-height:17px;color:var(--dsw-alias-label-caption)}
      .rd-pipe-activity summary{font-family:inherit;font-size:11px;color:var(--dsw-alias-label-caption);cursor:pointer;padding:6px 0}
      .rd-pipe-view{border-radius:12px;box-shadow:0 1px 2px rgba(0,0,0,.04),0 8px 24px rgba(0,0,0,.06)}
      .rd-pipe-modes{background:var(--dsw-alias-bg-layer-2,var(--dsw-alias-interactive-bg-hover));border-bottom:1px solid var(--dsw-alias-border-l1);align-items:center}
      .rd-arte-head{display:flex;align-items:center;gap:8px;margin:10px 0 8px}
      .rd-arte-letter{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:6px;background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-inverse,#fff);font-size:11px;font-weight:700}
      .rd-arte-title{font-size:13px;font-weight:600;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .rd-flow-progress{height:3px;margin:2px 12px 6px;border-radius:999px;background:var(--dsw-alias-border-l1);overflow:hidden;margin:4px 0 8px}
      .rd-flow-progress span{display:block;height:100%;background:var(--dsw-alias-brand-primary);transition:width 240ms ease}
      .rd-flow-node.is-current{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,transparent)}
      .rd-flow-pass{margin-left:6px;padding:0 6px;height:16px;border-radius:999px;background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-inverse,#fff);font-size:10px;line-height:16px;font-weight:600}
      .rd-pipe-draft{animation:rd-rise 140ms ease}
      .rd-pipe-empty-mark{display:flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:999px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-brand-primary);font-size:20px}

      .rd-pipe-head{gap:8px}
      .rd-pipe-head-main .rd-pipe-goal{margin-top:1px;font-size:11px}
      @container (max-width: 480px) {
        .rd-flow-node-hint,.rd-flow-pass{display:none}
        .rd-flow-node-label{white-space:normal;line-height:16px}
        .rd-flow-node{gap:8px;padding:6px 8px}
        .rd-pipe-row{grid-template-columns:1fr;gap:2px}
        .rd-pipe-row strong{padding-top:0}
        .rd-pipe-head{flex-wrap:wrap}
      }
      .rd-flow-headline{font-size:13px;font-weight:600}
      .rd-flow-headright{display:flex;align-items:center;gap:8px;flex:0 0 auto}
      .rd-flow-counter{font-size:12px;color:var(--dsw-alias-label-caption);font-variant-numeric:tabular-nums}
      .rd-graph{position:relative;display:flex;flex-direction:column;gap:8px;padding:8px 12px 20px}
      .rd-graph::before{content:'';position:absolute;left:20px;top:20px;bottom:22px;width:2px;border-radius:2px;background:linear-gradient(var(--dsw-alias-border-l1),var(--dsw-alias-border-l1))}
      .rd-graph-caption{margin:12px 0 2px 42px;font-size:11px;color:var(--dsw-alias-label-caption);letter-spacing:.02em}
      .rd-flow-node{position:relative;display:flex;align-items:center;gap:10px;margin-left:38px;padding:10px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);box-shadow:0 1px 2px rgba(0,0,0,.04);color:var(--dsw-alias-label-primary);font-family:inherit;text-align:left;cursor:pointer;transition:border-color 140ms ease,box-shadow 140ms ease,background 140ms ease}
      .rd-flow-node:hover{border-color:var(--dsw-alias-label-caption)}
      .rd-flow-node-dot{position:absolute;left:-31px;top:50%;transform:translateY(-50%);z-index:2;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:999px;border:2px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-caption);font-size:11px;font-weight:600}
      .rd-flow-node-body{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
      .rd-flow-node-top{display:flex;align-items:center;gap:8px;min-width:0}
      .rd-flow-node-num{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 4px;border-radius:6px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary);font-size:11px;font-weight:700}
      .rd-flow-node-label{font-size:13px;font-weight:600;line-height:18px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-primary)}
      .rd-flow-node-hint{font-size:11px;line-height:15px;color:var(--dsw-alias-brand-primary)}
      .rd-flow-node-caret{margin-left:auto;color:var(--dsw-alias-brand-primary);font-size:17px;line-height:1}
      .rd-flow-status{padding:0 6px;height:18px;border-radius:999px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-caption);font-size:10px;line-height:18px;white-space:nowrap}
      .rd-flow-status.is-approved{color:var(--dsw-alias-state-success-primary,var(--dsw-alias-brand-primary));background:color-mix(in srgb,var(--dsw-alias-state-success-primary,var(--dsw-alias-brand-primary)) 12%,transparent)}
      .rd-flow-status.is-open{color:var(--dsw-alias-state-warning-primary,var(--dsw-alias-brand-primary));background:color-mix(in srgb,var(--dsw-alias-state-warning-primary,var(--dsw-alias-brand-primary)) 12%,transparent)}
      .rd-flow-status.is-branch{font-style:italic}
      .rd-flow-status.is-quiet{opacity:.7}
      .rd-flow-node.is-done{border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary,var(--dsw-alias-border-l1)) 35%,var(--dsw-alias-border-l1))}
      .rd-flow-node.is-done .rd-flow-node-dot{color:var(--dsw-alias-state-success-primary,var(--dsw-alias-brand-primary));border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary,var(--dsw-alias-border-l1)) 55%,var(--dsw-alias-border-l1))}
      .rd-flow-node.is-current{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 1px var(--dsw-alias-brand-primary),0 10px 24px rgba(0,0,0,.10);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 7%,var(--dsw-alias-bg-layer-1));padding:12px 10px}
      .rd-flow-node.is-current .rd-flow-node-dot{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-inverse,#fff);width:22px;height:22px;left:-32px}
      .rd-flow-node.is-current .rd-flow-node-num{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-inverse,#fff)}
      .rd-flow-node.is-pending{opacity:.72;border-style:dashed;box-shadow:none;cursor:default;background:transparent}
      .rd-flow-node.is-redo{border-style:dashed;box-shadow:none;background:transparent}
      .rd-flow-node.is-redo .rd-flow-node-dot{color:var(--dsw-alias-state-warning-primary,var(--dsw-alias-label-caption))}
      .rd-graph-branch{position:relative;display:flex;flex-direction:column;gap:8px;margin-bottom:4px;padding-bottom:4px}
      .rd-graph-branch::before{content:'';position:absolute;left:20px;top:34px;bottom:16px;border-left:2px dashed var(--dsw-alias-border-l1)}
      .rd-flow-node.is-branch{margin-left:54px;border-style:dashed;background:transparent;box-shadow:none;cursor:default;padding:8px 10px}
      .rd-flow-node.is-branch:hover{border-color:var(--dsw-alias-border-l1)}
      .rd-flow-node.is-branch::before{content:'';position:absolute;left:-33px;top:50%;width:28px;border-top:2px dashed var(--dsw-alias-border-l1)}
      .rd-flow-node.is-branch .rd-flow-node-label{font-size:12px}
      .rd-flow-node.is-branch .rd-flow-node-label{font-weight:500;color:var(--dsw-alias-label-secondary)}
      .rd-flow-node.is-branch .rd-flow-node-dot{color:var(--dsw-alias-label-caption);background:transparent;border:1px dashed var(--dsw-alias-border-l1)}
      @container (max-width: 480px) {
        .rd-flow-node-hint,.rd-flow-node-caret,.rd-flow-status.is-quiet{display:none}
        .rd-flow-node-label{white-space:normal;line-height:16px}
        .rd-flow-node{padding:8px;gap:8px}
        .rd-flow-node.is-branch{margin-left:36px}
      }

      /* Metro direction: one coloured line, stations as cards */
      .rd-flow{--rd-accent:var(--dsw-alias-state-business-primary,#2563eb);background:var(--dsw-alias-bg-layer-1);padding:0}
      .rd-flow-top{position:sticky;top:0;z-index:4;background:var(--dsw-alias-bg-layer-1);box-shadow:0 6px 14px -10px rgba(0,0,0,.25)}
      .rd-flow .rd-pipe-head{padding:18px 20px 10px;border-bottom:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);z-index:4;display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
      .rd-flow-kicker{font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--dsw-alias-label-caption);font-weight:600}
      .rd-flow-headline{font-size:19px;font-weight:650;letter-spacing:-.01em;margin-top:5px;color:var(--dsw-alias-label-primary)}
      .rd-flow .rd-pipe-goal{font-size:12px;color:var(--dsw-alias-label-caption);margin-top:2px}
      .rd-flow-headright{display:flex;align-items:center;gap:8px}
      .rd-flow-counter{font-size:14px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--rd-accent);letter-spacing:.02em}
      .rd-flow-legend{display:flex;flex-wrap:wrap;gap:12px;padding:0 20px 4px;font-size:11px;color:var(--dsw-alias-label-caption)}
      .rd-flow-legend i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px;vertical-align:0}
      .rd-flow-legend i.is-done{background:color-mix(in srgb,var(--rd-accent) 45%,transparent)}
      .rd-flow-legend i.is-current{background:var(--dsw-alias-label-primary)}
      .rd-flow-legend i.is-branch{background:var(--dsw-alias-state-warning-primary,#f59e0b)}
      .rd-flow-legend i.is-pending{background:var(--dsw-alias-border-l1)}
      .rd-flow .rd-flow-progress{margin:10px 20px 4px;height:4px;border-radius:4px}
      .rd-flow .rd-flow-progress span{background:linear-gradient(90deg,var(--rd-accent),color-mix(in srgb,var(--rd-accent) 55%,transparent))}
      .rd-flow .rd-graph{padding:10px 20px 22px;gap:8px}
      .rd-flow .rd-graph::before{left:27px;width:4px;border-radius:4px;background:var(--rd-accent);top:24px;bottom:26px}
      .rd-flow .rd-graph-caption{margin:12px 0 2px 50px;font-size:11px;color:var(--dsw-alias-label-caption)}
      .rd-flow .rd-flow-node{margin-left:44px;padding:10px 12px;border-radius:12px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);box-shadow:0 1px 2px rgba(0,0,0,.04);gap:0}
      .rd-flow .rd-flow-node-dot{left:-25px;width:20px;height:20px;border:4px solid var(--rd-accent);background:var(--dsw-alias-bg-layer-1);color:transparent;font-size:0}
      .rd-flow .rd-flow-node.is-done .rd-flow-node-dot{border-color:color-mix(in srgb,var(--rd-accent) 45%,transparent);color:transparent}
      .rd-flow .rd-flow-node.is-current{border-color:color-mix(in srgb,var(--rd-accent) 45%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--rd-accent) 5%,var(--dsw-alias-bg-layer-1));box-shadow:0 10px 26px rgba(0,0,0,.10);padding:13px 12px}
      .rd-flow .rd-flow-node.is-current .rd-flow-node-dot{border-color:var(--dsw-alias-label-primary);background:var(--dsw-alias-label-primary);box-shadow:0 0 0 6px color-mix(in srgb,var(--rd-accent) 18%,transparent)}
      .rd-flow .rd-flow-node.is-current .rd-flow-node-num{background:var(--rd-accent);color:var(--dsw-alias-label-inverse,#fff)}
      .rd-flow .rd-flow-node-num{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-caption)}
      .rd-flow .rd-flow-node-label{font-size:14px}
      .rd-flow .rd-flow-node.is-branch{margin-left:62px;border-style:dashed;border-color:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f59e0b) 45%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f59e0b) 6%,transparent);box-shadow:none}
      .rd-flow .rd-flow-node.is-branch.is-done{border-color:color-mix(in srgb,var(--rd-accent) 32%,var(--dsw-alias-border-l1));background:transparent}
      .rd-flow .rd-flow-node.is-branch::before{left:-35px;width:28px;border-top:2px dashed color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f59e0b) 55%,transparent)}
      .rd-flow .rd-graph-branch::before{display:none}
      .rd-flow .rd-flow-node.is-branch .rd-flow-node-dot{border:3px dashed color-mix(in srgb,var(--rd-accent) 55%,transparent);background:var(--dsw-alias-bg-layer-1);width:16px;height:16px;left:-23px}
      .rd-flow .rd-flow-node.is-branch.is-abandoned .rd-flow-node-dot{border-color:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f59e0b) 75%,transparent)}
      .rd-flow .rd-flow-node.is-pending{border-style:dashed;opacity:.75;background:transparent;box-shadow:none}
      .rd-flow .rd-flow-node.is-redo{border-style:dashed;background:transparent;box-shadow:none}
      .rd-flow .rd-flow-node.is-current .rd-flow-node-hint{color:var(--dsw-alias-brand-primary)}
      .rd-flow .rd-pipe-checkpoint{padding:0 20px 12px;color:var(--dsw-alias-label-caption);font-size:11px}

      /* Metro v3: one continuous line, station = card with sub-line */
      .rd-flow-toolbar{display:flex;gap:6px;padding:0 20px 2px;flex-wrap:wrap}
      .rd-pipe-pill{height:24px;padding:0 10px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);font-family:inherit;font-size:11px;font-weight:500;cursor:pointer}
      .rd-pipe-pill.is-solid{background:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-label-primary);color:var(--dsw-alias-label-inverse,#fff)}
      .rd-pipe-pill.is-quiet{color:var(--dsw-alias-label-caption)}
      .rd-flow .rd-graph{gap:0;padding:6px 20px 20px}
      .rd-flow .rd-graph::before{top:14px;bottom:22px}
      .rd-flow .rd-flow-node{display:flex;align-items:flex-start;gap:10px;margin-left:44px;margin-bottom:10px;padding:11px 12px 11px 10px;border-radius:12px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);box-shadow:0 1px 2px rgba(0,0,0,.03)}
      .rd-flow .rd-flow-node:last-child{margin-bottom:0}
      .rd-flow .rd-flow-node-dot{position:absolute;left:-26px;top:14px;width:20px;height:20px;border:4px solid var(--rd-accent);background:var(--dsw-alias-bg-layer-1);color:transparent;font-size:0;transform:none}
      .rd-flow .rd-flow-node-body{display:flex;flex-direction:column;gap:3px;flex:1;min-width:0}
      .rd-flow .rd-flow-node-top{display:flex;align-items:center;gap:8px;min-width:0}
      .rd-flow .rd-flow-node-num{min-width:22px;height:18px;padding:0 5px;border-radius:6px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-caption);font-size:11px;font-weight:700}
      .rd-flow .rd-flow-node-label{font-size:14px;font-weight:600;line-height:18px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .rd-flow .rd-flow-node-sub{display:flex;align-items:center;gap:8px;min-width:0}
      .rd-flow .rd-flow-node-state{font-size:11px;color:var(--dsw-alias-label-caption)}
      .rd-flow .rd-flow-node-branchtag{font-size:10px;color:var(--dsw-alias-state-warning-primary,#b45309);background:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f59e0b) 14%,transparent);border-radius:999px;padding:0 7px;line-height:16px}
      .rd-flow .rd-flow-node.is-history{background:color-mix(in srgb,var(--rd-accent) 4%,var(--dsw-alias-bg-layer-1));border-color:color-mix(in srgb,var(--rd-accent) 18%,var(--dsw-alias-border-l1))}
      .rd-flow .rd-flow-node.is-history .rd-flow-node-label{color:var(--dsw-alias-label-secondary);font-weight:500}
      .rd-flow .rd-flow-node.is-current{padding:13px 12px 13px 10px;border-color:color-mix(in srgb,var(--rd-accent) 55%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--rd-accent) 7%,var(--dsw-alias-bg-layer-1));box-shadow:0 10px 26px rgba(20,60,140,.14)}
      .rd-flow .rd-flow-node.is-current .rd-flow-node-hint{display:none}
      .rd-flow .rd-flow-node.is-current .rd-flow-node-caret{position:absolute;right:12px;top:50%;transform:translateY(-50%);color:var(--rd-accent);font-size:18px}
      .rd-flow .rd-flow-node.is-current .rd-flow-node-state{color:var(--rd-accent);font-weight:600}
      .rd-flow .rd-flow-node.is-abandoned{margin-left:60px;border-style:dashed;border-color:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f59e0b) 45%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f59e0b) 6%,transparent);box-shadow:none}
      .rd-flow .rd-flow-node.is-abandoned .rd-flow-node-dot{border:3px dashed color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f59e0b) 75%,transparent);width:16px;height:16px;left:-23px;top:15px}
      .rd-flow .rd-flow-node.is-abandoned::before{content:'';position:absolute;left:-31px;top:22px;width:22px;border-top:2px dashed color-mix(in srgb,var(--dsw-alias-state-warning-primary,#f59e0b) 55%,transparent)}
      .rd-flow .rd-flow-node.is-redo,.rd-flow .rd-flow-node.is-pending{border-style:dashed;box-shadow:none;background:transparent}
      .rd-flow .rd-flow-node.is-redo .rd-flow-node-dot,.rd-flow .rd-flow-node.is-pending .rd-flow-node-dot{border-width:3px;border-style:dashed;border-color:color-mix(in srgb,var(--rd-accent) 55%,var(--dsw-alias-border-l1));width:17px;height:17px;left:-24px;top:15px}
      .rd-flow .rd-flow-node.is-pending{opacity:.8}
      .rd-flow .rd-flow-node.is-pending .rd-flow-node-label{color:var(--dsw-alias-label-caption);font-weight:500}

      /* Detail page: same Metro language */
      .rd-pipe.is-detail{padding:0;background:var(--dsw-alias-bg-layer-1)}
      .rd-pipe.is-detail .rd-pipe-head{padding:14px 16px 10px;border-bottom:1px solid var(--dsw-alias-border-l1);gap:10px;flex-wrap:nowrap}
      .rd-pipe.is-detail .rd-flow-back{height:26px;padding:0 10px 0 8px;border-radius:999px;background:var(--dsw-alias-interactive-bg-hover);border-color:transparent;font-size:11px;flex:0 0 auto}
      .rd-pipe.is-detail .rd-pipe-title{font-size:16px;font-weight:650;letter-spacing:-.01em}
      .rd-pipe.is-detail .rd-pipe-goal{font-size:11px;color:var(--dsw-alias-label-caption);margin-top:2px}
      .rd-detail-status{flex:0 0 auto;align-self:center;height:20px;padding:0 8px;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#2563eb) 10%,transparent);color:var(--dsw-alias-state-business-primary,#2563eb);font-size:10px;font-weight:600;line-height:20px}
      .rd-pipe.is-detail .rd-pipe-phase{padding:12px 16px 20px}
      .rd-pipe.is-detail .rd-pipe-phase-head{gap:8px}
      .rd-pipe.is-detail .rd-pipe-phase-label{font-size:14px;font-weight:600}
      .rd-pipe.is-detail .rd-pipe-row{margin:10px 0 0;font-size:13px;line-height:19px;grid-template-columns:56px minmax(0,1fr)}
      .rd-pipe.is-detail .rd-pipe-row strong{font-size:10px;letter-spacing:.04em;text-transform:uppercase}
      .rd-pipe.is-detail .rd-pipe-evidence li{padding:2px 9px;font-size:11px}
      .rd-pipe.is-detail .rd-pipe-artifacts{gap:8px;margin-top:12px}
      .rd-pipe.is-detail .rd-pipe-artifact{padding:8px 10px;border-radius:10px;font-size:12px;gap:4px}
      .rd-pipe.is-detail .rd-pipe-artifact.is-chosen{border-color:var(--dsw-alias-state-business-primary,#2563eb);background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#2563eb) 7%,transparent);box-shadow:0 0 0 1px var(--dsw-alias-state-business-primary,#2563eb)}
      .rd-arte-chip-letter{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:5px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-caption);font-size:9px;font-weight:700;margin-right:5px;vertical-align:-3px}
      .rd-pipe.is-detail .rd-arte-head{margin:14px 0 8px}
      .rd-pipe.is-detail .rd-arte-letter{width:24px;height:24px;border-radius:7px;background:var(--dsw-alias-state-business-primary,#2563eb)}
      .rd-pipe.is-detail .rd-arte-title{font-size:14px}
      .rd-pipe.is-detail .rd-pipe-view{border-radius:14px;border:1px solid var(--dsw-alias-border-l1);box-shadow:0 10px 28px rgba(0,0,0,.08)}
      .rd-pipe.is-detail .rd-pipe-modes{padding:6px 8px;gap:4px}
      .rd-pipe.is-detail .rd-pipe-btn{height:28px;border-radius:8px;font-size:12px;padding:0 12px}
      .rd-pipe.is-detail .rd-pipe-btn.primary{background:var(--dsw-alias-state-business-primary,#2563eb);border-color:transparent;color:var(--dsw-alias-label-inverse,#fff)}
      .rd-pipe.is-detail .rd-pipe-actions{margin-top:12px;gap:8px}
      .rd-pipe.is-detail .rd-pipe-fb-item{padding:8px 10px;border-radius:10px;background:var(--dsw-alias-bg-layer-1);border-color:var(--dsw-alias-border-l1)}
      .rd-pipe.is-detail .rd-pipe-fb-head{font-size:10px}
      .rd-pipe.is-detail .rd-pipe-fb-quote{font-size:11px}
      .rd-pipe.is-detail .rd-pipe-activity{margin-top:12px}
      .rd-pipe.is-detail .rd-pipe-input{border-radius:10px;font-size:12px;padding:8px 10px}

      .rd-flow .rd-flow-node.is-current .rd-flow-node-num{color:var(--dsw-alias-label-inverse,#fff)}
      .rd-flow .rd-flow-progress{height:4px;margin:10px 20px 8px;background:var(--dsw-alias-border-l1)}
      .rd-flow .rd-flow-progress span{display:block;height:100%;border-radius:4px}
      .rd-flow .rd-flow-node{padding-top:9px;padding-bottom:9px}
      .rd-flow .rd-flow-node-dot{top:13px}
      .rd-flow .rd-flow-node.is-current .rd-flow-node-dot{top:15px}
      .rd-pipe.is-detail .rd-pipe-phase-head{display:none}
      .rd-pipe.is-detail .rd-pipe-row{grid-template-columns:68px minmax(0,1fr);gap:8px}
      .rd-pipe.is-detail .rd-pipe-row strong{font-size:11px;letter-spacing:0;text-transform:none;color:var(--dsw-alias-label-caption)}
      .rd-pipe.is-detail .rd-flow-back{border:1px solid var(--dsw-alias-border-l1);background:transparent}
      .rd-pipe.is-detail .rd-arte-head .rd-pipe-checkpoint{display:none}

      .rd-flow .rd-flow-node-sub{margin-left:30px}
      .rd-flow .rd-flow-node.is-current .rd-flow-node-dot{width:18px;height:18px;left:-25px;box-shadow:0 0 0 5px color-mix(in srgb,var(--rd-accent) 16%,transparent)}
      .rd-flow .rd-flow-node.is-abandoned::before{left:-40px;width:36px}
      .rd-flow .rd-flow-node.is-history .rd-flow-node-dot{border-width:3px}

      /* Metro fidelity pass: fixed blue accent + mock measurements */
      .rd-flow{--rd-accent:#2563eb}
      .rd-flow .rd-pipe-head{padding:20px 20px 10px;border-bottom:0}
      .rd-flow-kicker{font-size:10px;letter-spacing:.16em;color:#8a93a6}
      .rd-flow-headline{font-size:19px;font-weight:650;color:#15181f;margin-top:6px}
      .rd-flow .rd-pipe-goal{font-size:12px;color:#8a93a6;margin-top:2px}
      .rd-flow-counter{font-size:15px;font-weight:700;color:var(--rd-accent)}
      .rd-flow-toolbar{padding:4px 20px 2px;gap:8px}
      .rd-pipe-pill{height:24px;padding:0 10px;border:1px solid #e3e8f0;color:#5a6478;font-size:12px;font-weight:500}
      .rd-pipe-pill.is-solid{background:#111827;border-color:#111827;color:#fff}
      .rd-pipe-pill.is-quiet{color:#8a93a6;border-color:transparent}
      .rd-flow .rd-flow-progress{margin:10px 20px 0;height:4px;background:#edf0f5;border-radius:4px}
      .rd-flow .rd-flow-progress span{background:linear-gradient(90deg,#2563eb,#60a5fa)}
      .rd-flow-legend{gap:14px;padding:10px 20px 2px;color:#8a93a6;font-size:11px}
      .rd-flow-legend i.is-done{background:#93b4f7}
      .rd-flow-legend i.is-current{background:#111827}
      .rd-flow-legend i.is-branch{background:#f59e0b}
      .rd-flow-legend i.is-pending{background:#e5e9f1}
      .rd-flow .rd-graph{padding:18px 20px 72px}
      .rd-flow .rd-graph::before{left:27px;width:4px;background:#2563eb}
      .rd-flow .rd-flow-node{position:relative;display:flex;flex-direction:column;align-items:stretch;justify-content:center;min-height:58px;margin-left:36px;margin-bottom:10px;padding:10px 12px;border:1px solid #e8ecf3;border-radius:12px;background:#fff;box-shadow:0 1px 2px rgba(20,30,55,.04)}
      .rd-flow .rd-flow-node-top{display:flex;align-items:center;gap:8px;min-width:0;padding-right:96px}
      .rd-flow .rd-flow-node-num{min-width:0;width:auto;height:auto;padding:0;background:transparent;color:#8a93a6;font-size:11px;font-weight:700;font-variant-numeric:tabular-nums}
      .rd-flow .rd-flow-node-label{font-size:14px;font-weight:650;color:#15181f}
      .rd-flow .rd-flow-node-sub{position:absolute;right:12px;top:50%;transform:translateY(-50%);margin:0;display:flex;gap:6px;align-items:center}
      .rd-flow .rd-flow-node-state{font-size:11px;color:#8a93a6;white-space:nowrap}
      .rd-flow .rd-flow-node-hint{display:none}
      .rd-flow .rd-flow-node-caret{position:absolute;right:10px;top:50%;transform:translateY(-50%);color:#2563eb;font-size:16px;display:none}
      .rd-flow .rd-flow-node-dot{position:absolute;left:-25px;top:50%;transform:translateY(-50%);width:20px;height:20px;border:4px solid #2563eb;background:#fff;color:transparent;font-size:0}
      .rd-flow .rd-flow-node.is-history{border-color:#e8ecf3;background:#fff}
      .rd-flow .rd-flow-node.is-history .rd-flow-node-dot{border-color:#93b4f7}
      .rd-flow .rd-flow-node.is-history .rd-flow-node-label{font-weight:500;color:#3d4658}
      .rd-flow .rd-flow-node.is-current{background:#f8fbff;border-color:#bfdbfe;box-shadow:0 8px 24px rgba(37,99,235,.10);padding:12px 12px 12px 12px}
      .rd-flow .rd-flow-node.is-current .rd-flow-node-dot{border-color:#111827;background:#111827;box-shadow:0 0 0 5px rgba(37,99,235,.16);width:20px;height:20px;left:-25px}
      .rd-flow .rd-flow-node.is-current .rd-flow-node-label{font-weight:650}
      .rd-flow .rd-flow-node.is-current .rd-flow-node-state{color:#2563eb;font-weight:600}
      .rd-flow .rd-flow-node.is-current .rd-flow-node-top{padding-right:120px}
      .rd-flow .rd-flow-node.is-abandoned{margin-left:52px;border:1px dashed #fcd34d;background:#fffdf7;box-shadow:none}
      .rd-flow .rd-flow-node.is-abandoned .rd-flow-node-dot{left:-30px;width:16px;height:16px;border:3px dashed #f59e0b;background:#fff7ed;top:50%}
      .rd-flow .rd-flow-node.is-abandoned::before{content:'';position:absolute;left:-36px;top:50%;width:28px;border-top:2px dashed #fcd34d}
      .rd-flow .rd-flow-node.is-abandoned .rd-flow-node-state{color:#b45309}
      .rd-flow .rd-flow-node.is-redo,.rd-flow .rd-flow-node.is-pending{border-style:dashed;border-color:#e5e9f1;background:transparent;box-shadow:none;opacity:1}
      .rd-flow .rd-flow-node.is-redo .rd-flow-node-dot,.rd-flow .rd-flow-node.is-pending .rd-flow-node-dot{left:-24px;width:17px;height:17px;border:3px dashed #d7dde8;background:#fff}
      .rd-flow .rd-flow-node.is-pending .rd-flow-node-label{color:#8a93a6;font-weight:500}
      .rd-flow .rd-flow-node.is-pending .rd-flow-node-state{color:#8a93a6}
      .rd-flow .rd-flow-node.is-redo .rd-flow-node-label{color:#3d4658;font-weight:500}

      .rd-flow .rd-flow-node{box-sizing:border-box;min-height:58px;padding:10px 12px}
      .rd-flow .rd-flow-node.is-current .rd-flow-node-num{background:transparent;color:var(--rd-accent);padding:0}
      .rd-flow .rd-flow-node.is-current{padding:10px 12px}
      .rd-flow .rd-flow-node.is-abandoned{padding:10px 12px}

      /* Metro fidelity v2: two-line stations, inline state, footer */
      .rd-flow .rd-flow-node{min-height:64px;padding:9px 12px}
      .rd-flow .rd-flow-node-top{padding-right:0;gap:8px}
      .rd-flow .rd-flow-node-state{margin-left:auto;font-size:11px;color:#8a93a6;white-space:nowrap}
      .rd-flow .rd-flow-node.is-current .rd-flow-node-top{padding-right:0}
      .rd-flow .rd-flow-node-meta{margin-top:3px;font-size:12px;line-height:17px;color:#6b7385;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .rd-flow .rd-flow-node.is-history .rd-flow-node-meta{color:#8a93a6}
      .rd-flow .rd-flow-node.is-current .rd-flow-node-meta{color:#5a6478}
      .rd-flow .rd-flow-node.is-abandoned{margin-left:36px;border:1px dashed #fcd34d;background:#fffdf7}
      .rd-flow .rd-flow-node.is-abandoned::before{display:none}
      .rd-flow .rd-flow-node.is-abandoned .rd-flow-node-dot{left:-25px}
      .rd-flow .rd-flow-node.is-abandoned .rd-flow-node-state{color:#b45309}
      .rd-flow-foot{position:sticky;bottom:0;z-index:4;display:flex;align-items:center;gap:10px;padding:12px 20px;border-top:1px solid #eceff4;background:#fff}
      .rd-flow-foot-label{flex:1;min-width:0;font-size:12px;color:#8a93a6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .rd-flow .rd-pipe-btn.primary{background:#2563eb;border-color:#2563eb;color:#fff;height:30px;padding:0 14px;border-radius:9px;font-size:12px;font-weight:600}

      /* Detail A · 评审文档 */
      .rd-doc{display:flex;flex-direction:column;height:100%;box-sizing:border-box;background:#fff;color:#15181f;font-family:inherit;font-size:13px;line-height:1.55}
      .rd-doc-head{display:flex;align-items:center;gap:10px;padding:14px 20px 12px;border-bottom:1px solid #eceff4;background:#fff}
      .rd-doc-head .rd-flow-back{flex:0 0 auto;height:26px;padding:0 10px;border:1px solid #e3e8f0;border-radius:999px;background:#fff;color:#5a6478;font-size:11px}
      .rd-doc-headmain{flex:1;min-width:0}
      .rd-doc-kicker{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#8a93a6}
      .rd-doc-title{font-size:18px;font-weight:650;letter-spacing:-.01em;margin-top:3px}
      .rd-doc-sub{font-size:11px;color:#8a93a6;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .rd-doc-status{flex:0 0 auto;height:20px;padding:0 8px;border-radius:999px;background:#eaf1ff;color:#2563eb;font-size:10px;font-weight:600;line-height:20px}
      .rd-doc-pos{flex:0 0 auto;font-size:12px;color:#8a93a6;font-variant-numeric:tabular-nums}
      .rd-doc-body{flex:1;min-height:0;overflow:auto;padding:16px 20px 20px}
      .rd-doc-meta{font-size:11px;color:#8a93a6;margin-bottom:16px}
      .rd-doc-sec{margin-bottom:16px}
      .rd-doc-label{font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:#8a93a6;margin-bottom:4px}
      .rd-doc-text{font-size:13px;line-height:20px;color:#2b3344}
      .rd-doc-text.is-empty{color:#8a93a6;font-style:italic}
      .rd-doc-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
      .rd-doc-chip{font-size:11px;background:#f4f6fa;border-radius:999px;padding:2px 9px;color:#5a6478}
      .rd-doc-tabs{display:flex;gap:8px;margin:2px 0 8px;flex-wrap:wrap}
      .rd-doc-tab{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 10px;border:1px solid #e8ecf3;border-radius:9px;background:#fff;color:#5a6478;font-family:inherit;font-size:12px;cursor:pointer}
      .rd-doc-tab b{font-size:10px;color:#2563eb;font-weight:700}
      .rd-doc-tab.is-on{border-color:#2563eb;box-shadow:0 0 0 1px #2563eb;background:#f8fbff;color:#15181f}
      .rd-doc-hint{font-size:11px;color:#8a93a6;margin-top:6px}
      .rd-doc-note{margin-top:8px;padding:2px 0 2px 10px;border-left:2px solid #2563eb;font-size:11px;line-height:17px;color:#5a6478}
      .rd-doc-quote{font-size:11px;color:#8a93a6;margin-bottom:2px}
      .rd-doc .rd-pipe-activity{margin-top:4px}
      .rd-doc-draft .rd-pipe-actions{margin-top:8px}
      .rd-doc-foot{display:flex;align-items:center;gap:8px;padding:10px 20px;border-top:1px solid #eceff4;background:#fff;position:sticky;bottom:0;z-index:3}
      .rd-doc-foot .rd-pipe-btn{height:30px;padding:0 12px;border-radius:9px;font-size:12px;font-weight:600}
      .rd-doc-foot .rd-pipe-btn.primary{background:#2563eb;border-color:#2563eb;color:#fff}
      .rd-doc-foot-space{flex:1}
      .rd-doc-blocked{font-size:10px;line-height:14px;color:#8a93a6;max-width:140px}
      .rd-doc .rd-pipe-view{border:1px solid #e8ecf3;border-radius:12px;box-shadow:0 8px 24px rgba(20,30,55,.06)}
      .rd-doc .rd-pipe-modes{background:#f8fafc}

      /* Metro mock shell (01-metro.html) */
      .rd-flow{box-sizing:border-box;height:100%;padding:14px;background:#eef1f6;font-family:"Inter","PingFang SC",system-ui,sans-serif;display:flex}
      .rd-flow-panel{flex:1;min-width:0;display:flex;flex-direction:column;background:#fff;border-radius:20px;box-shadow:0 24px 70px rgba(20,30,55,.16),0 2px 6px rgba(20,30,55,.05);overflow:hidden}
      .rd-flow .rd-flow-top{position:static;box-shadow:none;background:#fff;flex:0 0 auto}
      .rd-flow .rd-pipe-head{padding:20px 20px 12px}
      .rd-flow-kicker{font-size:10px;letter-spacing:.14em;color:#8a93a6}
      .rd-flow-headline{font-size:19px;line-height:1.25;margin-top:6px;color:#15181f}
      .rd-flow .rd-pipe-goal{font-size:12px;color:#8a93a6;margin-top:2px}
      .rd-flow-counter{font-size:15px;color:#2563eb}
      .rd-flow-toolbar{padding:0 20px 2px;gap:8px}
      .rd-pipe-pill{height:24px;padding:0 10px;font-size:12px;border:1px solid #e3e8f0;color:#5a6478;background:#fff}
      .rd-pipe-pill.is-solid{background:#111827;border-color:#111827;color:#fff}
      .rd-flow .rd-flow-progress{margin:10px 20px 0;height:4px}
      .rd-flow-legend{padding:10px 20px 0;gap:14px;font-size:11px;color:#8a93a6}
      .rd-flow .rd-graph{flex:1;min-height:0;overflow:auto;padding:14px 20px 20px;gap:0}
      .rd-flow .rd-graph::before{left:10px;top:20px;bottom:20px;width:4px}
      .rd-flow .rd-flow-node{box-sizing:border-box;min-height:50px;margin-left:38px;margin-bottom:9px;padding:7px 10px;border-radius:12px;border:1px solid #e8ecf3;box-shadow:0 1px 2px rgba(20,30,55,.04)}
      .rd-flow .rd-flow-node-top{gap:7px}
      .rd-flow .rd-flow-node-num{font-size:10px;min-width:16px;width:16px;color:#8a93a6}
      .rd-flow .rd-flow-node-label{font-size:13px;font-weight:600;line-height:17px}
      .rd-flow .rd-flow-node-state{font-size:10px;color:#8a93a6}
      .rd-flow .rd-flow-node-meta{margin-top:1px;font-size:11px;line-height:15px;color:#6b7385}
      .rd-flow .rd-flow-node-dot{left:-27px;width:16px;height:16px;border-width:3px}
      .rd-flow .rd-flow-node.is-history .rd-flow-node-meta{color:#8a93a6}
      .rd-flow .rd-flow-node.is-current{padding:8px 10px;border-color:#bfdbfe;background:#f8fbff;box-shadow:0 8px 24px rgba(37,99,235,.10)}
      .rd-flow .rd-flow-node.is-current .rd-flow-node-meta{color:#5a6478}
      .rd-flow .rd-flow-node.is-current .rd-flow-node-dot{width:16px;height:16px;left:-27px;box-shadow:0 0 0 4px rgba(37,99,235,.16)}
      .rd-flow .rd-flow-node.is-current .rd-flow-node-state{font-size:10px}
      .rd-flow .rd-flow-node.is-abandoned{margin-left:38px;padding:7px 10px;background:#fffdf7;border:1px dashed #fcd34d}
      .rd-flow .rd-flow-node.is-abandoned .rd-flow-node-dot{left:-25px;width:14px;height:14px;border-width:2px;border-style:dashed}
      .rd-flow .rd-flow-node-branchline{display:block;margin-top:1px;font-size:10px;line-height:14px;color:#b45309}
      .rd-flow .rd-flow-node.is-abandoned .rd-flow-node-state{color:#b45309}
      .rd-flow .rd-flow-node.is-redo,.rd-flow .rd-flow-node.is-pending{padding:7px 10px;border:1px dashed #e5e9f1}
      .rd-flow .rd-flow-node.is-redo .rd-flow-node-dot,.rd-flow .rd-flow-node.is-pending .rd-flow-node-dot{left:-25px;width:14px;height:14px;border-width:2px;border-style:dashed}
      .rd-flow .rd-pipe-checkpoint{padding:0 20px 12px;font-size:10px}

      .rd-flow .rd-flow-node.is-pending{opacity:.6}
      .rd-flow .rd-flow-node.is-pending:last-child{opacity:.45}

      /* exact mock geometry */
      .rd-flow{justify-content:center;padding:14px}
      .rd-flow-panel{width:100%;max-width:420px;margin:0 auto}
      .rd-flow .rd-pipe-head{padding:22px 22px 14px}
      .rd-flow-kicker{font-size:11px}
      .rd-flow-headline{font-size:19px;font-weight:650}
      .rd-flow .rd-pipe-goal{margin-top:3px}
      .rd-flow-counter{font-size:15px;font-weight:700}
      .rd-flow-toolbar{padding:12px 22px 4px}
      .rd-flow .rd-flow-progress{margin:10px 22px 0}
      .rd-flow-legend{padding:10px 22px 0;font-size:11px}
      .rd-flow .rd-graph{padding:14px 22px 14px}
      .rd-flow .rd-graph::before{left:38px}
      .rd-flow .rd-flow-node{min-height:58px;margin-left:36px;margin-bottom:10px;padding:10px 12px}
      .rd-flow .rd-flow-node-dot{left:-29px;width:12px;height:12px;border-width:4px}
      .rd-flow .rd-flow-node.is-current .rd-flow-node-dot{width:12px;height:12px;left:-29px;border-width:4px}
      .rd-flow .rd-flow-node.is-abandoned{margin-left:36px;padding:10px 12px}
      .rd-flow .rd-flow-node.is-abandoned .rd-flow-node-dot{left:-28px;width:14px;height:14px;border-width:2px}
      .rd-flow .rd-flow-node.is-redo,.rd-flow .rd-flow-node.is-pending{padding:10px 12px}
      .rd-flow .rd-flow-node.is-pending{opacity:.62}
      .rd-flow .rd-flow-node.is-pending:last-child{opacity:.45}
      .rd-flow-foot{display:flex;align-items:center;gap:10px;flex:0 0 auto;height:52px;padding:12px 22px;border-top:1px solid #eceff4;background:#fff}
      .rd-flow-foot-label{flex:1;min-width:0;font-size:12px;color:#8a93a6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .rd-pipe-cta{height:32px;padding:0 16px;border:0;border-radius:10px;background:#2563eb;color:#fff;font-family:inherit;font-size:12px;font-weight:600;cursor:pointer}
      .rd-doc{max-width:460px;width:100%;margin:0 auto}
      .rd-doc-head{padding:16px 20px 12px}
      .rd-doc-title{font-size:17px}
      .rd-doc-foot .rd-pipe-btn{height:32px;padding:0 14px;border-radius:9px}

      .rd-doc-canvasbar{display:flex;align-items:center;gap:8px;padding:7px 10px;border:1px solid #e8ecf3;border-bottom:0;border-radius:12px 12px 0 0;background:#f8fafc;font-size:11px;color:#5a6478}
      .rd-doc-canvasbar b{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:5px;background:#2563eb;color:#fff;font-size:9px}
      .rd-doc-canvasbar-right{margin-left:auto;color:#8a93a6;font-size:10px}
      .rd-doc-canvas .rd-pipe-view{border-radius:0 0 12px 12px;border-top:0}

      .rd-doc-shell{box-sizing:border-box;height:100%;padding:14px;background:#eef1f6;display:flex;justify-content:center}
      .rd-doc{max-width:460px;width:100%;height:100%;margin:0 auto;background:#fff;border-radius:18px;box-shadow:0 24px 70px rgba(20,30,55,.18);overflow:hidden}
      .rd-doc .rd-doc-title{font-size:17px;line-height:1.25;font-weight:650}
      .rd-doc-tab-sep{color:#8a93a6;font-size:11px;margin:0 2px}
      .rd-doc-canvasbar-controls{display:flex;align-items:center;gap:4px;margin-left:auto}
      .rd-doc-canvasbar-controls .rd-pipe-btn{height:22px;padding:0 8px;border-radius:6px;font-size:10px}
      .rd-doc .rd-pipe-view .rd-pipe-frame{height:150px}
      .rd-doc .rd-pipe-view .rd-pipe-frame-inner{height:100%;width:100%}
      .rd-doc-foot{border-radius:0 0 18px 18px}

      .rd-doc-canvasbar{position:relative;display:flex;align-items:center;gap:8px;height:30px;padding:0 34px 0 10px;box-sizing:border-box;background:#f8fafc;border:1px solid #e8ecf3;border-bottom:1px solid #eef1f6;border-radius:12px 12px 0 0;font-size:11px;color:#5a6478}
      .rd-doc-canvasbar-static{flex:0 0 auto;width:max-content;min-width:max-content;white-space:nowrap;margin-left:auto;font-size:11px;color:#8a93a6}
      .rd-doc-canvasbar-pct{color:#2563eb}
      
      .rd-doc-canvasbar-more{position:absolute;right:8px;top:4px;width:22px;height:22px;border:0;border-radius:6px;background:transparent;color:#8a93a6;font-size:14px;line-height:1;cursor:pointer}
      .rd-doc-canvasbar-more:hover{background:#eef1f6}
      .rd-doc-canvasmenu{position:absolute;right:8px;top:30px;z-index:8;min-width:190px;padding:8px;border:1px solid #e8ecf3;border-radius:10px;background:#fff;box-shadow:0 12px 30px rgba(20,30,55,.14)}
      .rd-doc-canvasmenu-row{display:flex;gap:6px;margin-top:6px}
      .rd-doc-canvasmenu-row:first-child{margin-top:0}
      .rd-doc-canvasmenu .rd-pipe-btn{height:24px;padding:0 8px;border-radius:6px;font-size:11px}
      .rd-doc-canvasbar .rd-doc-canvasbar-right{display:none}

      .rd-doc .rd-pipe-openpage{display:none}

      .rd-pipe-view{position:relative}
      .rd-quote-bubble{position:absolute;z-index:6;transform:translate(-50%,-115%);display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 10px;border:1px solid #dbe3ef;border-radius:999px;background:#fff;color:#2563eb;font-family:inherit;font-size:11px;font-weight:600;box-shadow:0 6px 18px rgba(20,40,80,.18);cursor:pointer;white-space:nowrap}
      .rd-quote-bubble:hover{background:#f8fbff}

      .rd-doc-gallery{display:grid;grid-template-columns:1fr;gap:10px}
      .rd-doc-galcard{border:1px solid #e8ecf3;border-radius:12px;padding:10px;background:#fff}
      .rd-doc-galcard.is-on{border-color:#2563eb;box-shadow:0 0 0 1px #2563eb;background:#f8fbff}
      .rd-doc-galhead{display:flex;align-items:center;gap:7px;font-size:13px;font-weight:600}
      .rd-doc-galhead b{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:5px;background:#2563eb;color:#fff;font-size:10px}
      .rd-doc-galhead em{margin-left:auto;font-style:normal;font-size:10px;color:#2563eb;font-weight:600}
      .rd-doc-galthumb{margin-top:8px;height:96px;border:1px solid #eef1f6;border-radius:8px;overflow:hidden;background:#f8fafc;display:grid;place-items:center}
      .rd-doc-galthumb iframe{width:100%;height:100%;border:0;pointer-events:none;background:#fff}
      .rd-doc-galph{font-size:11px;color:#8a93a6;letter-spacing:.12em}
      .rd-doc-galactions{display:flex;gap:6px;margin-top:8px}
      .rd-artpage-body{padding:14px 20px}
      .rd-artpage .rd-pipe-view{height:100%}

      .rd-flow .rd-flow-node{height:auto;min-height:58px;align-items:center}
      .rd-flow .rd-flow-node-meta{white-space:normal;line-height:16px;overflow:visible;text-overflow:clip}
      .rd-flow .rd-flow-node.is-current{height:auto}

      .rd-overlay{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;background:#fff;color:#15181f;font-family:"Inter","PingFang SC",system-ui,sans-serif}
      .rd-overlay-head{display:flex;align-items:center;gap:14px;padding:14px 22px;border-bottom:1px solid #eceff4;flex:0 0 auto}
      .rd-overlay-kicker{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#8a93a6}
      .rd-overlay-title{font-size:19px;font-weight:650;margin-top:3px}
      .rd-overlay-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-left:8px}
      .rd-overlay-tab{height:30px;padding:0 12px;border:1px solid #e8ecf3;border-radius:9px;background:#fff;color:#5a6478;font-family:inherit;font-size:12px;cursor:pointer}
      .rd-overlay-tab.is-on{border-color:#2563eb;box-shadow:0 0 0 1px #2563eb;background:#f8fbff;color:#15181f}
      .rd-overlay-close{margin-left:auto;width:30px;height:30px;border:1px solid #e8ecf3;border-radius:8px;background:#fff;color:#5a6478;font-size:14px;cursor:pointer}
      .rd-overlay-body{flex:1;min-height:0;display:flex}
      .rd-overlay-side{width:230px;flex:0 0 auto;border-right:1px solid #eceff4;padding:12px;display:flex;flex-direction:column;gap:8px;overflow:auto}
      .rd-overlay-option{display:flex;align-items:center;gap:8px;height:44px;padding:0 10px;border:1px solid #e8ecf3;border-radius:10px;background:#fff;font-family:inherit;font-size:12px;color:#3d4658;cursor:pointer;text-align:left}
      .rd-overlay-option b{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:6px;background:#eef4ff;color:#2563eb;font-size:10px}
      .rd-overlay-option em{margin-left:auto;font-style:normal;font-size:10px;color:#2563eb;font-weight:600}
      .rd-overlay-option.is-on{border-color:#2563eb;box-shadow:0 0 0 1px #2563eb;background:#f8fbff}
      .rd-overlay-main{flex:1;min-width:0;padding:16px;display:flex}
      .rd-overlay-main .rd-pipe-view{flex:1;height:100%}
      .rd-overlay-main .rd-pipe-frame{height:100%!important}
      .rd-overlay-foot{flex:0 0 auto;display:flex;align-items:center;gap:10px;padding:12px 22px;border-top:1px solid #eceff4;background:#fff}
      .rd-overlay-hint{flex:1;font-size:12px;color:#8a93a6}
      .rd-overlay-foot .rd-pipe-btn{height:32px;padding:0 14px;border-radius:9px;font-size:12px;font-weight:600}
      .rd-overlay-foot .rd-pipe-btn.primary{background:#2563eb;border-color:#2563eb;color:#fff}

      .rd-thread-body{display:flex;flex-direction:column;gap:10px;padding:16px 20px}
      .rd-thread-empty{font-size:12px;color:#8a93a6;line-height:18px}
      .rd-thread-msg{border:1px solid #e8ecf3;border-radius:12px;padding:10px 12px;background:#fff}
      .rd-thread-msg.is-resolved{opacity:.6;background:#f8fafc}
      .rd-thread-meta{font-size:10px;color:#8a93a6;letter-spacing:.04em;text-transform:uppercase;margin-bottom:4px}
      .rd-thread-quote{font-size:11px;color:#8a93a6;border-left:2px solid #2563eb;padding-left:8px;margin-bottom:4px}
      .rd-thread-text{font-size:13px;line-height:20px;color:#2b3344;white-space:pre-wrap}
      .rd-thread-composer{display:flex;gap:8px;align-items:flex-end;margin-top:4px}
      .rd-thread-composer textarea{flex:1}
      .rd-thread-composer .rd-pipe-btn{height:32px;padding:0 14px;flex:0 0 auto}
      .rd-threadpage .rd-doc-body{flex:1;overflow:auto}

      .rd-thread-quoted{font-size:11px;line-height:17px;color:#5a6478;border-left:2px solid #2563eb;padding:2px 0 2px 8px;margin-bottom:6px;white-space:pre-wrap}

      .rd-cmp-body{flex:1;min-height:0;overflow:auto;padding:16px 22px}
      .rd-cmp-viewports{display:flex;gap:6px;margin-left:auto}
      .rd-cmp-viewport{height:28px;padding:0 10px;border:1px solid #e8ecf3;border-radius:8px;background:#fff;color:#5a6478;font-family:inherit;font-size:11px;cursor:pointer}
      .rd-cmp-viewport.is-on{border-color:#2563eb;box-shadow:0 0 0 1px #2563eb;color:#2563eb;font-weight:600}
      .rd-cmp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px;min-height:100%;align-items:stretch}
      .rd-cmp-col{min-width:0;overflow:hidden;display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid #e8ecf3;border-radius:14px;background:#fff;cursor:pointer}
      .rd-cmp-col.is-on{border-color:#2563eb;box-shadow:0 0 0 1px #2563eb}
      .rd-cmp-head{display:flex;align-items:center;gap:7px;font-size:13px;font-weight:600}
      .rd-cmp-head b{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:6px;background:#2563eb;color:#fff;font-size:10px}
      .rd-cmp-head em{margin-left:auto;font-style:normal;font-size:10px;color:#2563eb;font-weight:600}
      .rd-cmp-frame{position:relative;overflow:hidden;border:1px solid #eef1f6;border-radius:10px;background:#fff}
      .rd-cmp-frame iframe{border:0;background:#fff}
      .rd-cmp-ph{display:grid;place-items:center;height:100%;color:#8a93a6;font-size:11px;letter-spacing:.12em}
      .rd-cmp-actions{display:flex;gap:6px}
      .rd-cmp-actions .rd-pipe-btn{height:28px;padding:0 10px;font-size:11px}
      .rd-cmp-actions .rd-pipe-btn.primary{background:#2563eb;border-color:#2563eb;color:#fff}
      .rd-closed-head{padding:26px 22px 12px;border-bottom:1px solid #eceff4}
      .rd-flow.rd-closed .rd-flow-headline{margin-top:4px}
      .rd-flow.rd-closed .rd-flow-counter{margin-left:auto;padding-top:6px}
      .rd-closed-body{flex:1;min-height:0;display:flex;flex-direction:column;gap:8px;padding:18px 22px;overflow:auto}
      .rd-closed-handoff{margin:0;padding:14px;border-radius:12px;background:#f8fafc;border:1px solid #eef1f6;font:12px/20px "Inter","PingFang SC",system-ui,sans-serif;color:#3d4658;white-space:pre-wrap;overflow:auto}
      .rd-closed-meta{font-size:11px;color:#8a93a6}
      @media (max-width: 720px) {
        .rd-cmp-grid{grid-template-columns:1fr}
        .rd-cmp-col{flex:1 1 auto;width:100%}
        .rd-overlay-head{flex-wrap:wrap}
        .rd-cmp-viewports{margin-left:0;order:3;width:100%}
      }

      .rd-cmp-grid.is-mobile{grid-template-columns:1fr}
      .rd-cmp-grid.is-mobile .rd-cmp-col{flex:1 1 auto;width:100%}

      .rd-closed-history{margin-top:4px;align-self:flex-start}
      .rd-closed-list{display:flex;flex-direction:column;gap:6px;margin-top:8px}
      .rd-closed-row{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:#3d4658;padding:6px 8px;border:1px solid #eef1f6;border-radius:8px}
      .rd-closed-row em{font-style:normal;color:#8a93a6;font-size:11px}
      .rd-closed-branches{font-size:11px;color:#8a93a6;margin-top:6px}

      .rd-historypage .rd-doc-body{display:flex;flex-direction:column;gap:8px}
      .rd-history-row{display:flex;flex-direction:column;gap:3px;text-align:left;padding:10px 12px;border:1px solid #e8ecf3;border-radius:10px;background:#fff;font-family:inherit;cursor:pointer}
      .rd-history-row:hover{border-color:#2563eb;background:#f8fbff}
      .rd-history-goal{font-size:13px;font-weight:600;color:#15181f}
      .rd-history-meta{font-size:11px;color:#8a93a6}
      .rd-archive-phase{margin-top:10px;padding:10px 12px;border:1px solid #eef1f6;border-radius:10px;background:#fff}
      .rd-archive-title{display:flex;justify-content:space-between;gap:8px;font-size:13px;font-weight:600;margin-bottom:4px}
      .rd-archive-title em{font-style:normal;font-size:11px;color:#8a93a6;font-weight:400}
      .rd-archive-gate{font-size:11px;color:#8a93a6;margin-top:4px}
      .rd-closed-row{cursor:pointer;font-family:inherit;background:#fff}
      .rd-closed-row:hover{border-color:#2563eb;background:#f8fbff}

      .rd-archive-branches{font-size:11px;color:#8a93a6;margin:6px 0 2px}

      .rd-archive-phase.is-clickable{cursor:pointer;font-family:inherit;text-align:left}
      .rd-archive-phase.is-clickable:hover{border-color:#2563eb;background:#f8fbff}
      .rd-doc-chipbtn{cursor:pointer;font-family:inherit}
      .rd-doc-chipbtn.is-on{border-color:#2563eb;color:#2563eb}
      .rd-archive-frame{width:100%;height:240px;border:1px solid #e8ecf3;border-radius:12px;margin-top:8px;background:#fff}
      .rd-doc-section{margin-bottom:12px}

      .rd-closed-handoff{flex:none;max-height:none;overflow:visible}

      .rd-compare{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;background:#f4f5f7;color:#15181f;font-family:"Inter","PingFang SC",system-ui,sans-serif}
      .rd-compare-head{display:flex;align-items:center;gap:14px;padding:12px 20px;background:#fff;border-bottom:1px solid #e8ecf3;flex:0 0 auto}
      .rd-compare-back{width:30px;height:30px;border:1px solid #e3e8f0;border-radius:8px;background:#fff;color:#5a6478;font-size:14px;cursor:pointer}
      .rd-compare-heading{min-width:0}
      .rd-compare-kicker{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#8a93a6}
      .rd-compare-title{font-size:17px;font-weight:650;margin-top:2px}
      .rd-compare-sub{font-size:11px;color:#8a93a6;margin-top:1px}
      .rd-compare-modes,.rd-compare-viewports{display:flex;gap:4px;background:#f1f3f7;border-radius:9px;padding:3px}
      .rd-compare-mode,.rd-compare-viewport{height:26px;padding:0 10px;border:0;border-radius:7px;background:transparent;color:#5a6478;font-family:inherit;font-size:11px;cursor:pointer;white-space:nowrap}
      .rd-compare-mode.is-on,.rd-compare-viewport.is-on{background:#fff;color:#15181f;font-weight:600;box-shadow:0 1px 2px rgba(20,30,55,.12)}
      .rd-compare-modes{margin-left:auto}
      .rd-compare-close{width:32px;height:32px;border:1px solid #e3e8f0;border-radius:8px;background:#fff;color:#5a6478;font-size:14px;cursor:pointer}

      .rd-compare-body.is-compare{grid-template-columns:repeat(auto-fit,minmax(620px,1fr))}
      .rd-compare-body.is-compare.is-vp-tablet{grid-template-columns:repeat(auto-fit,minmax(330px,1fr))}
      .rd-compare-body.is-compare.is-vp-mobile{grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
      .rd-compare-body.is-single{grid-template-columns:1fr}
      .rd-compare-body{flex:1;min-height:0;overflow:auto;padding:18px 20px;display:grid;grid-template-columns:repeat(auto-fit,minmax(420px,1fr));gap:16px;align-items:start}
      .rd-compare-body.is-single{grid-template-columns:1fr}
      .rd-compare-option{display:flex;flex-direction:column;background:#fff;border:1px solid #e3e8f0;border-radius:14px;overflow:hidden;cursor:pointer;transition:border-color 140ms ease,box-shadow 140ms ease}
      .rd-compare-option:hover{border-color:#c9d3e2}
      .rd-compare-option.is-on{border-color:#2563eb;box-shadow:0 0 0 1px #2563eb,0 14px 34px rgba(20,40,80,.10)}
      .rd-compare-option.is-hidden{display:none}
      .rd-compare-optionhead{display:flex;align-items:center;gap:8px;padding:11px 14px;border-bottom:1px solid #eef1f6}
      .rd-compare-letter{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:7px;background:#eef4ff;color:#2563eb;font-size:11px;font-weight:700}
      .rd-compare-name{font-size:13px;font-weight:600;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .rd-compare-kind{font-size:9px;letter-spacing:.08em;color:#8a93a6;background:#f4f6fa;border-radius:999px;padding:2px 7px}
      .rd-compare-chosen{font-size:10px;color:#4c7a44;background:#e7f0e2;border-radius:999px;padding:2px 8px}
      .rd-compare-selected{font-size:10px;color:#2563eb;font-weight:600}
      .rd-cmp-preview{position:relative;margin:12px;overflow:hidden;border:1px solid #e3e8f0;border-radius:10px;background:#fff}
      .rd-cmp-browser{display:flex;align-items:center;gap:8px;height:26px;padding:0 9px;background:#f7f9fc;border-bottom:1px solid #eef1f6}
      .rd-cmp-dots{display:inline-flex;gap:3px}.rd-cmp-dots i{width:6px;height:6px;border-radius:50%;background:#d5dbe5}
      .rd-cmp-url{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9px;color:#8a93a6}
      .rd-cmp-frame{position:absolute;top:26px;left:0;border:0;transform-origin:top left;background:#fff}
      .rd-cmp-empty{position:absolute;inset:26px 0 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:#8a93a6;font-size:11px;background:#f8fafc}
      .rd-cmp-empty strong{color:#3d4658;font-size:12px}
      .rd-compare-optionfoot{display:flex;gap:8px;padding:0 12px 12px;margin-top:auto}
      .rd-compare-discuss,.rd-compare-choose{height:30px;padding:0 12px;border-radius:8px;border:1px solid #e3e8f0;background:#fff;color:#3d4658;font-family:inherit;font-size:11px;font-weight:600;cursor:pointer}
      .rd-compare-discuss{flex:1}
      .rd-compare-choose{background:#111827;border-color:#111827;color:#fff}
      .rd-compare-choose:hover{filter:brightness(1.1)}
      .rd-compare-foot{flex:0 0 auto;display:flex;align-items:center;gap:10px;padding:10px 20px;background:#fff;border-top:1px solid #e8ecf3}
      .rd-compare-footinfo{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
      .rd-compare-footinfo strong{font-size:12px;font-weight:600}
      .rd-compare-footinfo span{font-size:10px;color:#8a93a6}
      .rd-compare-foot .rd-compare-choose.primary{background:#2563eb;border-color:#2563eb;color:#fff;height:32px}
      .rd-compare-closebtn{height:32px;padding:0 14px;border-radius:8px;border:1px solid #e3e8f0;background:#fff;color:#5a6478;font-family:inherit;font-size:12px;cursor:pointer}
      @media (max-width: 760px) {
        .rd-compare-head{flex-wrap:wrap;gap:8px;padding:10px 12px}
        .rd-compare-modes{margin-left:0}
        .rd-compare-body{grid-template-columns:1fr;padding:12px}
        .rd-compare-foot{flex-wrap:wrap}
      }


      .rd-compare-zoom{height:24px;padding:0 8px;border:1px solid #e3e8f0;border-radius:6px;background:#fff;color:#2563eb;font-family:inherit;font-size:10px;font-weight:600;cursor:pointer}
      .rd-compare-option.is-hidden{display:none}

      .rd-handoff h3{font-size:13px;font-weight:650;margin:0 0 4px}
      .rd-handoff h4{font-size:11px;font-weight:600;color:#5a6478;margin:10px 0 4px}
      .rd-handoff p{font-size:12px;line-height:18px;margin:2px 0;color:#3d4658}
      .rd-handoff-item{font-size:12px;line-height:18px;margin:2px 0;padding-left:12px;position:relative;color:#3d4658}
      .rd-handoff-item::before{content:'';position:absolute;left:3px;top:8px;width:4px;height:4px;border-radius:50%;background:#c3cad8}
      .rd-doc-galthumb{height:auto;padding:0;border:0;background:transparent}
      .rd-doc-galthumb .rd-cmp-preview{margin:0;height:auto;max-height:200px}
      .rd-thread-preview{width:100%;height:170px;border:1px solid #e8ecf3;border-radius:10px;background:#fff;margin-bottom:8px}
      @media (max-width: 1100px) {
        .rd-doc-foot{flex-wrap:wrap;gap:6px}
        .rd-doc-foot .rd-pipe-btn{white-space:nowrap;min-width:72px}
        .rd-doc-foot-space{display:none}
        .rd-doc-blocked{max-width:none}
        .rd-doc-galthumb .rd-cmp-preview{max-height:160px}
      }

      .rd-goal-dialog{position:fixed;inset:0;z-index:40;display:grid;place-items:center;background:rgba(15,23,42,.28)}
      .rd-goal-card{width:min(420px,90vw);background:#fff;border-radius:14px;padding:18px;box-shadow:0 24px 70px rgba(20,30,55,.28);display:flex;flex-direction:column;gap:10px}
      .rd-goal-title{font-size:15px;font-weight:650}
      .rd-goal-hint{font-size:11px;color:#6b7280;line-height:16px}
      .rd-goal-actions{display:flex;justify-content:flex-end;gap:8px}
      .rd-history-chevron{margin-left:auto;color:#8a93a6;font-size:16px;align-self:center}
      .rd-thread-body{display:flex;flex-direction:column}
      .rd-thread-composer{position:sticky;bottom:0;background:#fff;padding-top:8px;margin-top:auto}

      .rd-graph-past{margin-top:10px;padding-top:10px;border-top:1px dashed #e3e8f0}

      .rd-cmp-canvas{position:relative;overflow:auto;background:#fff}
      .rd-cmp-scale{position:relative}
      .rd-cmp-preview.is-actual .rd-cmp-scale{min-width:100%}
      .rd-cmp-frame{position:absolute;top:0;left:0;transform-origin:top left}
      .rd-cmp-zoombtns{display:flex;gap:2px;margin-left:auto}
      .rd-cmp-zoombtn{height:18px;padding:0 6px;border:0;border-radius:5px;background:transparent;color:#8a93a6;font-family:inherit;font-size:9px;cursor:pointer}
      .rd-cmp-zoombtn.is-on{background:#eef4ff;color:#2563eb;font-weight:600}
      .rd-compare-tabs{display:flex;gap:6px;margin-left:8px}
      .rd-compare-tab{height:28px;padding:0 10px;border:1px solid #e3e8f0;border-radius:8px;background:#fff;color:#5a6478;font-family:inherit;font-size:11px;cursor:pointer}
      .rd-compare-tab.is-on{border-color:#2563eb;box-shadow:0 0 0 1px #2563eb;color:#15181f}

      .rd-doc-gallerytabs .rd-doc-canvas{margin-top:8px}
      .rd-doc-tab-chosen{margin-left:6px;font-style:normal;font-size:9px;color:#4c7a44}

      .rd-doc-headtabs{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
      .rd-doc-headtab{height:26px;padding:0 10px;border:1px solid #e3e8f0;border-radius:7px;background:#fff;color:#5a6478;font-family:inherit;font-size:11px;cursor:pointer}
      .rd-doc-headtab.is-on{border-color:#2563eb;box-shadow:0 0 0 1px #2563eb;color:#15181f}

      .rd-closed-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:6px}
      .rd-closed-stats>div{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border:1px solid #eef1f6;border-radius:10px;background:#f8fafc}
      .rd-closed-stats strong{font-size:16px;font-weight:700;color:#15181f}
      .rd-closed-stats span{font-size:10px;color:#6b7280}
      .rd-flow .rd-flow-node-state{font-size:11px;color:#6b7280}
      .rd-flow .rd-flow-node-meta{color:#6b7280}
      .rd-flow .rd-flow-node.is-pending{opacity:.7}
      .rd-flow .rd-flow-node.is-pending .rd-flow-node-label{color:#6b7280}
      .rd-flow-toolbar .rd-pipe-pill:not(button){background:transparent;border-color:transparent;color:#6b7280;cursor:default}
      @media (max-width: 1100px) {
        .rd-doc-shell{position:fixed;inset:0;z-index:950;padding:0;overflow:auto;background:#eef1f6}
        .rd-doc{max-width:none;border-radius:0;min-height:100%}
        .rd-doc-foot{border-radius:0;position:sticky;bottom:0}
      }

      .rd-doc-blocked{font-size:12px;line-height:16px;color:#b45309;max-width:180px}
      .rd-artpage-body{min-height:0}
      .rd-artpage .rd-pipe-view{height:calc(100vh - 190px)}
      .rd-artpage .rd-pipe-view .rd-pipe-frame{height:calc(100vh - 240px) !important}
      @media (max-width: 1100px) {
        .rd-flow{position:fixed;inset:0;z-index:940;height:100%;padding:10px;background:#eef1f6;overflow:auto}
        .rd-flow .rd-flow-panel{max-width:none;width:100%}
      }

      .rd-closed-handoff summary{cursor:pointer;font-size:11px;color:#6b7280;margin-bottom:6px}
      .rd-closed-handoff[open] summary{margin-bottom:8px}

      .rd-doc-foot{flex-wrap:wrap}
      .rd-doc-blocked{flex:0 0 100%;width:100%;order:-1}
      .rd-doc-foot .rd-pipe-btn{white-space:nowrap}
      .rd-pipe-confirm .rd-pipe-btn.primary{background:#b42318;border-color:#b42318}
      .rd-graph-past{display:flex;flex-direction:column;gap:0}
      .rd-graph-past .rd-flow-node{width:auto;align-self:stretch}
      .rd-doc{display:flex;flex-direction:column;height:100%;min-height:0}
      .rd-doc-body{flex:1;min-height:0;overflow:auto}
      .rd-doc-foot{position:sticky;bottom:0}
      .rd-thread-agentnote{font-size:10px;color:#6b7280;margin-top:6px;padding-left:8px;border-left:2px solid #cbd5e1}

      .rd-thread-quoted.is-top{background:#f8fafc;border:1px solid #e8ecf3;border-radius:8px;padding:6px 10px;margin-bottom:4px}

      .rd-doc-blocked{font-size:12px}
      .rd-doc-chip{font-family:inherit;cursor:pointer}

      .rd-mode-title{padding:6px 10px 4px;font-size:10px;letter-spacing:.06em;color:#8a93a6}
      .rd-mode-optiontext{display:flex;flex-direction:column;gap:1px;min-width:0}
      .rd-mode-optiontext small{font-size:10px;color:#8a93a6;font-weight:400}
      .rd-mode-chip .rd-mode-label{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

      .rd-doc-headbtn{height:26px;padding:0 10px;border:1px solid #e3e8f0;border-radius:7px;background:#fff;color:#5a6478;font-family:inherit;font-size:11px;cursor:pointer}
      .rd-thread-msg.is-resolved{opacity:.8}
      .rd-thread-agentnote{font-size:12px}
      @media (max-width: 1100px) {
        .rd-doc-shell{position:fixed!important;inset:0!important;z-index:960;width:100vw!important;padding:0!important}
        .rd-doc{max-width:none!important;width:100%!important}
        .rd-doc-blocked{flex:0 0 100%!important;width:100%!important;order:-1}
        .rd-historypage{width:100%!important}
      }

      .rd-frame-state{position:absolute;inset:0;display:grid;place-items:center;font-size:12px;color:#6b7280;background:#f8fafc;z-index:3}
      .rd-frame-state.is-loading{background:linear-gradient(100deg,#f3f5f9 30%,#e9edf4 50%,#f3f5f9 70%);background-size:200% 100%;animation:rd-shimmer 1.2s linear infinite}
      @keyframes rd-shimmer{from{background-position:200% 0}to{background-position:-200% 0}}

      .rd-frame-skeleton{position:absolute;inset:0;z-index:3;background:linear-gradient(100deg,#f3f5f9 30%,#e9edf4 50%,#f3f5f9 70%);background-size:200% 100%;animation:rd-shimmer 1.2s linear infinite;display:grid;place-items:center;color:#6b7280;font-size:12px}
      .rd-frame-state{display:flex;flex-direction:column;align-items:center;gap:8px;color:#6b7280;font-size:12px}
      .rd-doc-warning{font-size:12px;line-height:16px;color:#b45309;margin:8px 20px 0}


      .rd-doc-shell.is-fullscreen{position:fixed!important;inset:0!important;z-index:970;width:100vw!important;padding:0!important;background:#eef1f6}
      .rd-doc-shell.is-fullscreen .rd-doc{max-width:none!important;width:100%!important;border-radius:0;height:100%}
      .rd-doc-shell.is-fullscreen .rd-artpage-body{padding:0 24px}
      .rd-doc-shell.is-fullscreen .rd-pipe-view .rd-pipe-frame{height:calc(100vh - 190px)!important}

      .rd-doc-headerbtns{display:flex;gap:6px;align-items:center}
      .rd-doc-labelrow{display:flex;align-items:center;justify-content:space-between;gap:8px}

      .rd-ui-empty{display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:12px 14px;border:1px dashed #d9e1ec;border-radius:10px;background:#f8fafc;font-size:12px;color:#5a6478;margin:8px 0}

      .rd-ui-review{position:fixed;inset:0;z-index:985;background:#eef1f6;display:flex;flex-direction:column;gap:10px;padding:12px;color:#15181f}
      .rd-ui-review-head{display:flex;align-items:center;gap:10px;padding:2px 2px 0}
      .rd-ui-review-headmain{min-width:0;display:flex;flex-direction:column;gap:2px}
      .rd-ui-review-kicker{font-size:10px;letter-spacing:.08em;color:#8a93a6}
      .rd-ui-review-title{font-size:16px;font-weight:650}
      .rd-ui-review-sub{font-size:11px;color:#6b7280}
      .rd-ui-review-actions{margin-left:auto;display:flex;gap:8px;align-items:center}
      .rd-ui-review-body{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1.7fr) minmax(340px,.9fr);gap:10px}
      .rd-ui-review-left{position:relative;min-height:0;display:flex;flex-direction:column;background:#fff;border:1px solid #e3e8f0;border-radius:12px;overflow:hidden}
      .rd-ui-review-left .rd-pipe-view{flex:1;min-height:0}
      .rd-ui-review-left .rd-pipe-view .rd-pipe-frame{height:100%!important;min-height:420px}
      .rd-ui-review-right{min-height:0;display:flex;flex-direction:column;background:#fff;border:1px solid #e3e8f0;border-radius:12px;overflow:hidden}
      .rd-ui-chat{flex:1;min-height:0;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:10px}
      .rd-ui-chat-empty{font-size:12px;line-height:18px;color:#8a93a6;padding:18px 8px}
      .rd-ui-msg{display:flex;flex-direction:column;gap:3px;padding:8px 10px;border:1px solid #eef1f6;border-radius:9px;background:#f8fafc}
      .rd-ui-msg.is-resolved{opacity:.8}
      .rd-ui-msg-meta{font-size:10px;color:#8a93a6}
      .rd-ui-msg-text{font-size:12px;line-height:18px;white-space:pre-wrap}
      .rd-ui-review-compose{border-top:1px solid #eef1f6;padding:10px;display:flex;flex-direction:column;gap:6px}
      .rd-ui-compose-actions{display:flex;justify-content:flex-end}
      .rd-ui-review-foot{border-top:1px solid #eef1f6;padding:8px 10px;display:flex;align-items:center;gap:8px}
      .rd-ui-review-note{font-size:11px;line-height:15px;color:#8a93a6;flex:1}
      .rd-ui-draft{position:absolute;left:14px;right:14px;bottom:14px;z-index:4;background:#fff;border:1px solid #d9e1ec;border-radius:12px;box-shadow:0 14px 40px rgba(20,30,55,.18);padding:10px;display:flex;flex-direction:column;gap:7px}
      .rd-ui-draft-head{font-size:11px;color:#5a6478}
      .rd-ui-draft-actions{display:flex;justify-content:flex-end;gap:6px}
      @media (max-width: 1100px) { .rd-ui-review-body{grid-template-columns:minmax(0,1.4fr) minmax(300px,.9fr)} }
      @media (max-width: 820px) { .rd-ui-review-body{grid-template-columns:1fr;grid-template-rows:minmax(320px,1.2fr) minmax(260px,1fr)} }

      .rd-agent-strip{display:flex;align-items:center;gap:7px;margin:0 20px 4px;padding:7px 10px;border:1px solid #e3e8f0;border-radius:8px;background:#f8fafc;color:#5a6478;font-family:inherit;font-size:11px;line-height:15px;text-align:left}
      .rd-agent-strip.is-working{color:#2563eb;border-color:#dbe7ff;background:#f5f8ff}
      .rd-agent-strip.is-done{color:#4c7a44;border-color:#dcebd8;background:#f6fbf4;cursor:pointer}
      .rd-agent-strip i{width:7px;height:7px;border-radius:50%;background:currentColor;flex:none;animation:rd-pulse 1.2s ease-in-out infinite}
      @keyframes rd-pulse{0%,100%{opacity:.35;transform:scale(.9)}50%{opacity:1;transform:scale(1.1)}}
      .rd-ui-compare-modal{position:fixed;inset:0;z-index:990;background:rgba(15,23,42,.42);display:flex;flex-direction:column;padding:20px;gap:10px}
      .rd-ui-compare-head{display:flex;align-items:center;justify-content:space-between;background:#fff;border-radius:10px;padding:8px 12px}
      .rd-ui-compare-grid{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:10px}
      .rd-ui-compare-grid>section{min-height:0;display:flex;flex-direction:column;gap:6px;background:#fff;border-radius:10px;padding:8px}
      .rd-ui-compare-frame{flex:1;min-height:0;width:100%;border:1px solid #e3e8f0;border-radius:8px;background:#fff}

      .rd-ui-confirm-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:2px}
      .rd-ui-confirmed{font-size:11px;color:#4c7a44}
      .rd-agent-strip.is-done{justify-content:space-between}
      .rd-pipe-open{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);font-family:inherit;font-size:12px;font-weight:500;font-variant-numeric:tabular-nums;cursor:pointer}
      .rd-pipe-open:hover{background:var(--dsw-alias-interactive-bg-hover)}
      .rd-pipe-activity{margin:8px 0 0;padding:6px 8px;border-radius:8px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary);font-size:12px;line-height:17px}
      .rd-pipe-activity-title{color:var(--dsw-alias-label-caption);font-weight:600}
      .rd-pipe-activity-item{display:flex;gap:6px;overflow-wrap:anywhere}
      .rd-pipe-activity-tool{color:var(--dsw-alias-brand-primary);flex:0 0 auto}
      .rd-pipe-view{margin-top:8px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;overflow:hidden;background:var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-layer-1))}
      .rd-pipe-frame{position:relative;width:100%;height:300px;overflow:hidden}
      .rd-pipe-frame-inner{display:block;width:100%;height:100%;border:0;background:#fff}
      .rd-pipe-region-layer{position:absolute;inset:0;cursor:crosshair;background:transparent}
      .rd-pipe-region-rect{position:absolute;border:1px dashed var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent);pointer-events:none}
      .rd-pipe-region-rect.is-draft{border-style:solid;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 18%,transparent)}
      .rd-pipe-region-num{position:absolute;top:-16px;left:-1px;padding:0 4px;border-radius:4px;background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-inverse,#fff);font-size:11px;line-height:14px}
      .rd-pipe-pre{margin:0;padding:10px;max-height:320px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;font-family:inherit;font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary)}
      .rd-pipe-artifact-empty{padding:10px;color:var(--dsw-alias-label-caption);font-size:11px}
      .rd-pipe-hint{margin-top:6px;color:var(--dsw-alias-label-caption);font-size:11px}
      .rd-pipe-fb{display:flex;flex-direction:column;gap:4px;margin-top:8px}
      .rd-pipe-fb-item{padding:6px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:17px;overflow-wrap:anywhere}
      .rd-pipe-fb-item.is-resolved{opacity:.6}
      .rd-pipe-fb-head{display:flex;gap:6px;align-items:center;color:var(--dsw-alias-label-caption);font-size:11px}
      .rd-pipe-fb-quote{margin:4px 0 0;padding-left:6px;border-left:2px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-caption)}
      .rd-pipe-target{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
      .rd-pipe-target-chip{padding:1px 6px;border-radius:999px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-caption);font-size:11px}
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
          h('div', { className: 'rd-mode-title' }, t('modeTitle')),
          MODES.map(id => h('button', {
            key: id, type: 'button', role: 'option', className: 'rd-mode-option',
            'aria-selected': id === state.mode,
            onClick: () => { const action = state.onSelect; store.update({ open: false }); action?.(id) },
          }, h('span', { className: 'rd-mode-option-icon' }, glyph(id)), h('span', { className: 'rd-mode-optiontext' }, h('span', null, label[id]), h('small', null, t(`mode${id[0].toUpperCase()}${id.slice(1)}Hint`))), check))))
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
          const height = MODES.length * 46 + 44
          const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))
          const top = Math.max(8, Math.min(rect.top >= height + 8 ? rect.top - height - 6 : rect.bottom + 6, window.innerHeight - height - 8))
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
          h('span', { className: 'rd-mode-label' }, `${t('modeChipPrefix')}${label[mode]}`),
          h('span', { className: `rd-mode-chevron${open ? ' open' : ''}` }, chevron)))
      }
    }

    /** Compact pipeline chip in the composer tool row; opens the floating panel. */
    function makeFlowChip(ctx) {
      return function FlowChip({ sessionId, t, useSessions }) {
        const flow = useFlow(ctx, sessionId)
        const position = flowPosition(flow)
        const preset = useSessions?.(state => state.byId[sessionId]?.projectionValues?.agentPreset)
        const trigger = useRef(null)
        const [emptyOpen, setEmptyOpen] = useState(false)
        const [emptyGoal, setEmptyGoal] = useState('')
        const state = useStore()
        const open = state.flowOpen && state.flowSession === sessionId
        if (!position) {
          if (preset !== 'dev-workflow') return null
          return h(React.Fragment, null,
            h('button', { type: 'button', className: 'rd-flow-chip is-empty', ref: trigger, onClick: () => setEmptyOpen(true) }, h('style', null, css), h('span', { className: 'rd-mode-label' }, t('pipeOpen'))),
            emptyOpen
              ? h('div', { className: 'rd-goal-dialog', role: 'dialog', 'aria-modal': 'true' },
                h('div', { className: 'rd-goal-card' },
                  h('div', { className: 'rd-goal-title' }, t('flowStartNew')),
                  h('div', { className: 'rd-goal-hint' }, t('pipeEmpty')),
                  h('textarea', { className: 'rd-pipe-input', rows: 2, autoFocus: true, value: emptyGoal, placeholder: t('flowGoalPlaceholder'), onChange: (event) => setEmptyGoal(event.target.value) }),
                  h('div', { className: 'rd-goal-actions' },
                    h('button', { type: 'button', className: 'rd-pipe-btn', onClick: () => setEmptyOpen(false) }, t('pipeCancel')),
                    h('button', { type: 'button', className: 'rd-pipe-btn primary', disabled: emptyGoal.trim() === '', onClick: () => { const goal = emptyGoal.trim(); setEmptyOpen(false); setEmptyGoal(''); runCommand(ctx, sessionId, `/workflow start ${goal}`); runPrompt(ctx, sessionId, `【新目标】开始新流程：${goal}`) } }, t('flowStartGoal')))))
              : null)
        }
        const text = `${position.index}/${position.total}`
        const aria = `${t('flowAria')}: ${position.phase?.label ?? ''} (${text})${position.paused ? ` · ${t('flowResume')}` : ''}`
        const toggle = () => {
          store.update({ open: false })
          openPipelinePane(ctx, trigger.current)
        }
        return h(React.Fragment, null,
          h('style', { key: 'rd-flow-css' }, css),
          h('button', {
            ref: trigger, type: 'button', className: `rd-flow-chip${position.paused ? ' is-paused' : ''}`,
            title: `${t('flowLabel')} · ${position.phase?.label ?? ''}${flow?.goal ? ` · ${flow.goal}` : ''}`,
            'aria-label': aria, 'aria-haspopup': 'dialog',
            disabled: !sessionId, onClick: toggle,
          },
          flowGlyph,
          h('span', { className: 'rd-flow-chip-label' }, `${t('flowLabel')} ${text}`),
          position.paused ? h('span', { className: 'rd-mode-label' }, '⏸') : null))
      }
    }

    /** Non-interactive progress badge in one sidebar session row. */
    function makeFlowBadge(ctx) {
      return function FlowBadge({ sessionId }) {
        const flow = useFlow(ctx, sessionId)
        const position = flowPosition(flow)
        if (!position) return null
        const text = position.paused ? `⏸ ${position.index}/${position.total}` : `${position.index}/${position.total}`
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
      inject: ['slots', 'sessions', 'locale', 'remote', 'remote.commands', 'remote.session', 'remote.workspaceFiles', 'sidebarRightTabs', 'sidebarRight'],
      apply(ctx) {
        ctxRef = ctx
        const t = ctx.locale.bind('rd.mode')
        ctx.effect(() => ctx.locale.register('rd.mode', COPY), 'rd-workflow.mode-locale')
        // Right-sidebar pipeline tab: the type, its body, and its chip title.
        if (typeof ctx.sidebarRightTabs?.register === 'function') {
          ctx.effect(() => {
            try {
              return ctx.sidebarRightTabs.register({
                id: PIPELINE_ID,
                kind: PIPELINE_KIND,
                priority: 'extension',
                title: () => t('pipeTitle'),
              })
            } catch (error) {
              console.error('rd-workflow: pipeline tab type registration failed', error)
              return () => {}
            }
          }, 'rd-workflow.pipeline-tab')
        }
        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab', key: PIPELINE_ID, locale: 'rd.mode',
        }, PipelineBody)), 'rd-workflow.pipeline-tab-body')
        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab.title', key: PIPELINE_ID, locale: 'rd.mode',
        }, PipelineTitle)), 'rd-workflow.pipeline-tab-title')
        ctx.slots.inject('conversation.session.header.actions', () => ctx.slots.register({
          name: 'conversation.session.header.actions', id: 'rd-pipeline-open', order: 20, locale: 'rd.mode',
        }, makePipelineButton(ctx)))
        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left', id: 'rd-mode', order: 30, locale: 'rd.mode',
        }, makeControl(ctx)))
        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left', id: 'rd-flow-chip', order: 31, locale: 'rd.mode',
        }, makeFlowChip(ctx)))
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay', id: 'rd-mode-menu', order: 40, locale: 'rd.mode',
        }, ModeMenu))
        ctx.slots.inject('sidebar.session.row.trailing', () => ctx.slots.register({
          name: 'sidebar.session.row.trailing', id: 'rd-flow-badge', order: 20, locale: 'rd.mode',
        }, makeFlowBadge(ctx)))
      },
    }
  },
})
