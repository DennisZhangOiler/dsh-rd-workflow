# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.11.0] - 2026-12-04

### Added

- **Workflow pipeline**: a seven-phase pipeline (`goal` → `contract` → `ui` →
  `build` → `test` → `accept` → `deliver`) that the model drives with the
  `pipeline` tool and the human drives with `/workflow`:
  - `pipeline` tool actions: `status`, `start`, `advance`, `goto`, `pause`,
    `resume`, `checkpoint`, plus phase records: `update` (summary/plan/gate/
    evidence), `artifact` (what the user reviews), `choose` (recorded pick).
  - `/workflow` command: `status`, `advance`, `pause`, `resume`,
    `rollback <phase>`, `start <goal>`, `feedback <phase> <note>`,
    `choose <artifact-id>`.
  - `rdWorkflow` session projection, so the state is folded once and rendered
    without rescanning the log.
- **Right-sidebar pipeline pane**: the composer chip opens a session-scoped
  pane in the right sidebar. Every phase card carries the record the user
  reviews — what was done, how it was planned, why it may pass, evidence,
  artifacts (design options, documents) and past change requests — with
  rollback, per-phase change requests, and an explicit "approve and continue"
  gate. Only the human action marks a phase approved.
- **Flow page and step pages**: the pane now shows only the route (completed / current / future greyed, abandoned rollback branches drawn beside it). Clicking a step opens its own detail page with the records, artifacts, feedback and gate actions; UI steps embed the generated comparison page for region/text comments.
- **System activity per phase**: tool calls are folded into a bounded activity
  log on the phase they belong to, so "what happened" is recorded even when
  the agent forgets to narrate it.
- **Targeted review**: markdown/text artifacts support selecting a passage;
  HTML artifacts render in an inline preview where the user drags a rectangle
  to anchor feedback. Feedback carries `quote`/`region`/artifact, and the
  model closes fixed items with `pipeline` `resolve`.
- **Sidebar progress badge**: a compact non-interactive `n/m` badge on each
  session row that has a pipeline.
- `rd-workflow-pipeline` playbook wired into `prompt.md` (phases, UI
  design-skill gate, checkpoints, pause/resume/rollback).

### Fixed

- **Tool name collision**: the pipeline tool was registered as `workflow`,
  which `@deepseek-ai/dsh-tool-workflow` already owns in the same preset.
  It is now `pipeline`; `/workflow` stays the human command.
- **Sessions stay reopenable**: the plugin no longer appends a plugin-owned
  `rd-workflow/state` session event. The projection is derived from core
  `tool/call` and `command/run` events only, so removing the bundle or
  upgrading DSH cannot leave a session that fails to reopen.
- **Tool definition contract**: `parameters` now use the raw JSON Schema the
  registry expects (object node with `required`), the tool declares its
  mandatory `output` schema and renderer, and `execute` returns a canonical
  JSON value.
- **Command contract**: handlers receive the documented invocation object,
  invalid phase names are rejected before any state change, and no
  plugin-invented `agent.inject` payload is used.
- **Client slot contract**: the sidebar badge is now non-interactive, as
  `sidebar.session.row.trailing` documents; the interactive control lives in
  the composer row. Flow styles (chip, panel, badge) and the theme tokens they
  use were missing entirely.
- **Locale fallback**: pipeline strings are part of the English base copy, so
  every locale resolves them.

### Changed

- Client package is `0.10.30` (published before the main package).

## [0.10.0] - 2026-12-02

### Added

- **Long-task recovery**: `docs/WORKFLOW-STATE.md` (from
  `docs/WORKFLOW-STATE.template.md`) keeps mode/goal/done/next/blocked/review
  for Deep or multi-turn work. The agent updates it at phase boundaries and when
  stopping, and re-reads it first after a compaction, restart, or new session.
- **Goal and schedule tools in the preset**: `dsh-tool-goal`, `dsh-command-goal`,
  and `dsh-tool-schedule`. Deep multi-turn work can now create a durable goal
  (so DSH keeps running continuation rounds) and schedule a promised future time
  instead of only promising it. These rows were missing from the preset.
- Prompt rules: a plan is not completion; continue until acceptance or a real
  blocker; no recorded independent review means "not complete".

### Fixed

- **Composer intensity selector did not render** in 0.9.x: the client module
  registered under the old unscoped id, so the web loader never matched the
  scoped package name and the slot stayed empty. The id now equals
  `@denniszhangoiler/dsh-rd-workflow-client`. Client package is 0.9.1.
- Client package no longer logs a duplicate-factory error on load.

### Changed

- `prompt.md` stays under the 8,000-character test limit (7,998).
- `rd-workflow-project-docs` documents the long-task state file; README and
  AGENT.md have a "long tasks" section.

## [0.9.3] - 2026-11-26

### Fixed

