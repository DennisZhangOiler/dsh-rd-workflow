# dsh-rd-workflow 0.10.0

长任务恢复版本：修复 0.9.x 的客户端控件缺失，并让 Deep/多轮任务在压缩或重启后还能继续。

## 中文摘要

### 修复

- **强度选择器重新出现**：客户端模块 id 之前仍是旧的 unscoped 名，Web loader 按 scoped 包名查找失败，composer 控件一直不渲染。现在 id 与包名一致；客户端包发布 **0.9.1**。
- 不再出现 `duplicate factory registration` 报错。

### 新增

- **预设补齐 goal / schedule 工具**：`dsh-tool-goal`、`dsh-command-goal`、`dsh-tool-schedule`。
  - 之前预设没有这些工具，所以“12 点开始”只能口头承诺，Team 之外也没有自动续跑手段。
  - 现在 Deep 多轮任务可以创建持久 goal，DSH 会自动继续后续轮次；约定时间可以用 `schedule_create`。
- **`WORKFLOW-STATE.md`**：Deep/多轮任务在项目根维护 6 行状态（mode/goal/done/next/blocked/review）。
  - 阶段边界和停止时更新；压缩、重启、新会话后先读它。
  - 计划不等于完成：做到验收或真正阻塞为止。
  - 没有记录的独立 review = 未完成。
- 模板：[`docs/WORKFLOW-STATE.template.md`](WORKFLOW-STATE.template.md)

### 验证（0.10.0 候选）

- `npm test`：12/12 + E2E gate；`npm run check`；`npm run test:smoke`。
- 临时 profile 实测：
  - composer 强度选择器出现，可切到深度；
  - Deep 任务一次连续完成多步，不再“一步一停”；
  - 自动创建契约（含 SHA-256）、状态文件、变异负向测试；
  - 独立 verifier 子智能体给出 PASS，并把身份/模型/时间/结论写进状态文件。

## Install

```text
plugin_manager action=install_bundle target=@denniszhangoiler/dsh-rd-workflow@0.10.0
```

GitHub Packages 需要先配置 `@denniszhangoiler:registry` 和认证；target 相同。

## Compatibility

- DSH `>=0.2.2-rc.5 <0.3.0`
- Node.js 22+
- Web profile with documented Host services.

## Notes

- 客户端包版本：`@denniszhangoiler/dsh-rd-workflow-client@0.9.1`。
- 从 0.9.x 升级会自动带上客户端修复。
- 没有运行时之外的变化；不会修改 profile 默认预设。
