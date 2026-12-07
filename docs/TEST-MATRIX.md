# 功能测试矩阵（rd-workflow）

自动化：`npm test`（26 个，node:test，无需浏览器）

| 功能 | 覆盖 | 测试位置 |
| --- | --- | --- |
| 状态投影只 fold 核心事件 | projection key/version、tool/call、command/run、非插件事件 | plugin.test.mjs |
| start / update / gate / 七阶段确认 | 每个阶段有 gate 后可确认；无 gate 拒绝；模型需已 approve | every phase can be confirmed… |
| 回退（rollback/goto） | 清下游、标记 abandoned、保留旧分支快照 | rollback keeps a branch snapshot… |
| 分支切换 | switch 恢复记录/产物；当前标记置于 trail 末尾；切回后需重新确认 | rollback keeps… / 命令测试 |
| 有分支时继续推进 | 切换后 advance 正常 | rollback keeps…（advance contract） |
| 历史 feedback 重开 | 已确认阶段被意见重开、下游 abandoned | plugin.test.mjs |
| 意见 resolve / 限制 | 索引校验、未解决阻止确认 | plugin.test.mjs |
| artifacts | 注册/更新/上限/过大拒绝 | plugin.test.mjs |
| 命令语法与回显 | usage、switch narration、错误分支 | plugin.test.mjs |
| 客户端契约 | 文案 key 唯一、关键交互标记存在 | plugin.test.mjs |

浏览器 E2E（手动/评审脚本，不在 npm test）：
- 全流程 7 阶段确认（本轮已验证 6/7；deliver 因 demo 数据无 gate 而正确拒绝）；
- 回退后推进、分支快照查看、切换/切回、切换后确认、路线状态、控制台无错误（ui-reviewer 8/8 PASS）；
- 方案墙（N 个 HTML 产物）→ 独立方案页 → 选择/讨论入口（本轮 DOM 验证）。

未覆盖：真实 agent 多轮回复与讨论线程；1024 下的像素级回归；跨会话并发。
