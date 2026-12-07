# 功能测试矩阵（rd-workflow）

## 自动化：`npm test`（28 个，node:test，无需浏览器）

覆盖：投影只 fold 核心事件；start/update/gate；**完整七阶段（含交付完成态）**；gate/approval/暂停/非法输入的守卫；回退快照；**分支切换 + 切换后确认 + 切回**；feedback 重开；**thread 多消息**；resolve；artifacts 上限；命令解析；客户端契约与 locale 唯一性。

## 功能 E2E：`npm run e2e:functions`（隔离实例）

先启动隔离实例（**不要用真实 DSH**）：

```sh
DSH_HOME=$HOME/.dsh-test-3097 TMPDIR=$HOME/.cache/dsh-tmp dsh --profile web --port 3097 --no-open
DSH_TEST_URL="http://127.0.0.1:3097/?token=<token>" npm run e2e:functions
```

用例：全流程跑到 finished；回退保留快照；切换分支并确认/继续；切回旧分支；线程两条消息；resolve。当前结果：**7/7 PASS**。

## 浏览器 E2E：`npm run e2e:ui`（隔离实例，自动化）

`DSH_TEST_URL=... npm run e2e:ui`（会话自动发现，可用 UI_SESSION_TITLE/CLOSED_SESSION_TITLE 覆盖）

断言：进入 UI 阶段自动全屏（≥1200px）；≥2 列并排且每列右边缘在视口内、`.rd-cmp-body` 无横向滚动；手机视口 grid 只有 1 条轨道；方案选择写入 projection；closed 显示交接摘要；查看历史出现七行阶段；无未捕获异常。当前：**9/9 PASS**。

其他浏览器行为（浮动引用、讨论多轮、回退/切换）由功能 E2E + 评审覆盖。

## 已知未自动化

- 真实 agent 的多轮回复质量与自动 resolve 时机（依赖模型，E2E 只验证命令/存储）；
- 真实项目 dogfood（在隔离实例跑一个小项目，下一步）。

## Dogfood（真实小项目，隔离实例）

- 会话「Dogfood · 番茄钟」：agent 用 pipeline 跑完 7 阶段；UI 阶段注册 2 套 HTML 方案；开发阶段产出 demo-timer/index.html 并注册 path artifact；测试/验收/交付 gate 齐全；
- 通过 UI 确认 7/7，`finished=true`；路线显示「已完成」，方案墙/大屏 overlay 正常；
- 产物文件已移入 `.oil-ui/dogfood/demo-timer`（不污染仓库）；隔离实例的会话 cwd 是仓库，后续 dogfood 建议单独工作区。

## 方案对比与大屏（本轮）

- 进入 UI 阶段自动全屏对比（≥1 个产物），并排多列 + 桌面/平板/手机视口切换；手机视口单列；
- 交付完成进入 closed：显示交接摘要、开始新目标入口，流程只读；
- 简单任务指引写入 preset prompt（单步改动建议直接做，不启流程）；
- 浏览器 E2E：自动 overlay、3 列、视口切换、手机单列、closed handoff、无控制台错误。

## 目标历史（本轮）

- 完成流程自动归档：goal、交接摘要、七阶段记录、产物路径、分支；
- `/workflow start` 新目标保留历史（最多 20 条）；`/workflow history` 可列出；
- UI：closed 页「目标历史」→ 归档列表 → 归档详情（交接摘要+阶段记录）；closed 阶段行可点进只读详情；
- E2E：`e2e:ui` 断言目标历史列表、归档阶段/产物 chip/分支 trail；`e2e:functions` 断言 `/workflow history` 输出；单测覆盖 finish 归档、start 保留历史、**20 条上限淘汰最旧**。

## 归档可回看（本轮修复）

- 目标历史标注「本对话 · 目标历史」，不与其它会话混排；
- 归档条目可点进归档详情；归档详情里每个阶段可点进只读阶段页；
- 归档保留 plan、产物内容（≤8000 字符）、选中方案 chosen、意见（含引用/解决状态）与系统记录，因此能回看「选了哪套、为什么、讨论过什么」；
- E2E：归档阶段可点、详情标题/labels、选中方案（有则断言）、意见/系统记录；交接摘要全量展开（不再被裁成一行）。

## 归档可回看（第 2 轮，使用者视角）

- 只归档 completed（closed）目标；未完成流程不再出现在目标历史；
- 历史范围标注「本对话 · 目标历史」，归档/归档阶段页同样标注；
- 归档阶段页保留 plan、产物内容、chosen、feedback（含引用/解决）与 activity；
- 交接摘要全量展开；
- e2e-ui 自建 closed 归档（choose B + 反馈 + resolve），断言 chosen=「✓ 方案B」、feedback>0、无未捕获异常。

## 归档 E2E 精确化（第 3 轮）

- e2e-ui 从干净模板会话 fork 出「历史详情验收 · UI 选择」，用 `/workflow goal` 设置目标；只写一条带引用意见并 resolve；
- 断言归档阶段 chosen=「✓ 方案B（html）」、feedback 恰好 1 条、0 未捕获异常；
- 新增 `/workflow goal <文本>` 命令（用户可用，模型不可）。
