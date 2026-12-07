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

## 浏览器 E2E（脚本/评审，非 npm test）

- 方案墙（3 套）→ 大屏 overlay（视口级、非卡片）→ 独立方案页；
- 选中文字/框选 → 只出现浮动引用按钮 → 点击进入讨论页并带引用；
- 讨论页多轮消息、未解决数；发送会唤醒 agent 处理；
- 分支：回退/切换/切回、确认推进；空态/无会话；1024/1440 无空白、控制台 0 异常。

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
