# 0018 — Our own small API hooks for one screen's data

- **Status:** Accepted
- **Date:** 2026-11-29
- **Area:** Web client (`src/lib/callApi.ts`, `src/hooks/useLoadData.ts`, `src/hooks/useChangeData.ts`)

## Situation

Screens repeat the same `fetch`, loading flag and error flag around each API call, with small differences between them.

## Options considered

1. **A `useApiCall` hook as in another project the user knows.** Rejected as written: only status 200 counts as success (our create calls answer 201), the data is cleared on every call, and nothing is cancelled when the screen closes.
2. **TanStack Query or RTK Query.** Not now: TanStack Query was removed earlier because it was confusing.
3. **Two small hooks of our own over one function that reads our response envelope.** Chosen.

## Decision

- `callApi()` reads `{ success, data | error, code }`, treats any 2xx as success and never throws.
- `useLoadData(url)` reads: it loads when the URL changes or on `reload()`, cancels the earlier request, and keeps the last data while loading and after a failure.
- `useChangeData()` adds, edits and deletes: nothing happens until `send()`.
- The names say what each one does in plain words, in place of "request", "query" and "mutation".
- Data shared between screens stays in the Redux store ([0017](0017-vehicle-list-in-redux-store.md)).
- Every screen now uses them (2026-11-29). The one plain `fetch` left is the attachments zip download, which reads the files themselves, not an API reply.
- `downloadFile()` handles CSV exports; `callApi` sends a `FormData` body as an upload.

## Consequences

- No cache and no sharing between screens, on purpose.
- **Which one where.** A screen whose data is just "load this URL" uses `useLoadData` (detail pages, option lists, plain lists). A screen that already pages, filters or guards against overlapping loads with its own code keeps that code and calls `callApi` inside it. Forms whose error is also set by their own validation keep their state and call `callApi`. An action with its own spinner and error uses `useChangeData`.
- **Effects.** The React lint rule `set-state-in-effect` flags a load that sets state before its first `await`. The `try/catch` blocks hid this from it before. A load started from an effect therefore sets state only in a `.then(...)` callback (see `salariesPage`, `attendancePage`, `maintenanceSettings`). Four older "reset the form when another record opens" effects carry a marked exception instead of a rewrite.
- **Tests.** Fake replies must look like real ones: `ok`, and `success: true` around `data`.

## How to use them

| I want to | Use | Gives |
|---|---|---|
| Show a list or details on one screen | `useLoadData(url)` | `data`, `loading`, `error`, `reload`, `updateData` |
| Add, edit or delete | `useChangeData()` | `send`, `loading`, `error`, `clearError` |
| Call the API outside a screen, or keep your own state | `callApi(url, options)` | `{ ok, data }` or `{ ok, error, code, details }` |
| Download a CSV export | `downloadFile(url, fileName)` | `{ ok }` or `{ ok, error }` |
| Vehicles for a dropdown | `useVehicles()` | the shared list, see [0017](0017-vehicle-list-in-redux-store.md) |
| Another shared dropdown list (drivers, firms and people, bank accounts, lenders, vendors, …) | `useStoredList(list)` | the stored list, see [0023](0023-dropdown-lists-in-the-store.md) |

```ts
const list = useLoadData<{ data: Driver[] }>(`/api/drivers?${params}`);
const remove = useChangeData();

const result = await remove.send(`/api/drivers?id=${id}`, { method: "DELETE" });
if (result.ok) list.reload(); // on failure, remove.error holds the message
```
