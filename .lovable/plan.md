# Website and admin panel repair plan

## Goal and safeguards

Restore permanent application storage, review moderation, image management, and all existing visual content editing without rebuilding the site. Preserve the design, branding, HU/RO languages, existing accounts, records, tables, and image references. Keep RLS enabled and private credentials server-only. No placeholder replacement or broad administrator grants.

## Findings verified in this audit

1. **The CMS storage table is missing.** The running code reads and saves `public.site_content`, but the live database has no such table. Public reads silently fall back to the built-in bilingual content; admin saves cannot persist to that table. The separate existing content tables contain real content and must remain intact.
2. **Image policies call a function that authenticated users cannot execute.** `is_admin()` has execution permission only for the database owner and service role, while the media management policy and existing content-table policies call it as authenticated users. This explains the database permission failure on those paths. It does not, by itself, explain the separate application-session error.
3. **Uploaded image URLs conflict with bucket privacy.** The `media` bucket is private and contains 12 objects. The image helpers generate public URLs rather than authorized image access. There is also a download policy allowing every authenticated account to read this bucket.
4. **The existing owner account is correctly identified.** `illesbalinth@gmail.com` is confirmed, has an admin role, and is included in the current server-side `ADMIN_EMAILS` allowlist. Do not recreate the account or grant ownership to another account.
5. **Application and review tables exist, but both currently contain zero rows in this connected database.** Both have RLS enabled and no public/user policies; the application deliberately uses authenticated server handlers and a privileged server client. That isolation is appropriate and is not a reason to expose submissions. This audit cannot establish where earlier submissions went or whether they reached another environment.
6. **Review editing and complete listing are incomplete.** Incoming reviews support approval, rejection, deletion, and homepage selection, but no edit action. Both inbox fetchers stop at 500 rows; public submitted reviews stop at 60. Status mutation inputs are not strictly validated at runtime, and rate-limit lookup errors are ignored.
7. **Public content visibility does not consistently honor the editor's hide control.** Content lists expose `is_active`, but the reviewed rendering paths do not consistently filter hidden entries. The homepage also places existing testimonials ahead of newly approved reviews and truncates the result to three.
8. **Session failure still needs reproduction.** The custom browser client persists and refreshes sessions, a global middleware attaches the token, and the server extracts it and verifies it with Auth before checking `ADMIN_EMAILS`. The available logs do not establish which step fails for the reported administrator. Do not replace this uncertainty with a guessed diagnosis.
9. **Security checks need contextual review.** The quick scan flagged public reads on published content tables and broad media download access. Public published content is not inherently private. The linter's no-policy notices on submission tables match their intentional server-only access. A deeper code security scan has started; incorporate its results when available. The dev server also warns that server-function CSRF protection is absent.

## Implementation order

### 1. Reproduce and repair administrator sessions

- Trace login → stored session → token attached to inbox/save requests → Auth verification → `ADMIN_EMAILS` authorization, using the existing owner account.
- Record only safe diagnostics: which step failed, request status, and whether a token exists; never record credentials or tokens.
- Compare preview and published configuration without exposing values. Repair a stale managed credential binding only if the verification identifies it.
- Make login, refresh, token renewal, and sign-out use one consistent browser session and token attachment path. Preserve `ADMIN_EMAILS` as the editor authorization rule.
- Distinguish an expired/missing session from an authenticated account without editor access. Offer sign-in again for an expired session while preserving unsaved edits where practical.
- Protect every private server action, not just navigation. Add supported same-origin CSRF protection and safe error handling without masking the original failure.

### 2. Restore real CMS persistence safely

- Add the missing `site_content` table through a new additive migration, with explicit grants and RLS: public website content may be read; edits remain restricted to server actions after verified owner authorization.
- Before seeding, compare existing database content with the bilingual fallback, including images, settings, and lists. Build the initial document from existing real content, preserving current HU/RO copy and all references; report any conflicting values rather than overwriting them blindly.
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
- Refresh the moderation list and public review queries after changes. Refetch active public review pages on focus and at a bounded interval of approximately 15 seconds, so approval, rejection, edits, and deletion propagate without a manual reload or exposing private submission rows.
- Keep the three-card homepage layout, but ensure a newly selected approved homepage review is not permanently displaced by existing testimonials. Preserve existing owner-curated testimonials.

### 6. Complete image management

- Use the Storage API for uploading, listing, and deleting files, with image-type/size validation, progress, preview, and retryable errors.
- Keep the bucket private. Preview unsaved library images with authorized temporary access. Serve public images through a narrow read-only image endpoint that permits only paths referenced by published CMS content; reject arbitrary bucket/path access.
- Use new unique object paths when replacing images to avoid stale cached replacements. Save the new content reference only after upload succeeds.
- Separate removing a reference from deleting a stored file. Require confirmation for storage deletion, check references across both languages, and refuse deletion while an image is still used.
- Preserve all existing local and stored image references; never bulk-delete unused files or migrate them to a public bucket.

### 7. Audit all existing content editors and public pages

- Exercise create/read/edit/delete/reorder/hide/save for slides, services, instructors, cars, gallery, testimonials, FAQ, tips, news, navigation, and social links.
- Verify page metadata, text settings, links, and both language versions save and render correctly. Keep fixed pages fixed rather than adding an unrelated page builder.
- Apply visibility rules consistently across all public consumers, while leaving hidden items available to the administrator.
- Check internal navigation, TestePermis links, live draft preview, and image changes for regressions without changing the visual layout.

## Technical details

- Use the existing TanStack Start server-function structure for application, moderation, and CMS actions. Browser code never imports privileged server clients.
- Apply schema/function/policy changes through Lovable Cloud migrations; use Storage tools for bucket settings. No manual dashboard SQL should be necessary. Include the exact applied SQL in the final report if requested or if an actual manual step remains.
- Keep application and pending-review tables server-only; do not add public read/insert policies as a workaround.
- Add indexes for submission throttling and inbox pagination where the verified queries require them. Do not add profiles or unrelated schema.
- Keep durable content and submissions in Lovable Cloud. Browser session storage is only for authentication, not application data.
- Add focused automated tests for authorization, invalid input, pending-by-default reviews, approved-only public projection, hide rules, and protected image access/deletion. Run those tests and check the fresh platform build result.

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
