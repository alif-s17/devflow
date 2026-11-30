# DevFlow — UI Context

> Last updated: 2026-11-26

## 1. Design direction

Modern, tactile and focused. Soft depth, one strong accent, rewarding feedback on key actions. Content first, keyboard-friendly, task workflows before dashboards.

**Expression levels** decide how bold a screen can be:

| Level      | Screens                                         | Allowed                                                         |
| ---------- | ----------------------------------------------- | --------------------------------------------------------------- |
| Expressive | Landing, sign-in, onboarding                    | Grain, gradient glow, product video, large type, off-grid accents |
| Balanced   | Workspace overview, empty states, AI breakdown  | Soft depth, bento layout, small accents                         |
| Quiet      | Board, list, task drawer, members, settings     | Subtle depth and micro-interactions only                        |

No WebGL or 3D scenes: they add load and little value to task work.

## 2. Colour tokens

| Token                  | Light     | Dark      | Use                           |
| ---------------------- | --------- | --------- | ----------------------------- |
| `--background`         | `#FAFAFB` | `#0E0F13` | Page                          |
| `--surface`            | `#FFFFFF` | `#16181F` | Cards, panels                 |
| `--surface-raised`     | `#FFFFFF` | `#1D2029` | Hovered cards, floating layers |
| `--border`             | `#E4E4E9` | `#2A2D37` | Dividers                      |
| `--foreground`         | `#17181C` | `#ECEDF1` | Main text                     |
| `--muted-foreground`   | `#5F636E` | `#A0A4B0` | Secondary text                |
| `--primary`            | `#4F46E5` | `#8B85F6` | Actions, links, focus         |
| `--primary-foreground` | `#FFFFFF` | `#0E0F13` | Text on primary               |
| `--primary-glow`       | `#6D5EF0` | `#A5A0FA` | Gradients and glows           |
| `--success`            | `#157A3D` | `#4ADE80` | Done                          |
| `--warning`            | `#9A5B00` | `#FBBF24` | Due soon, high                |
| `--danger`             | `#C62828` | `#F87171` | Overdue, destructive          |
| `--ai`                 | `#7C3AED` | `#B794F6` | AI-generated content only     |

Map these to shadcn/ui theme variables. Components use tokens, never raw hex. Ship light and dark from the same token set.

Gradients (`--primary` to `--primary-glow`) are for Expressive screens and progress bars. Do not put small text on them.

## 3. Typography

- Font: Geist (Inter as fallback); monospace for IDs and code.
- Scale (px): 12 caption · 14 body/UI · 16 reading · 20 section · 28 page title · 40–64 landing display.
- Weights: 400, 500, 600; 700 for landing display only.
- Tight letter spacing (-0.02em) on titles of 28 px and above.

## 4. Depth, spacing and shape

- 4 px grid: 4, 8, 12, 16, 24, 32, 48.
- Radius: 8 inputs and buttons, 14 cards, 18 dialogs.

| Elevation | Treatment                              | Use                      |
| --------- | -------------------------------------- | ------------------------ |
| 0         | Flat                                   | Page, table rows         |
| 1         | Border + soft two-layer shadow         | Cards                    |
| 2         | `--surface-raised` + wider shadow      | Hover, dragged card      |
| 3         | Large shadow, optional backdrop blur   | Dialogs, drawer, menus   |

- Primary buttons get a 1 px inner top highlight and press down 1 px when active.
- In dark mode, show depth with lighter surfaces and borders more than shadows.
- Grain: 2–4% opacity, Expressive screens only, never over body text.
- Blurred layers need a solid fallback.

## 5. Motion and micro-interactions

Motion confirms an action or shows where something went. Nothing loops except loading indicators and the hero video.

| Moment               | Feedback                                       |
| -------------------- | ---------------------------------------------- |
| Hover on card        | Lift 2 px, elevation 1 → 2                     |
| Press button         | 1 px press                                     |
| Drag task            | Card tilts 1–2°, elevation 2, drop slot shown  |
| Complete task        | Check draws in, short highlight                |
| Finish all tasks     | One small celebration, once per project        |
| Create task          | New card fades and slides into place           |
| Progress update      | Bar and count animate to the new value         |
| AI generating        | Shimmer skeletons in `--ai`                    |

- Duration 150–250 ms; celebration under 800 ms.
- Respect `prefers-reduced-motion`: replace movement with instant or fade changes.

## 6. App shell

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

Show only navigation items that work. The active item has a tinted pill that slides between items.

| Width    | Behaviour                                                          |
| -------- | ------------------------------------------------------------------ |
| ≥1024    | Fixed sidebar (240 px), drawer beside content                      |
| 768–1023 | Collapsed icon sidebar                                             |
| <768     | Sidebar in a sheet; board scrolls sideways; task opens full screen |

## 7. Key screens

| Screen             | Content                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------- |
| Landing (if built) | Short headline, one call to action, product video, feature bento                               |
| Workspace overview | Bento grid: large "My tasks" tile; overdue, upcoming, project progress                         |
| Project list       | Search, status filter, cards or rows                                                           |
| Board              | Five status columns with counts                                                                |
| List               | Sortable, filterable table                                                                     |
| Task drawer        | Title, status, priority, assignee, due date, labels, description, subtasks, comments, activity |
| Members            | Table, role selector, invite link                                                              |
| Analytics          | Status and priority charts with text summaries                                                 |
| AI breakdown       | Goal form → editable proposal → approve                                                        |

### Landing hero

- A 6–12 s muted loop of the real product: create a goal, get tasks, move a card.
- Poster image loads first; visible pause control; poster only under reduced motion or data saving.
- Headline stays as real text, outside the video.

### Intentional imperfection

- One hand-drawn underline or arrow per landing section or empty state.
- Slightly offset screenshots on the landing page.
- Never in boards, tables, forms or navigation. No unconventional scrolling.

## 8. Components

- **Task card:** title (2 lines max), priority, labels, due date, assignee avatar, subtask count.
- **Priority and status:** icon + text, never colour alone.
- **Buttons:** one primary per view; destructive actions need a confirm dialog.
- **Forms:** visible labels, inline errors, disabled submit while pending.

## 9. States

| State          | Pattern                                          |
| -------------- | ------------------------------------------------ |
| Loading        | Skeletons shaped like the content                |
| Empty          | Hand-drawn accent, one sentence, one action      |
| Error          | Plain explanation + retry                        |
| Success        | Brief toast                                      |
| No permission  | Read-only view with explanation                  |
| AI unavailable | "AI is not configured"; manual flows stay usable |

## 10. Interaction

- Drag-and-drop updates optimistically and rolls back with a message on failure.
- Every drag action has a keyboard and menu alternative.
- Suggested shortcuts: `C` new task, `/` search, `Esc` close. Ignore them while typing.

## 11. AI proposal UI

- Marked with `--ai`, a thin `--ai` border glow and an "AI suggestion" label.
- Items are editable and individually selectable.
- Buttons: "Create N tasks" and "Discard".
- Effort estimates are labelled approximate.
- Nothing is saved to the project before approval.

## 12. Accessibility and performance

- WCAG 2.2 AA target: 4.5:1 text contrast, visible focus ring, semantic controls, focus trapped and restored in dialogs, labelled icon buttons, touch targets about 40 px, chart data also available as text.
- Check contrast again on tinted, blurred and gradient surfaces.
- Animate `transform` and `opacity` where possible.
- Lazy-load video and decorative assets; test on a mid-range phone.
