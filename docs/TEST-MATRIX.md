# 功能测试矩阵（dsh-rd-workflow 0.11.0）

验证目标：状态投影、七阶段流程、多方案选择、全屏框选、讨论/回退/历史、UI 关键路径。真实模型回复质量不在自动化范围内。

## 1. 单元测试：`npm test`

当前 **31 个测试全过**，覆盖：

- 投影只折叠核心 `tool/call` 与 `command/run` 事件；
- `start` / `update` / gate / artifact / choose / resolve / feedback；
- 完整七阶段到 `finished/closed/handoff`；
- 多方案未选择时禁止 `advance`（服务端守卫）；
- 暂停/恢复、非法 phase、确认前守卫；
- 回退快照、分支切换、切换后确认、切回旧分支；
- 讨论多消息、resolve、artifacts 上限；
- `/workflow goal`、`/workflow history`、closed 归档与 20 条上限；
- 客户端契约、locale 键唯一性。

## 2. 功能 E2E：`npm run e2e:functions`

前置：已准备的隔离实例和模板会话（默认 `session-825cdb97-c104-42bb-b2c9-fb022f989892`，可用 `TEMPLATE_SESSION` 覆盖）。不要用真实 `~/.dsh`：

```sh
DSH_HOME=$HOME/.dsh-test-3097 TMPDIR=$HOME/.cache/dsh-tmp \
  dsh --profile web --port 3097 --no-open
DSH_TEST_URL="http://127.0.0.1:3097/?token=<token>" npm run e2e:functions
```

覆盖 8 个 check，归为 7 类场景：全流程 → closed；`/workflow history`；回退保留快照；切换分支并确认/继续；切回旧分支；讨论两条消息；resolve。当前 **PASS**。

## 3. 浏览器 E2E：`npm run e2e:ui`

前置：已有的 UI 阶段会话（≥2 个方案，`UI_SESSION_TITLE` 覆盖）和 closed 会话（`CLOSED_SESSION_TITLE` 覆盖），以及可执行的 Chrome（`CHROME_BIN` 覆盖）。

```sh
DSH_TEST_URL="http://127.0.0.1:3097/?token=<token>" npm run e2e:ui
```

2026-12-08 复跑 **19 项断言 PASS**：

- UI 阶段自动打开对比工作台；≥2 列并排、无横向滚动；手机视口单列；
- 选择写入 projection；**新选 HTML 方案 → UI 讨论分栏**；自适应并排/手机多列；
- closed 交接摘要、7 阶段行、只读阶段详情；
- 目标历史行、归档目标、归档阶段 chosen/feedback；
- 无未捕获页面异常。

## 4. 未自动化 / 人工验收

- 真实 agent 的多轮回复质量、自动 resolve 时机（依赖模型）；
- 插件生成的对比页内部选择（页面由插件自己渲染，工作流只认最终 HTML artifact）；
- 全屏框选的视觉定位精度（坐标/裁剪是否正确，依赖具体页面）；
- 1100 窄屏、超长产物、iframe 加载失败/重试（已有实现，需人工抽查）；
- 真实项目 dogfood（在隔离实例跑一个小项目）。

## 5. 最近验证记录

- 2026-12-08：`npm test` 31/31；`npm run e2e:ui` PASS。
- 方案对比工作台仍按此前 35 分评审（2026-12-07 会话记录）继续收口；发布前需做一次全量评审。
