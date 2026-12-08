# Pipeline: phases, UI selection, checkpoints, rollback

Use this skill for Deep work and any task the user wants structured. It is the
runtime companion of `WORKFLOW-STATE.md`: the file is the durable resume
pointer, the `pipeline` tool is the live pipeline the sidebar and composer
show. The model calls `pipeline`; the human may type `/workflow` commands.
Both fold into the same state, so never invent a third tracker.

## Phases

| id | label | Gate to leave the phase |
|---|---|---|
| `goal` | 目标与范围 | Goal, non-goals, scope, risks stated; user asked only for material gaps |
| `contract` | 契约与验收 | AC/DoD/NFR/risk tier, AC→test→evidence written (Deep: frozen hash) |
| `ui` | UI 设计 | **Only when UI design applies.** User picked the design skill; design finished; user approved the design |
| `build` | 开发实现 | Change implemented in the agreed scope; no drive-by edits |
| `test` | 测试验证 | Every AC run; negative/permission/boundary; test/lint/typecheck/build |
| `accept` | 验收确认 | Independent review recorded; user preview/acceptance explicit |
| `deliver` | 交付 | Delivery per project docs; commit/push/deploy only if allowed |

Start with the `pipeline` tool (action `start`) and the goal. Call `advance`
only when the gate is true; call `goto` when the user changes phase. Keep
`WORKFLOW-STATE.md` in step with the same phase ids.

## Phase records (the sidebar pane)

The pipeline pane in the right sidebar is the user's workspace, not a progress
bar. Keep every phase record complete with the `pipeline` tool, because the
pane is what the user reads before approving a gate:

- `update` — set the current phase's `summary` (what was done), `plan` (how it
  was planned), `gate` (why it may pass), and `evidence` (files, commands,
  links that prove it). Add evidence incrementally; repeats are ignored.
- `artifact` — register what the user reviews in this phase: design options,
  documents, diffs, previews. Give each a short `label`, a `kind`
  (`html` / `markdown` / `text` / `image` / `file` / `note`) and a workspace
  `path` when one exists. For anything the user should read or click inside
  the pane, also pass inline `content` (under 8000 chars): HTML for an
  interactive design, markdown/text for a document. An `image` artifact with
  a workspace `path` is previewed in the pane and can be boxed for feedback. Users pick one with
  `/workflow choose <artifact-id>`.
- Re-send an artifact with its existing `id` to update it in place after
  feedback; do not create a v2 artifact for a fix.
- `feedback` — record a user's change request on this phase (the pane writes
  it through `/workflow feedback <phase> <note>` and, for a selection, a JSON
  payload with `artifact`, `quote`, or `region`). Read the user message that
  carries the same request; it repeats the quote or region.
- `resolve` — after fixing one feedback item, mark it closed with
  `target` = its index in `pipeline status` (`#1`, `#2`, …). Unresolved items
  stay visible in the pane, so do not mark one resolved before it is fixed.
- `advance` — move on only when the phase gate is true **and** the user has
  approved it in the pane. A model `advance` on an unapproved phase is
  *refused* (state unchanged): the pane's confirm button or a user
  `/workflow advance <phase-id>` is the only approval path. Ask the user to review and
  confirm; never claim a phase passed on your own.

The working loop for a reviewable phase (UI design, a contract, a diff):

1. Do the phase work, then `update` the record and register its `artifact`s.
2. Stop and ask the user to review in the pane. Do not start the next phase.
3. Read the feedback that arrives (the user's message quotes the selected
   passage or the boxed region). Revise only that phase's artifacts, re-register
   the changed artifact with the same `id`, `resolve` the items you fixed,
   update the record, and ask for confirmation again.
4. After the user approves, `advance`. Rejected work stays in the record.

Rollback is user-initiated: restore the checkpoint, then `goto` the target
phase and redo from there; keep earlier records that are still valid.

## UI phase and plugin selection

When triage says **UI design** (or the user asks for a redesign):

1. List the installed design skills the user can choose from (for example
   `guizang-page-skill`, `guizang-ppt-skill`, `guizang-social-card-skill`,
   `oil-ui`, or a project-specific skill) and record the current choice.
2. Ask the user **once**, with the candidate list and what each produces; a
   recommendation or silence is not a choice.
3. Load the chosen skill and follow it completely — directions, screenshots,
   independent score when the intensity requires it.
4. Stop at the design handoff: show the result and ask for approval. Do not
   start `build` in the same turn.
5. Record the chosen skill in `WORKFLOW-STATE.md`; then `advance`.

If the user declines the design or wants another plugin, stay in `ui` and redo
the design with the new choice. Never silently swap the design system.

## Checkpoints

Before leaving `build` (and before any risky rewrite), create a revertible
checkpoint and record it:

```sh
mkdir -p .workflow/checkpoints
git rev-parse HEAD > .workflow/checkpoints/<phase>.sha
git diff > .workflow/checkpoints/<phase>.patch        # tracked changes
git status --porcelain > .workflow/checkpoints/<phase>.status
```

Then call the `pipeline` tool with action `checkpoint` and a short note such as
`build: 2026-12-02T10:20Z sha=<short> patch=<file>`. For untracked files, list
them in the note or snapshot the directory when the user agrees. Do not commit
or push unless the user allows it.

## Pause, stop, rollback

The composer pipeline chip opens the panel and sends `/workflow` commands; the
sidebar badge is a read-only progress indicator.

- **pause** — finish only the current safe step, do not start a new phase,
  report what is done and what is pending, then stop.
- **resume** — continue from the recorded phase.
- **rollback `<phase>`** — the user wants to go back and redo from there.
  1. Confirm the target and the exact restore action once.
  2. Restore the checkpoint (reverse the patch, check out the recorded tree,
     or restore the snapshot); keep a backup of the current state first.
  3. Update `WORKFLOW-STATE.md`, call the `pipeline` tool with action
     `goto <phase>`, then continue from that phase — do not redo phases whose
     result is still valid.
  4. Report the restore path, what changed, and what was kept.

Rollback is a user decision, not an agent-only recovery. Never discard user
edits silently; if restoration would overwrite uncommitted work outside the
checkpoint, stop and ask.

## Interaction with intensity

Light/Standard may leave the `ui` phase content empty (no design work) and may
checkpoint less often when nothing risky is rewritten. Deep always uses the
phases, the UI selection gate, and checkpoints. A phase whose content is not
applicable is stated with its reason in the report and in `WORKFLOW-STATE.md`,
never silently; the seven phases are still confirmed in order, and the tool has
no `skipped` action.
