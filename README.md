# dsh-rd-workflow

[中文](README.md) | [English](README.en.md)

DeepSeek Harness 的 **研发管线**：把开发、调研和项目编排放进一条**可见的 7 阶段管线**，强度可切换，选择和修改意见都留在会话里。

## 快速开始

1. 安装：当前 0.11.0 为发布候选，尚未上架公共 registry。本地/测试用本仓库绝对路径安装：

   ```text
   plugin_manager action=install_bundle target=<本仓库绝对路径>
   ```

   公共 registry 最新版为 0.10.0，不含本文的完整管线；0.11.0 发布后 target 用 `@denniszhangoiler/dsh-rd-workflow@0.11.0`。
2. 新建会话，选择 **研发管线** 预设。
3. composer 的 **流程** chip 打开右侧流程面板；旁边的 **轻量 / 标准 / 深度** 选择器控制流程强度。

没有目标时，点 **流程** 会打开“开始新目标”对话框；写一句目标即可进入 7 阶段流程。简单任务不必走流程。

> 术语：**closed** 是流程完成页；**gate** 是阶段通过条件；**chip** 是 composer 里的流程入口按钮。

## 三档强度

| 强度 | 适合 | 默认做法 |
|---|---|---|
| 轻量 | 文案、单文件修复、诊断、小而可逆的改动 | 简短验收，直接做；不强制独立评审 |
| 标准 | 普通功能、bugfix、重构、UI 改动 | 写验收契约；中高风险/UI/关键决策做一次独立评审 |
| 深度 | 高风险、安全、迁移、生产、多模块 | 完整契约与证据；独立评审；UI 多方案评分；人工 gate |

强度只改变流程要求，不换工具集。安全、密钥、受保护分支、破坏性操作和高风险发布的人工确认，任何强度都不能省。

## 7 阶段管线

`目标与范围 → 契约与验收 → UI 设计 → 开发实现 → 测试验证 → 验收确认 → 交付`

- 模型用 `pipeline` 工具推进；人用 `/workflow` 命令：
  `status` / `advance <phase>` / `pause` / `resume` / `rollback <phase>` / `switch <分支序号>` / `resolve <意见序号> [phase]` / `start <goal>` / `feedback <phase> <note>` / `choose <artifact-id>` / `history` / `goal <text>`。
- 阶段内容可以留空（例如非界面任务不产出 UI 设计），但 7 个阶段仍按顺序确认；`UI 设计` 只对界面任务使用。
- 多方案阶段必须先 `/workflow choose`，未选择不能确认通过。
- 回退会保留被放弃分支的快照；历史分支详情页可用 `/workflow switch <分支序号>` 切回。

## 界面

### 路线与阶段

- 流程面板显示本轮阶段，上一轮以独立分组展示；当前、已放弃、需重做、未开始有明确状态。
- 点阶段进入详情：`做了什么 / 怎么规划 / 为什么能过 / 证据 / 产物 / 修改意见 / 系统记录`。
- 阶段底部：`修改意见`、`回退到此步`、`确认通过`；只有人的确认才会推进。
- 1100 及以下宽度时，流程页面使用全屏抽屉，不挤在窄侧栏里。

### UI 方案与对比

- 进入 `UI 设计` 且已有产物时自动打开对比工作台。
- 支持最多 24 个方案：2 套并排、3 套三列总览、更多自动换行；可切并排/三列/单列、桌面/平板/手机视口，每套可放大到 100% 平移。
- **插件生成的对比页**按一个 HTML 产物接入，不拆结构；在工作台或阶段详情中可直接全屏打开它，保留插件自己的对比与选择界面。页面内部的选择不会写入工作流；请用外层「选择此方案」记录整页 artifact。
- 选择 HTML 方案后自动进入**全屏框选**：框一块区域即可在讨论里带该区域坐标提修改意见；也可切换文字选择。
- 点「在此方案上讨论修改」进入全屏分栏：左侧设计图可直接框选或选文字，框完弹出意见输入框；右侧是持续对话，agent 每轮只改这套方案。意见全部 resolve 后点「UI 定型，进入下一步」自动选择并进入实现阶段。
- 讨论支持多轮、引用、逐条 resolve；修改意见未解决时不能确认通过。

### 目标、完成与历史

- “开始新目标”对话框屏幕居中；也可以在 closed 页或空会话的 **流程** 入口打开。
- 完成 7 阶段后进入 closed：统计、7 阶段行、交接摘要、开始新目标、目标历史。
- 目标历史按**本对话**归档，只收录已完成流程，最多 20 条；归档只读，保留产物内容（每个产物最多前 8000 字符，完整内容仍在原路径）、选中方案、意见和系统记录。

## 消息判断

流程进行中，用户只发一段话、没有 `/workflow start` 时，agent 会先判断：

- 多阶段成果 → 建议围绕这段话建立目标，并给出启动命令；
- 单步小任务 → 直接按轻量/快速方式完成，不启动流程，摘要保持很短，方便上下文压缩。

这是 prompt 级判断，不是硬编码分类器。

## 与其他 DSH 能力的关系

- **Agent Teams**：Team 管“谁来做、任务如何分派”；本插件管“按什么步骤做、什么算完成”。轻量/标准默认不需要 Team；多模块并行或深度项目再开。
- **项目文档**：建议项目维护 `AGENTS.md`、`docs/DEV_WORKFLOW.md`、`docs/DELIVERY.md`、`docs/UI.md`、`docs/RESEARCH.md`；没有时 agent 会先推断并只问一次。
- **长任务恢复**：Deep 或多轮任务可用项目根 `WORKFLOW-STATE.md` 记录 Mode/Goal/Done/Next/Blocked/Review。

## 兼容性与边界

- DSH `>=0.2.2-rc.5 <0.3.0`；Node.js 22+；Web profile。
- UI 面板是右侧栏插件；窄屏下阶段/历史页会全屏，不改变宿主布局。
- 目标历史只归档已完成流程，不归档聊天原文；讨论里 agent 的改动以 resolved 说明呈现，原文需回会话查看。
- 不替代人工代码评审、安全评审或发布负责人；不会自动把普通任务升级成深度流程。

## 开发与验证

```sh
npm test                 # 单元测试 + E2E gate（当前 31 个测试全过）
npm run check            # 包内容与 patch 检查
npm run e2e:functions    # 隔离实例：命令/状态/分支/线程
npm run e2e:ui           # 隔离实例：对比、全屏框选、closed、历史
DSH_BIN=<dsh> npm run test:smoke
```

E2E 需要已准备的隔离实例，不是空白实例一键自举：`e2e:functions` 默认 fork 模板会话（`TEMPLATE_SESSION` 覆盖）；`e2e:ui` 需要 UI/closed 会话（`UI_SESSION_TITLE` / `CLOSED_SESSION_TITLE`）和 Chrome（`CHROME_BIN`）。先启动隔离实例：

```sh
DSH_HOME=$HOME/.dsh-test-3097 TMPDIR=$HOME/.cache/dsh-tmp \
  dsh --profile web --port 3097 --no-open
DSH_TEST_URL="http://127.0.0.1:3097/?token=<token>" npm run e2e:ui
```

发布与历史文档在 [`docs/`](docs/)，agent 操作文档见 [`AGENT.md`](AGENT.md)，当前发布说明见 [`docs/RELEASE-0.11.0.md`](docs/RELEASE-0.11.0.md)，变更记录见 [`CHANGELOG.md`](CHANGELOG.md)。

## License

MIT
