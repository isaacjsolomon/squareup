# Mobile rebuild audit — 2026-12-16
Baseline: tester d4f019cae4d2532bdd9c1d78f90b5ca0a7ea2a5a; production backup e314e4aaf376fd125bcbf143371f9901e79172be.
This branch is a **first source-refactor milestone**, not a completed blank-slate rewrite. No backend, records, authentication, permissions, desktop markup, or existing action handlers were replaced.

## Design foundation
- Shared geometry and design-token owner: doweo-mobile-system.css (`--dm-*`).
- Shared reference components and route layouts: doweo-mobile-components.css.
- Personal adapter and social/finance/split forms: doweo-mobile-personal.css.
- Remaining migration sources: doweo-mobile-accent-trial.css, doweo-mobile-more-pages.css, doweo-mobile-app-theme.css, doweo-mobile-overview.css, styles.css, doweo-personal-design.css, robotics/app.css, robotics/dark-theme.css, entry-page inline styles and dynamic styles emitted by JavaScript.
- Initial audit of system, personal and component sheets found 4,728 !important declarations (2,401 + 991 + 1,336), before other sheets/inline rules. Preserve cascade order until each component is verified; do not delete styles merely because their selectors are duplicated.
- This milestone replaces conflicting gradient-header definitions in source, aligns header typography and touch geometry, and makes task-lane geometry use one token. Existing approved Overview composition is not replaced.

## Route inventory / status
All items below require verification of populated and empty states, long text, user permissions, both themes, phone widths, keyboard, safe areas, and real actions before marking them complete.
| Mode | Page / subpage | Milestone |
| --- | --- | --- |
| Personal | Overview, tracker carousel, quick add | Preserve approved visual; existing fixture |
| Personal | Trackers, create/rename/share/delete, templates | Existing fixture for list; actions pending |
| Personal | Expenses, payments, settle-up, receipt scan, disputes | Existing expenses fixture; dialogs pending |
| Personal | Split Bill and receipt review | Split Bill browser case added; receipt review pending |
| Personal | Bills, subscriptions, calendar | Existing fixture; actions pending |
| Personal | Wallet/cash flow, income/expense, analytics | Existing fixture; actions pending |
| Personal | Trips, households, plans/budget, invitations | Existing fixture; actions pending |
| Personal | Friends, polls, events | Existing fixture; actions pending |
| Personal | Chat list/thread, attachments, keyboard | Existing fixture; native device pending |
| Personal | Notifications | Browser case added |
| Personal | Settings, account, appearance, security | Existing customization fixture; others pending |
| Personal | More, add sheet, about, help, privacy/terms | More/add existing; about/help browser cases added; legal pending |
| Shared | Login, signup, onboarding, invite, auth recovery | Pending |
| Shared | Search, language, accent/background, error/loading states | Partial fixture coverage; pending |
| Robotics | Overview | Preserve approved visual; existing fixture |
| Robotics | Teams, team setup, public profile, directory | Teams/setup/profile browser cases added; directory pending |
| Robotics | Budgets, allocations, purchases, approvals | Existing fixture; actions pending |
| Robotics | Reimbursements, reimbursement approvals, dues, reports | Browser cases added; actions pending |
| Robotics | Sponsorships, tiers, sponsor editor | Existing fixture; actions pending |
| Robotics | Members, roles, departments, invitations | Existing fixture; actions pending |
| Robotics | Tasks, board/list/timeline, task editor | Lane source refactored; existing fixture; actions pending |
| Robotics | Events, calendar, event editor | Existing fixture; actions pending |
| Robotics | Documents, folders, upload, drag/drop | Existing fixture; actions pending |
| Robotics | Announcements | Browser case added; actions pending |
| Robotics | Chat, notifications | Existing fixture; native keyboard pending |
| Robotics | Settings, appearance, More, mode/team switch | Existing fixture; actions pending |

## Release rule
Run isolated browser tests and inspect screenshots before merging into the tester. Test tester deployment and verify its release marker. Only then promote to main and confirm the production marker. Do not bypass existing release gates. Chromium fixtures are not equivalent to physical iOS/Android testing; actual Safari and installed PWA checks remain separate.

## Source cleanup pass
Removed 34 repeated declarations only when selector, named layer, media condition, property, value and priority match exactly. The last declaration stays; unlike a global reset this preserves cascade semantics. Differing declarations remain migration candidates pending visual checks. The cleanup does not claim a complete design rewrite.

### Visual-review iteration
Reviewed rendered 390px light/dark screenshots from isolated run 49922427270 (82 captures). Remaining issues found despite passing geometry checks: light-mode Bills and More contrast, inconsistent Personal page gutters, duplicate Analytics heading, Robotics finance metric wrapping, and chat screenshots obscured by navigation/loading. Replaced hard-coded form/Bills paint values with existing approved theme tokens, corrected original page-gutter and dock rules, removed duplicate heading, improved finance metric sizing, and strengthened chat tests to require actual clickable composer and hidden loading overlays. This is still an incremental migration, not a completed blank-slate rewrite. No production or tester promotion is authorized until visual and interaction checks pass.

### Release attempt
The previous visual-review commit passed source regression but failed the Robotics Chat browser check because a startup overlay remained visible. The latest tracker request now owns loading cleanup even when opened silently by Chat. A release-marked push gates tester promotion on the existing regression and browser suite, waits for the tester deployment and exact release marker, and only then promotes the same commit to production using the standard deployment workflow. The full blank-slate redesign and physical-device testing remain incomplete.

### Production visual follow-up
Commit e6eb6cc passed isolated regression, tester release and production live browser verification (production run 49931122670). This follow-up removes duplicate Personal chat attachments at DOM construction, tests the retained attachment menu in both modes, replaces the Trips/Households gradient heading in its original component rule, makes guided empty surfaces and Bills list text use theme tokens, and prevents the global back control from overlapping Split Bill review. It preserves all existing feature handlers. The wider blank-slate migration and physical-device interaction testing remain incomplete.