- Corrected the documentation review P1: the program skill is back under the
  7,800-character test limit, and its terminology assertion now expects
  "Program orchestration" instead of the old "Program mode".
- Replaced the blank composer selector screenshot with a cropped, readable
  selector image.
- Corrected English release-link text, the publishing guide's client-version
  statement, and the historical verification status.
- Removed the old internal review file from the shipped docs.

### Changed

- No runtime or UI behavior changes. Client package remains 0.9.0.

## [0.9.2] - 2026-11-26

### Changed

- Rewrote the human documentation as one Chinese README and one English README;
  removed the extra `README.zh.md` redirect and the separate `docs/README.md`,
  `docs/MODES.md`, and `docs/AGENT-TEAMS.md` copies.
- Added the single agent-facing [`AGENT.md`](AGENT.md). It is the only
  agent-oriented document; runtime prompt/skills remain in `prompt.md` and
  `skills/`.
- Unified terminology: **强度模式** = 轻量/标准/深度; **工作流程** =
  开发/调研/项目编排. Removed "Deep playbook" / "技术调研模式" / "Program mode"
  from current documentation.
- Added explicit npm, GitHub Packages, tarball, Git-tag, and local-checkout
  installation paths; clarified that a bare `npm install` does not register a
  DSH plugin.
- Rebuilt the publishing guide, historical verification status, test-plan
  naming, Agent Teams guidance, and plugin-card locale descriptions.
- No runtime, preset, or client UI behavior changes. Client package remains
  0.9.0.

## [0.9.1] - 2026-11-26

### Changed

- Default documentation is now Chinese: `README.md` is the Chinese entry point,
  English moved to `README.en.md`, and the Chinese documentation index is in
  `docs/README.md`.
- Added `docs/AGENT-TEAMS.md` explaining how the preset relates to DSH Agent
  Teams, including the recommendation: keep Team off for Light/Standard; enable
  it for Deep Program, multi-module parallel work, or parallel research/audit.
- No runtime or UI behavior changes. The client package remains 0.9.0; the main
  package is 0.9.1.

## [0.9.0] - 2026-11-25

### Changed

- **Scoped registry packages**: `@denniszhangoiler/dsh-rd-workflow` and
  `@denniszhangoiler/dsh-rd-workflow-client`.
- The client-only UI package is now a separately published dependency instead of
  a local `file:` dependency, so npm and GitHub Packages can resolve it.
- Plugin rows, tests, and install docs use the scoped names. The preset id stays
  `dev-workflow`.
- Published to the npm public registry and GitHub Packages. This is a breaking
  install-name change from the unscoped 0.8.0 GitHub Release.

## [0.8.0] - 2026-11-25

### Added

- **One 研发流程 preset, starting in Standard**, plus an always-visible
  composer **流程强度** selector (轻量 / 标准 / 深度) before and during a
  conversation.
- **DSH-consistent selector UI**: 28px trigger, 13px/500 label, theme tokens,
  borderless menu with 32px rows, icon, check, and keyboard navigation.
- **Prompt-level mode switching** via `/mode`: updates an agent-scoped prompt
  section; no preset/tool swap and no injected chat bubble.
- **Separate client-only package** (`dsh-rd-workflow-client`) and frame-wide
  `shell.overlay` menu, so the control loads without polluting other presets.
- Independent review of functionality/UI: PASS, 81/100, no P0/P1.

### Changed

- Replaced the three-preset Light/Standard/Deep direction with one preset plus a
  per-session mode instruction; `dev-workflow` id retained for compatibility.
- The mode selector now matches the permission selector and remains available
  in existing conversations.

### Fixed

- Existing-chat mode menu was clipped by the docked composer.
- The global client row could add `R&D Workflow`, skills, or `/mode` to other
  presets.
- Preset Host mount was missing after early-return/config isolation.
- Menu width, focus, and keyboard behavior.

## [0.7.0] - 2026-11-25

### Changed

- Research directions are no longer capped at 2-3. The agent proposes a broad
  set and the user chooses which to pursue.
- Added an independent **plan review** gate before any demo: a 100-point rubric,
  >=85 with no P0/P1, explicit blocking findings, and a pass condition.
- Added an independent **results review** gate before conclusions reach the
  user: process/data audit plus claim-by-claim supported/partial/unsupported
  verdicts; unsupported claims must be revised, downgraded, or backed by more
  experiments.
- Removed the separate migration-validation phase. Experiments use a
  representative project slice; actual migration goes through Development or
  Program.
- Review feedback must be explicit: severity, location, evidence, required
  action, and pass condition. Vague feedback or a score without findings is a
  failed review.
- Added `rd-workflow-research-review` skill.

## [0.6.0] - 2026-11-25

### Added

- Experiment-first technical research: direction framing with a user choice,
  per-direction experiment plans, small falsifiable demos, baseline comparison,
  measurement, transfer/migration validation, independent reproduction, and
  decision/handoff.
