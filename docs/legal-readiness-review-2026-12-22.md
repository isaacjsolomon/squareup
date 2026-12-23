# DoWeo legal readiness — review before release

Prepared December 22, 2026. This is a proposed implementation, not a legal opinion, and the public-facing pages are intentionally written without draft language for use **only after approval**. Do not merge this branch or activate the migration in production until the checklist below passes. Update the version/date everywhere if the final approved date changes.

## What was inspected

- Main repository at commit 799e1c7d5222842ad7de98c922b4f1bd9b8faa41; the two legal aliases, Personal and Robotics registration/settings, beta form, and server APIs.
- Production Supabase schema metadata only (no customer rows read or changed). All 56 public tables and all 10 Storage tables have RLS enabled. Only 4 public tables have direct row policies; the others are service-API-only by design. No public views found. All five buckets are private. No blanket permissive policy was added.
- Security advisor: leaked-password protection disabled; six signed-in executable SECURITY DEFINER functions flagged. Definitions checked: contact/directory and friend functions scope data to caller or deliberately allow bounded username-prefix search; all six deny anonymous execution. This does not replace a two-account authorization audit of RPCs, private messages, storage, tracker endpoints, invitation links, and AI APIs. Server service-role calls bypass RLS. Deleted Auth users' already-issued JWTs may remain valid until expiry; shorten access-token lifetime and verify session existence on sensitive direct RPCs in staging.
- Current tracked text files: 236 inspected (235 initial scan and one short test file retrieved separately). No recognizable private key, legacy service-role JWT, Supabase secret-key, GitHub PAT or common API-secret pattern found in the initial scan; existing browser Supabase publishable key is not a secret. This is not a Git history or deployment-environment secret audit. Run an all-history secret scanner and rotate anything ever exposed.
- No application source references found for common Google Analytics, Tag Manager, PostHog, Plausible, Hotjar, Facebook Pixel, or Cloudflare Insights scripts; hits were release tests. Browser local/session storage is used for essential app behavior. Cloudflare Web Analytics has a DoWeo site configuration, with automatic installation disabled; no active manual snippet was found in source. Verify actual deployed network traffic and any third-party scripts, Turnstile and OAuth before publishing. Do not invent a consent banner for necessary-only storage. If optional tracking is active, disable it until a real opt-in/decline preference and withdrawal control are implemented.

## Full replacement files

- `privacy/index.html`, `privacy.html`: identical Privacy Policy, including data inventory, sharing, providers, retention, choices, 13+ and deletion.
- `terms/index.html`, `terms.html`: identical Terms of Service, including eligibility, acceptable use, no payment processing, calculations, liability, suspension and notice.
- `index.html`: synchronized in-app legal templates, legal acceptance and self-reported age check, footer contact, existing deletion flow made explicit.
- `robotics/index.html`, `robotics/app.js`: correct footer, registration age/acceptance, account-wide delete action.
- `beta/index.html`, `functions/api/beta-signup.js`: age screen and server-side eligibility validation at public beta intake.
- `functions/api/[[path]].js`: authenticated self-deletion, explicit DELETE confirmation, ownership preflight, verified migration guard, Storage API file cleanup, admin Auth deletion; no user ID from submitted request.
- `supabase/migrations/20261222220000_doweo_legal_signup_and_account_deletion.sql`: legal acceptance ledger (RLS enabled + client access revoked), Auth hook, transactional Auth-linked cleanup and service-role readiness check.
- `.github/workflows/deploy-doweo-pages.yml`: ensure both legal aliases are packaged.
- `test/doweo-legal-readiness.test.mjs`: mock account deletion and age-gate/route tests.

## Decisions and limitations

1. 13+ is a proposed minimum eligibility rule for a general-audience service, not automatic COPPA compliance. Robotics users may be younger; confirm the target audience, marketing and actual under-13 user handling with counsel, including student-data obligations. An accurate neutral age input is not proof of identity or verified parental consent. Under-13 response blocks registration for the browser session without transmitting the exact age. Above-threshold users submit only an age band and self-attestation; legal acceptance is recorded in an immutable client-inaccessible ledger with server timestamp. If you need verified guardian consent for minors, implement that separate process.
2. After the Auth hook is enabled, new users must create accounts via email. Google sign-in remains for existing accounts. This prevents new OAuth accounts silently bypassing the age check. Do not roll out the restriction without testing existing and new accounts; do not rely on the frontend alone. Google and direct Supabase sign-ups must be tested.
3. Account deletion blocks users who still own groups instead of silently destroying their members' data. Contact support to transfer ownership, or individually delete a group if appropriate. Removing an account affects both Personal and Robotics. Some shared team and financial records remain with author attribution removed where feasible, and some user-created rows are deleted by existing FK cascades. Free-text/JSON fields, other participants' records, provider emails, past backups, storage versions/orphans, and browser caches require separate review/retention handling. File deletion is performed via Storage API before the database transaction; the two systems cannot be one atomic transaction. A failure may remove a file while leaving the account active; retry/support is required. No real account deletion was tested.
4. Weo AI, optional receipt/image features, Google authentication, Cloudflare, Supabase (US production region), and configurable Resend email are included based on current source. Confirm actual provider configuration, exact data destinations, logs, data processing agreements, commercial status, and retention settings; no unsupported exact day count has been promised. Adopt a written, enforced retention schedule (active accounts, inactive accounts, beta/support, security logs, backups, shared data), then update the policy with the verified durations if appropriate.
5. DoWeo is described as the service name; a responsible adult/legal entity and its contact/mailing information must be confirmed before presenting this as a binding agreement. No arbitration, jurisdiction or arbitrary monetary liability cap was inserted without counsel input. No home address or private founder information belongs in a public repository.

