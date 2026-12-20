# Website and admin panel repair plan

## Goal and safeguards

Restore permanent application storage, review moderation, image management, and all existing visual content editing without rebuilding the site. Preserve the design, branding, HU/RO languages, existing accounts, records, tables, and image references. Keep RLS enabled and private credentials server-only. No placeholder replacement or broad administrator grants.

## Findings verified in this audit

- **Missing CMS table:** code reads/saves `site_content`, but the live database has no such table. Public reads silently use bilingual fallback; saves cannot persist there. Existing separate content tables contain real content and must remain intact.
- **Blocked permissions:** `is_admin()` is executable only by the database owner/service role, but authenticated media and content policies call it. This explains those permission failures, not necessarily the separate session error.
- **Private bucket/public URLs mismatch:** `media` is private with 12 objects; helpers generate public URLs. A download policy also permits every authenticated account to read media.
- **Existing owner verified:** `illesbalinth@gmail.com` is confirmed, has an admin role, and is in `ADMIN_EMAILS`. Do not recreate it or grant another account ownership.
- **Submission tables exist and are empty:** applications and submitted reviews both have zero rows in this connected database. RLS is enabled with no user policies, matching intentional server-only access. Earlier submissions cannot be located from this evidence.
- **Incomplete management:** received reviews lack editing; inboxes truncate at 500 rows and public submitted reviews at 60. Mutation statuses lack strict runtime validation, and throttle lookup errors are ignored.
- **Visibility gaps:** public lists do not consistently honor `is_active`; the three-card homepage can displace approved reviews behind existing testimonials.
- **Session cause unconfirmed:** the client persists/refreshes sessions, global middleware attaches tokens, and server verification checks Auth then `ADMIN_EMAILS`. Available logs do not establish the failing step; reproduce it first.
- **Security:** quick checks flag public content reads and broad media access. Public content reads and server-only submission isolation require contextual judgment. A deep scan is running. The dev server warns that server-function CSRF protection is absent.

## Implementation order

### 1. Reproduce and repair administrator sessions

- Trace login → stored session → token attached to inbox/save requests → Auth verification → `ADMIN_EMAILS` authorization, using the existing owner account.
- Log only safe failure-step and status diagnostics, never credentials or tokens.
- Compare preview and published configuration without exposing values. Repair a stale managed credential binding only if the verification identifies it.
- Use one session and token attachment path for login, refresh, renewal, and sign-out. Preserve `ADMIN_EMAILS` authorization.
- Distinguish an expired/missing session from an authenticated account without editor access. Offer sign-in again for an expired session while preserving unsaved edits where practical.
- Protect every private server action, not just navigation. Add supported same-origin CSRF protection and safe error handling without masking the original failure.

### 2. Restore real CMS persistence safely

- Add the missing `site_content` table through a new additive migration, with explicit grants and RLS: public website content may be read; edits remain restricted to server actions after verified owner authorization.
- Before seeding, reconcile existing database content with the bilingual fallback. Preserve real HU/RO copy, settings, lists, and image references; report conflicting values rather than overwrite them blindly.
- Do not delete, replace, or rename the existing normalized content tables.
- Validate the complete bilingual document on save. Ensure successful saves are acknowledged only after the database write succeeds, failed saves retain the draft, and read failures are visible to the administrator rather than silently appearing as saved content.

### 3. Repair function and storage permissions

- Restore execution of the no-argument `is_admin()` helper only to authenticated users who need the RLS evaluation, retaining its self-identity role check and secure search path. Keep trigger-only functions and the arbitrary-user role helper restricted unless a verified dependency requires otherwise.
- Verify the function owner can perform its internal role lookup, and test both administrator and non-administrator outcomes.
- Tighten the media read/manage rules to authorized administrators; do not make the entire bucket public.
- Retain existing content-table access semantics while removing overlapping policies where needed. Public reads must not accidentally evaluate a helper unavailable to anonymous users.

### 4. Complete applications