- Research artifacts under `research/<topic>/` with spikes, raw data, review,
  and decision memo.
- Evidence labels: `measured-here`, `measured-sandbox`, and `reported`.
- README and verification updates for the experiment-driven flow.

### Changed

- Standard research now requires 2-3 directions, at least one measured demo per
  viable direction, a transfer check, and independent reproduction.
- Sources are used for hypotheses; they are no longer sufficient as final
  evidence for a technical recommendation.

## [0.5.0] - 2026-11-25

### Added

- Request router: every message is classified as question, bugfix, new
  feature/refactor, research, or program. A changed objective is announced and
  restarts Phase 1/R1 instead of continuing the previous bugfix loop.
- Technical/codebase research mode (R0-R7): research brief, source plan,
  evidence log, synthesis, independent review, deliverable, and development
  handoff.
- `rd-workflow-research` playbook, research roles, `docs/RESEARCH.md` policy
  template, and research test plan.
- New documentation for the router, research mode, and name migration.

### Changed

- Renamed the package, repository, and display name from `dsh-dev-workflow` /
  Dev Workflow to `dsh-rd-workflow` / R&D Workflow / 研发流程.
- The preset id remains `dev-workflow` for existing-session compatibility.
- The system prompt is now 7,987 characters; the playbooks stay within the
  tool-result budget.

## [0.4.0] - 2026-11-20

### Added

- Convention bootstrap: when a needed rule is missing or unclear, infer from the
  request/code, ask one batched question with a default, then write or update
  `docs/DEV_WORKFLOW.md`, `docs/UI.md`, or `docs/DELIVERY.md`; later sessions
  follow the document and do not ask again.
- UI policy template and program/module role prompts for convention ownership.
- Program mode persists architecture, UI choice, frozen UI, and module contracts
  in project docs so module agents share the same contract.

### Changed

- The agent no longer relies on the user to restate UI direction count or
  delivery policy each task; it bootstraps and records the convention once.

## [0.3.0] - 2026-11-20

### Added

- Program mode for new systems and multi-module products: architecture and IA
  first, UI direction selection, static frontend demo and UI freeze, vertical
  module decomposition, and module agents that recursively run the pipeline.
- `rd-workflow-program` playbook with program/module gates, shared-file
  ownership, module delegation, and the frozen-UI gap rule.
- `maxDepth: 3` on the delegation tools, so the program lead can dispatch
  module leads that spawn their own UI/feature/test/verifier children.

### Changed

- UI direction count and selection now follow the project's UI policy. If the
  docs are silent, large/structural UI changes ask the user once (recommend
  three directions) and wait for the choice; small/local changes may use one
  direction with self-review.
- The lead must not treat its own recommendation, an internal PASS, or silence
  as the user's UI choice.

## [0.2.1] - 2026-11-20

### Fixed

- Reduced the main playbook to 7,588 characters so its rendered skill result
  stays below the standard preset's 8,192-character tool-result pruner threshold.
- Added a test limit of 7,800 characters for the main playbook; other skills
  keep the 8,192 limit.

## [0.2.0] - 2026-11-20

### Changed

- Phase 1 now classifies each change as `UI design`, `UI behavior`, or `No UI`
  instead of deciding from the project type in Phase 0.
- `UI design` keeps design exploration and the independent UI score; `UI
  behavior` skips design directions and scoring but keeps UI functional checks;
  `No UI` skips all UI phases and UI scoring, with functional/CLI/API tests only.
- A CLI-only project can be `UI design` when the change adds a GUI; a UI project
  can be `No UI` for a backend-only change.
- Playbook, rubric, role prompts, README, and tests updated for the triage.

## [0.1.0] - 2026-11-19

### Added

- Non-default `rd-workflow` agent preset with a fixed ten-phase delivery
  pipeline.
- `rd-workflow:contract` system-prompt section, kept independent of chat
  history and context compaction.
- Project-convention discovery for `AGENTS.md`, `docs/DEV_WORKFLOW.md`,
  `docs/DELIVERY.md`, `README.md`, and other natural-language project docs.
- Independent UI scoring gate (>= 85, no P0/P1, no mobile horizontal overflow,
  key actions complete) with a generic rubric fallback.
- Subagent and workflow roles for UI exploration, independent scoring, feature
  implementation, test authoring, and read-only verification.
- On-demand playbook skills: `rd-workflow`, `rd-workflow-project-docs`,
  `rd-workflow-ui-rubric`, `rd-workflow-roles`.
- Preset plugin list with filesystem, search, shell, jobs, plan mode, todo,
  subagent/fork, workflow, ask-user, skill, web, and present tools.
- Bundle metadata, icon, localized descriptions, detail document, preview
  image, tests, and publishing notes.
