# Context Architecture Audit

## Baseline observations

React DevTools shows the app under `AppProvider > Context.Provider > Planner`. The whole screen is currently rendered by `Planner`.

- **Search:** Typing `hellothere` (10 characters) produced 10 commits. The selected commit took 10.5 ms to render; `Planner` took 9.1 ms.
- **Timer:** The recording captured 32 commits. The selected commit took 20.7 ms to render; `Planner` took 18.6 ms. The recording includes timer start and stop, as well as timer updates.

## Current problems

- One context holds unrelated app state. A change to shared context can re-render its consumers.
- `Planner` contains the whole UI, so its render updates the whole screen.
- Search and filter are stored globally even though search can be local and filter can live in the URL.
- `TICK_TIMER` updates shared state every second, causing the app to render and the persistence effect to run each time.
- `localStorage` saves the entire state, including search, filter, timer, and fake auth.
- `Date.now()` is called in the `START_TIMER` reducer, making that reducer impure.
- Context does not provide an action history showing which action caused a state change.

## State placement

| Field | Category | Intended placement |
|---|---|---|
| `tasks` | Persistent client data | Redux slice and local persistence |
| `subjects` | Persistent client data | Redux slice and local persistence |
| `filter` | Shareable view state | URL query parameter |
| `search` | Temporary UI state | Local component state, with debounce if needed |
| `timer.running` | Shared client state | Timer slice |
| `timer.startedAt` | Shared client state | Timer slice |
| `timer.subjectId` | Shared client state | Timer slice |
| `timer.elapsedSeconds` | Derived display value | Calculate locally in `TimerDisplay`; do not store |
| `sessions` | Persistent client data | Redux slice and local persistence |
| `theme` | UI preference | UI slice and local persistence |
| `user` | Authentication state | Auth slice; do not persist credentials in local storage |

Task counts, elapsed time, and weekly study totals are derived values and should be calculated from their source data.