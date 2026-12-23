# DoWeo performance update — December 23, 2026

## Scope and source findings

Baseline: 799e1c7d5222842ad7de98c922b4f1bd9b8faa41. The release preserves routes, feature permissions, approval rules, colors and design.

| Baseline location | Issue | Change |
|---|---|---|
| index.html:7959–7975, 4887–4925, 5246–5272 | Shared-entry saving waits on the network | Immediate, non-authoritative pending row and accessible saving status; errors remove the preview. The confirmed server response alone changes actual balances. No write auto-retries. |
| index.html:6998, 13238–13246 | Tracker gallery and wallet request one complete detail payload per tracker | Bounded snapshots API batches authorized membership and ledger queries, with pagination and existing recurring-expense synchronization. Retains individual-read compatibility fallback. |
| functions/api/[[path]].js:4083–4097 | Two permission requests per member | One reads all stored permissions; caller and owner validation preserved. |
| index.html:6110–6125; robotics/app.js:194–215 | Duplicate overlapping reads | Account-keyed in-flight GET deduplication, cleared at write or account change; no caching or retry of writes. |
| index.html:6969–6982, 6469–6473 | Loading logo and eager private avatars | Cold gallery skeletons; preserve existing cards on refresh; defer offscreen avatar fetches and clear private preview state when the account changes. |
| index.html:8152–8165 | Unchanged poll responses repaint the workspace | Skip identical snapshot repaints and reject polling responses that overlap writes. |
| robotics/app.js:1968 | Purchase form waits for an additional full workspace refresh after confirmed save | Install the returned confirmed record, close the form, and refresh independently; refresh failures do not misreport the successful write. |
| robotics/app.js:194–215, 1249, 2843 | Background reads show a global loader and below-fold images are eager | Keep a rendered workspace interactive; lazy-load selected logos. |

## Database

Read-only index review found existing indexes on `profiles(user_id)`, `tracker_members(user_id)`, `tracker_members(tracker_id,user_id)`, and `tracker_entries(tracker_id,created_at)`; do not add duplicates. Tracker ownership filtering has no dedicated owner index in the inspected production schema. Consider this only if the query plan or growth warrants it; it is **not applied automatically**:

```sql
CREATE INDEX CONCURRENTLY IF NOT EXISTS trackers_owner_idx
ON public.trackers (owner_id);
```

Run as a standalone statement, not inside an explicit transaction. For the current small deployment, the batched requests and reduced rendering are more important than the extra index.

## Testing and limits

- Mock regression suite: existing five tests plus access filtering, owner fallback, bounded inputs, pagination, recurring synchronization, permission batch, pending failure/duplicate prevention, late response safety, and cross-mode read deduplication.
- No real financial data or customer accounts are written by tests.
- Existing five unrelated banner/wallet source expectations also fail on the unmodified baseline; the changed gallery test now checks the user-requested skeleton behavior.
- A recently saved payment may still require confirmation. Pending previews are display-only, never used in counts, exports, approvals, or settlement math.
- Do not claim a live speed percentage until browser/network metrics are measured on the deployed release.
- Full bundle splitting, generalized offline caching, automatic retries for financial writes, and broad layout rewrites are deliberately excluded from this first release.
