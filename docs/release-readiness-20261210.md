# DoWeo release readiness — December 10, 2026

## Release rule
Keep production on the current main branch until automated checks and authenticated browser acceptance tests pass on a separate preview. A code commit is not proof of a successful Cloudflare deployment. Record both the preview and production commit IDs, test URLs and results. The development Supabase project is now active, initialized with a schema-only copy. Do not run destructive or cross-account tests on production data.

## Verified audit findings
- Production Supabase is reported ACTIVE_HEALTHY. Every returned public and storage table has RLS enabled. This does not prove the policies enforce ownership.
- Metadata queries report zero policies for ftc_directory_teams, ftc_directory_cache, doweo_robotics_records, doweo_robotics_operations and doweo_robotics_join_requests. The Directory API explicitly accesses its cache and team tables through a server-only service role; zero client policies can be intentional in this design. Confirm the other Robotics API routes are equally guarded and test two separate identities before changing grants/policies. Do not add broad authenticated or anonymous write permissions.
- Supabase advisor: sq_friend_notify_trigger() is a SECURITY DEFINER trigger callable by anon and authenticated. It is attached to sq_friendships. Review revoking direct execute without changing its trigger behavior; verify grants and test a friendship notification in isolated staging.
- Six other authenticated SECURITY DEFINER RPCs require review for authorization; do not indiscriminately revoke them.
- Leaked-password protection is disabled. Check plan eligibility and enable if supported; test sign-up/reset.
- Seven RLS performance warnings and one duplicate-index warning were reported. Review changes against actual query plans and dependencies in staging first.
- Main entry points have title, body and viewport markup. Personal HTML is approximately 1.93 MB before transfer compression; measure actual load timing before restructuring.
- Static release checks cover both entry points, local script/link references and JavaScript syntax. The first CI run succeeded. Ten mocked Directory API tests cover profile ownership, membership, ambiguous claims, unpublished profiles and safe social links. Mocked tests do not replace authenticated browser tests.

## Acceptance matrix (all must pass before release)
| Area | Checks |
| --- | --- |
| Auth | Signup/login/reset/signout, mode choice, session restore, invalid credentials, deletion confirmation |
| Personal | Create/invite tracker, expense and split totals, partial/full settlement, cash flow income/expense, bills paid, events, polls, chat, receipts, settings |
| Robotics | Create/claim team, invite and remove member, department and task edits, sponsorship, finance approvals, reimbursements, events, directory read/edit |
| Authorization | Anonymous and unrelated member cannot read private records or modify any team; claimed member can edit only own claimed team; revoked member loses access; cross-team request denied at server |
| Public profiles | Public fields only; no minor's personal contact info; edit controls only for authorized members; social links use team accounts; safe URL handling |
| UI | Mobile 375/390/430 px, tablet 768 px, desktop 1280/1440 px, both themes, keyboard, dialogs, back button, no clipped content |
| Deploy | Preview first, version matches checked commit, no failed asset/network requests, no unexpected console errors, smoke tests on production after merge, rollback identified |

## Follow-on deliverables
1. Repair verified failures and database permissions on a separate staging environment.
2. Onboarding and help center; reuse existing beta applications/feedback and notification preferences rather than duplicating them.
3. Team partnerships with opt-in team-level contact; approved public team profiles; FTC data import with source attribution and update timestamps.
4. Document center with private storage, explicit membership and file limits; dashboard widgets; financial export.
5. Privacy-preserving aggregate metrics, changelog, search visibility, beta pilot and feedback review.

No production write or release is authorized by this document. Do not consider any checklist item passed until a corresponding test result exists.

## Development environment status
- Restored DoWeo Development and initialized 56 public tables, 14 functions, 8 policies and 5 private buckets from production schema metadata, without copying user records or storage objects. All 56 tables have RLS. Verified no auth users or test friendship records remain.
- Applied scoped friend notification trigger permission hardening in development, tested request and accept as two synthetic authenticated identities in a rolled-back transaction, then applied the same patch in production. Verified anon/authenticated direct EXECUTE revoked, service_role retained, trigger enabled; anonymous-execute advisor warning cleared.
- `scripts/prepare-development.mjs` prepares a separate deployment tree with development Supabase references and a noindex header. It rejects the production browser key, secret keys, and residual known production project references. CI uses a nonfunctional test key only.
- The tester deployment is NOT yet connected. Obtain the development project's publishable key from its dashboard, use it as DOWEO_DEV_PUBLISHABLE_KEY when generating the separate deployment tree, and set SUPABASE_SERVICE_ROLE_KEY exclusively to the development project's server-side secret in the existing tester Cloudflare environment. Never put the server key in the repository or browser bundle. Disable production email, push, scheduled jobs, AI and other external credentials in the tester unless deliberately configured for testing. Configure development auth redirect URLs for the actual tester hostname. Keep Cloudflare production settings unchanged. Verify the generated environment marker, inspect actual browser network requests, and complete authenticated acceptance tests before enabling broader testing.
- Scope: this schema copy does not replicate auth settings, scheduled jobs, external integration secrets, migration history, or production data. The existing six authenticated SECURITY DEFINER warnings and leaked-password setting still need review.