## Mandatory staged rollout

1. Parent/legal reviewer approves the legal pages and operator identity, confirms the minimum-age/guardian approach for both modes, and confirms the limitation and governing-law/dispute language. Cloudflare shows an enabled forwarding rule for help@doweo.app; test delivery and replies and confirm the mailbox is monitored.
2. Check provider terms, especially whether an adult must hold the hosting/database/email accounts and domain registration. Verify privacy laws applicable to your users, technical safeguards, incident-response and notification obligations, and intellectual property/license permissions. Review a parent or adult representative's involvement and whether an entity is appropriate.
3. Open a non-production Supabase project with test data, run the migration in a transaction and check logs. Configure **Authentication → Hooks → Before User Created → public.doweo_before_user_created**. SQL by itself does not activate the hook. Direct email signup without the acceptance fields and new Google OAuth must be rejected; existing Google, password login, confirmation and recovery must succeed. Test age 12 and 13, legal box unchecked, browser back/refresh, mobile widths, invitations, links and both modes. Verify accepted_at and version in the ledger; signed-in and anonymous clients must not write it.
4. Test deletion on disposable accounts only: owner-block, unauthorized and missing confirmation, no group ownership, membership in others' trackers, private chats, AI history, wallet, profile images, chat photos, receipt attachments, shared records, beta applications and team roles. Verify Auth user gone, private record and file absence, group balances still sane, other members unaffected, old access/refresh tokens no longer grant sensitive access; inspect remaining shared JSON and storage files. Do not test on real production accounts.
5. Run database advisors and this catalog check (expect no rows), verify anon and authenticated access policies with separate test accounts:
   ```sql
   select schemaname,tablename from pg_tables
   where schemaname in ('public','storage') and not rowsecurity;
   ```
   Enable leaked-password protection in Supabase Authentication settings if available on your plan. Check authorization at every service-role endpoint. Cloudflare Pages production currently identifies SUPABASE_SERVICE_ROLE_KEY and RESEND_API_KEY as encrypted secret_text variables; verify any CAPTCHA secret and other environments too.
6. Confirm no optional cookies/analytics on actual deployed pages using DevTools Network and Storage, including logged-in routes. If any optional tracker exists, disable it pending opt-in, equal decline, withdrawal, and provider disclosure. Verify retention and deletion across backups and providers. Publish the final privacy policy only when it matches actual behavior.
7. Coordinate the backend migration/hook and new client deployment during a maintenance window: prevent signups using the old client before enabling the hook; the new account deletion route fails closed if its migration is absent. Avoid running old deletion code while migration rolls out. Validate release assets and tests (`node --test test/doweo-legal-readiness.test.mjs`), then merge/deploy only after review. Notify existing users by in-app notice or email about material Terms/privacy changes; obtain renewed agreement where required. Record the notice and approved version. Do not claim that notice has already been sent.
8. Verify live canonical and alias routes, real email contact and smoke tests. A lawyer should review any future data collection, analytics, monetization or payment integrations before launch.

## References for the reviewer

- FTC COPPA FAQs: https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions
- FTC data protection guide: https://www.ftc.gov/business-guidance/resources/protecting-personal-information-guide-business
- Supabase Auth hook: https://supabase.com/docs/guides/auth/auth-hooks/before-user-created-hook
- Supabase user deletion: https://supabase.com/docs/guides/auth/managing-user-data
- Supabase Storage deletion: https://supabase.com/docs/guides/storage/management/delete-objects
- Supabase password security: https://supabase.com/docs/guides/auth/password-security
- Brooklyn Law Incubator & Policy Clinic: https://www.brooklaw.edu/academics/clinics-and-externships/in-house-clinics/blip — blip@brooklaw.edu
