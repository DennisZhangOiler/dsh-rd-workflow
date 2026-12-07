# dsh-rd-workflow 0.11.0

流程管线版本：把研发流程从“prompt 里写好的阶段”变成会话里可见、可点、可恢复的 7 阶段管线。

## 中文摘要

### 新增

- **流程管线（pipeline）**：7 个阶段 —— 目标与范围 → 契约与验收 → UI 设计 → 开发实现 → 测试验证 → 验收确认 → 交付。
  - 模型用 `pipeline` 工具推进：`status` / `start` / `advance` / `goto` / `pause` / `resume` / `checkpoint`，以及阶段记录 `update`（summary/plan/gate/evidence）/ `artifact` / `choose`。
  - 人用 `/workflow` 命令：`status` / `advance <phase>` / `pause` / `resume` / `rollback <phase>` / `start <goal>` / `feedback <phase> <意见>` / `choose <artifact-id>`。
  - 两边写入同一份状态：`rdWorkflow` 会话投影，侧边栏和面板都读它。
- **右侧栏「流程」面板**：composer 的 `流程 n/m` chip 在右侧栏打开完整管线页。每个阶段是一张卡片，记录 **做了什么 / 怎么规划 / 为什么能过 / 证据 / 产物**（如三套 UI 方案，可点选），并保留历史修改意见。
  - 当前阶段可以 **提修改意见**（只给这一步，改完等你确认）或 **确认通过，下一步**；已完成阶段可以 **回退到此步**。
  - 只有人的确认动作会把阶段标记为 approved；模型自己推进不算通过。
- **侧边栏进度徽标**：有管线的会话行显示 `n/m`（无状态时不渲染）。
- **`rd-workflow-pipeline` playbook 接进 `prompt.md`**：阶段 gate、UI 设计 skill 选择、检查点、暂停/恢复/回退规则。

### 修复

- **工具重名**：管线工具原先注册成 `workflow`，与本预设里已有的 `@deepseek-ai/dsh-tool-workflow` 冲突；现在改成 `pipeline`，`/workflow` 仍是人的命令。
- **会话可重开**：不再写插件私有的 `rd-workflow/state` 会话事件，改为折叠核心的 `tool/call` 与 `command/run` 事件；卸载插件或升级 DSH 后，历史会话不会因为未知事件打不开。
- **工具定义**：`parameters` 改为注册表要求的原始 JSON Schema（对象 + 顶层 `required`），补上必填的 `output` schema 与渲染，`execute` 返回规范化 JSON 值。
- **命令定义**：handler 使用文档中的 invocation 对象；非法 phase 在任何状态变更之前就被拒绝；不再构造 `agent.inject` 负载。
- **客户端 slot 约定**：`sidebar.session.row.trailing` 只放非交互内容，徽标改为不可点击；交互入口放在 composer 行。补上了 chip/面板/徽标的样式与主题 token。
- **多语言回退**：管线文案进入英文基础字典，其他语言不会再取到 undefined。

### 验证

- `npm test`（单元测试 + E2E gate）与 `npm run check`。
- `DSH_BIN=<dsh> npm run test:smoke`：临时 `DSH_HOME` 与临时 profile 安装/卸载，不接触真实 `~/.dsh`。

## Install

```text
plugin_manager action=install_bundle target=@denniszhangoiler/dsh-rd-workflow@0.11.0
```

GitHub Packages 需要先配置 `@denniszhangoiler:registry` 和认证；target 相同。

## Compatibility

- DSH `>=0.2.2-rc.5 <0.3.0`
- Node.js 22+
- Web profile with the documented Host services (`tools`, `commands`, `sessionProjections`).

## Notes

- 客户端包：`@denniszhangoiler/dsh-rd-workflow-client@0.10.41`（先于主包发布）。
- `/workflow` 与 `pipeline` 工具共用同一状态；不需要第三种记录方式。
- 管线状态不写入私有事件类型，卸载后会话仍可重新打开。
- 不修改 profile 默认预设，不删除会话历史。
