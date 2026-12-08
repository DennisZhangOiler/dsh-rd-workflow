# dsh-rd-workflow 0.11.0

**状态：2026-12-08 发布（npm 公共 registry）。**

研发管线版本：把研发流程从 prompt 里的阶段变成会话中可见、可点、可恢复的 7 阶段管线；UI 阶段支持自适应方案对比、全屏框选讨论、用户确认解决和 UI 定型。

## 中文摘要

### 新增

- **7 阶段管线**：目标与范围 → 契约与验收 → UI 设计 → 开发实现 → 测试验证 → 验收确认 → 交付。
  - 模型用 `pipeline`：`status` / `start` / `advance` / `goto` / `pause` / `resume` / `checkpoint` / `update` / `artifact` / `choose` / `resolve`。
  - 人用 `/workflow`：`status` / `advance <phase>` / `pause` / `resume` / `rollback <phase>` / `switch <分支序号>` / `resolve <意见序号> [phase]` / `history` / `goal <目标>` / `start <goal>` / `feedback <phase> <意见>` / `choose <artifact-id>`。
  - 多方案阶段未 `choose` 不能确认通过；回退保留被放弃分支，可切回。
- **右侧栏流程面板**：路线按本轮/上一轮分组；阶段详情包含记录、计划、证据、产物、修改意见和系统记录；closed 显示统计、7 阶段、交接与目标历史。
- **自适应 UI 对比**：任意数量方案（最多 24）；只有并排和单列；并排按视口自动换行——桌面每行约 2 套、平板约 4 套、手机最多约 6 套；每套可 100% 缩放平移。
- **插件对比页**：UI 插件生成的对比页按一个 HTML 产物接入；页面内部选择不写入工作流，需外层选择记录整页 artifact。
- **全屏 UI 讨论**：点「在此方案上讨论修改」进入左右分栏；左侧框选/选文字后立即弹出意见框，右侧持续对话；agent 每轮只改这套方案。
- **用户确认解决**：agent 标记 resolved 后仍需用户点「已解决」；确认前框选区域保留，点「还需修改」继续一轮；全部确认后「UI 定型，进入下一步」才可用，自动选择并进入实现。
- **过程可见**：流程页显示 agent 修改中/已完成；解决后自动刷新预览，并提供改动前后对比。
- **目标与历史**：居中的开始新目标对话框；目标历史按对话归档已完成流程，最多 20 条，只读可回看。
- **消息判断**：流程中只发一段话时，先判断目标还是快速任务；目标建议启动流程，快速任务轻量完成并保持摘要简短。

### 修复

- 工具重名（`workflow` → `pipeline`）；会话不再写插件私有事件，卸载/升级后可重开。
- 工具/命令/客户端 slot 按 DSH 契约注册；非法阶段、未选方案、未解决意见都有服务端守卫。
- UI 讨论引用、焦点/键盘、1024 全屏抽屉、closed 只读、空/加载/失败态。
- 预设显示名改为 **研发管线（R&D Pipeline）**；内部 id 保持 `dev-workflow`，已有会话不受影响。

### 验证

- `npm test`：31/31。
- `npm run check`：通过。
- `npm run e2e:ui`：19 项断言通过（自适应对比、选择后 UI 讨论、closed、历史）。
- `DSH_BIN=<dsh> npm run test:smoke`：临时 `DSH_HOME`/profile 安装卸载，不接触真实 `~/.dsh`。

## Install

```text
plugin_manager action=install_bundle target=@denniszhangoiler/dsh-rd-workflow@0.11.0
```

本地开发 target 用仓库绝对路径。

## Compatibility

- DSH `>=0.2.2-rc.5 <0.3.0`
- Node.js 22+
- Web profile with the documented Host services.

## Notes

- 客户端包：`@denniszhangoiler/dsh-rd-workflow-client@0.10.54`（先于主包发布）。
- 管线状态不写入私有事件类型，卸载后会话仍可重新打开。
- 不删除会话历史。
