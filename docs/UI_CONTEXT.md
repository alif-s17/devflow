# DevFlow — UI Context

> Last updated: 2026-11-26

## 1. Design direction

Calm, dense-but-readable, keyboard-friendly. Content first, one accent colour, thin borders over heavy shadows, little motion. Task workflows matter more than dashboards.

## 2. Colour tokens

| Token                  | Light     | Dark      | Use                       |
| ---------------------- | --------- | --------- | ------------------------- |
| `--background`         | `#FAFAFB` | `#0E0F13` | Page                      |
| `--surface`            | `#FFFFFF` | `#16181F` | Cards, panels             |
| `--border`             | `#E4E4E9` | `#2A2D37` | Dividers                  |
| `--foreground`         | `#17181C` | `#ECEDF1` | Main text                 |
| `--muted-foreground`   | `#5F636E` | `#A0A4B0` | Secondary text            |
| `--primary`            | `#4F46E5` | `#8B85F6` | Actions, links, focus     |
| `--primary-foreground` | `#FFFFFF` | `#0E0F13` | Text on primary           |
| `--success`            | `#157A3D` | `#4ADE80` | Done                      |
| `--warning`            | `#9A5B00` | `#FBBF24` | Due soon, high            |
| `--danger`             | `#C62828` | `#F87171` | Overdue, destructive      |
| `--ai`                 | `#7C3AED` | `#B794F6` | AI-generated content only |

Map these to shadcn/ui theme variables. Components use tokens, never raw hex. Dark mode is a recommended addition; define tokens from the start so it costs little.

## 3. Typography

- Font: Geist or Inter; monospace for IDs and code.
- Scale (px): 12 caption · 14 body/UI · 16 reading · 20 section · 24 page title.
- Weights: 400, 500, 600.

## 4. Spacing and shape

- 4 px grid: 4, 8, 12, 16, 24, 32.
- Radius: 6 inputs and buttons, 10 cards, 12 dialogs.
- Shadows only on floating layers.
- Motion 150–200 ms; respect `prefers-reduced-motion`.

## 5. App shell

```text
┌──────────────┬──────────────────────────────────────────┐
│ Workspace ▾  │ Breadcrumb            Search   + New  (◉)│
│              ├──────────────────────────────────────────┤
│ Overview     │ Page title                      Actions  │
│ Projects     │ [Overview] [Board] [List] [Settings]     │
│ My Tasks     │                                          │
│ Inbox  (R2)  │ Content                    │ Task drawer │
│ Analytics    │                                          │
│ AI Assistant │                                          │
│ Settings     │                                          │
└──────────────┴──────────────────────────────────────────┘
```

Show only navigation items that work.

| Width    | Behaviour                                                          |
| -------- | ------------------------------------------------------------------ |
| ≥1024    | Fixed sidebar (240 px), drawer beside content                      |
| 768–1023 | Collapsed icon sidebar                                             |
| <768     | Sidebar in a sheet; board scrolls sideways; task opens full screen |

## 6. Key screens

| Screen             | Content                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------- |
| Workspace overview | My tasks, overdue, upcoming, project progress                                                  |
| Project list       | Search, status filter, cards or rows                                                           |
| Board              | Five status columns with counts                                                                |
| List               | Sortable, filterable table                                                                     |
| Task drawer        | Title, status, priority, assignee, due date, labels, description, subtasks, comments, activity |
| Members            | Table, role selector, invite link                                                              |
| Analytics          | Status and priority charts with text summaries                                                 |
| AI breakdown       | Goal form → editable proposal → approve                                                        |

## 7. Components

- **Task card:** title (2 lines max), priority, labels, due date, assignee avatar, subtask count.
- **Priority and status:** icon + text, never colour alone.
- **Buttons:** one primary per view; destructive actions need a confirm dialog.
- **Forms:** visible labels, inline errors, disabled submit while pending.

## 8. States

| State          | Pattern                                          |
| -------------- | ------------------------------------------------ |
| Loading        | Skeletons shaped like the content                |
| Empty          | One sentence + one action                        |
| Error          | Plain explanation + retry                        |
| Success        | Brief toast                                      |
| No permission  | Read-only view with explanation                  |
| AI unavailable | "AI is not configured"; manual flows stay usable |

## 9. Interaction

- Drag-and-drop updates optimistically and rolls back with a message on failure.
- Every drag action has a keyboard and menu alternative.
- Suggested shortcuts: `C` new task, `/` search, `Esc` close. Ignore them while typing.

## 10. AI proposal UI

- Marked with `--ai` and an "AI suggestion" label.
- Items are editable and individually selectable.
- Buttons: "Create N tasks" and "Discard".
- Effort estimates are labelled approximate.
- Nothing is saved to the project before approval.

## 11. Accessibility

WCAG 2.2 AA target: 4.5:1 text contrast, visible focus ring, semantic controls, focus trapped and restored in dialogs, labelled icon buttons, touch targets about 40 px, chart data also available as text.