- Verify insertion with real form submissions and permanent row readback. Keep submission endpoints public but validated and spam-protected; keep application details private.
- Handle rate-limit query failures explicitly; validate contact formats, status values, and identifiers.
- Replace the 500-row truncation with paginated access to every application. Make New, Read, and All states clear, with record details accessible and reliable mark-read/unread and delete operations.
- Add retryable loading and mutation states, prevent duplicate clicks, and provide success/error feedback in the active site language.

### 5. Complete incoming review management

- Preserve the rule that every visitor submission starts pending and cannot publish itself.
- Add editing for submitted name, age/note, review text, and rating alongside approval, rejection, homepage selection, and deletion.
- Strictly validate all edits, identifiers, statuses, and ratings. Approved-only public fetches must exclude email, submitter identifiers, and private moderation fields.
- Paginate the received-review inbox instead of silently omitting old reviews.
- Refresh moderation/public queries after changes. Refetch active public review pages on focus and approximately every 15 seconds so changes propagate without manual reloads or exposing private rows.
- Keep the three-card homepage layout, but ensure a newly selected approved homepage review is not permanently displaced by existing testimonials. Preserve existing owner-curated testimonials.

### 6. Complete image management

- Use the Storage API for uploading, listing, and deleting files, with image-type/size validation, progress, preview, and retryable errors.
- Keep the bucket private. Preview unsaved library images with authorized temporary access. Serve public images through a narrow read-only image endpoint that permits only paths referenced by published CMS content; reject arbitrary bucket/path access.
- Use new unique object paths when replacing images to avoid stale cached replacements. Save the new content reference only after upload succeeds.
- Separate removing a reference from deleting a stored file. Require confirmation for storage deletion, check references across both languages, and refuse deletion while an image is still used.
- Preserve all existing local and stored image references; never bulk-delete unused files or migrate them to a public bucket.

### 7. Audit all existing content editors and public pages

- Exercise create/read/edit/delete/reorder/hide/save for slides, services, instructors, cars, gallery, testimonials, FAQ, tips, news, navigation, and social links.
- Verify metadata, settings, links, and HU/RO saving/rendering. Do not add an unrelated page builder.
- Apply visibility rules consistently across all public consumers, while leaving hidden items available to the administrator.
- Check internal navigation, TestePermis links, live draft preview, and image changes for regressions without changing the visual layout.

## Technical details

Use existing TanStack Start server functions; keep privileged clients server-only. Apply additive table/function/policy changes through Lovable Cloud migrations and bucket settings through Storage tools. No manual dashboard SQL should be necessary; provide exact applied SQL if a manual step remains or it is requested.

Keep private submission tables server-only. Add indexes only for verified throttle/pagination queries; no profiles or unrelated schema. Durable content stays in Cloud, not browser storage. Add focused tests for authorization, input validation, pending-by-default reviews, approved-only public results, hide rules, and protected image access/deletion. Run tests and check the fresh platform build result.

## Acceptance tests and final report

Use real browser interactions and database readback, not mocked success responses:

1. Submit an application, sign in as the owner, locate/open it, mark it read, and reload to verify persistence.
2. Submit a review and verify that it appears pending in Received Reviews and remains absent publicly.
3. Approve it and confirm public appearance; reject it and confirm disappearance in an already-open public page within the refresh interval.
4. Edit and delete a review, verifying both admin and public results.
5. Upload an image, preview it, replace a published image reference, save, and verify it on a separate public page and after refresh.
6. Verify an in-use image cannot be deleted and an intentionally unreferenced test upload can be deleted.
7. Exercise CRUD and hide/reorder controls for every editable content section in HU and RO; restore original published content afterward.
8. Verify login, direct inbox access, refresh persistence, sign-out, missing-token denial, and non-admin denial. Confirm neither the function-permission error nor the session error persists.
9. Verify anonymous callers cannot list applications, pending reviews, or arbitrary private images.
10. Re-run relevant security checks, incorporate deep-scan findings, and report each item as tested, failed, or blocked with evidence.

Use clearly identified test submissions/uploads solely to exercise the real workflows. Preserve all pre-existing records and content; clean up only artifacts created by these tests through the tested admin controls. If owner sign-in cannot be obtained securely, report those checks as blocked rather than resetting the account or claiming success.

No fixes have been implemented in this planning phase. Implementation and end-to-end verification begin after approval of this plan.
