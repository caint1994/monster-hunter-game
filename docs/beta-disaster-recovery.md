# Scanborn beta disaster recovery

Status: rehearsal and owner-approved backup setup required; never restore production during a test.

## Protection and limitations

- Browser stores account and guest saves separately. Latest and previous local checkpoints rotate only after validation. Guest saves are device/origin-specific.
- Cloud writes use account verification and revision checks; divergent saves require a choice. Bad account or stale revision must fail closed.
- Production has RLS on player_saves and private.scanborn_save_history; authenticated clients cannot directly update/delete player_saves or access history. The archive trigger retains the previous five revisions per account. This is not an independent database backup.
- Backup format 45; legacy format 38 still accepted by manual full import. Manual imports require confirmation and attempt storage rollback if a write fails.
- Free Supabase plan has no automatic backup guarantee. No production export or restore has been performed by this audit.

## Before beta and before each database migration

1. Record verified live Pages commit and corresponding deployed database migrations/configuration. Keep the previous compatible release available.
2. Owner makes an encrypted, access-controlled off-site logical backup of database roles, schema and data using the official Supabase CLI backup/restore guide: https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore. Include managed-schema data and independently inventory project Auth configuration, functions, Storage objects, and custom policies/triggers. Database backups alone do not cover Storage objects.
3. Use separate credentials in a local secure terminal; never paste secrets in chat, publish dumps in GitHub Pages, or store raw account data in GitHub artifacts. Back up daily in beta and immediately before a migration. Proposed initial retention: seven daily encrypted copies, owner review; delete old backups securely.
4. Verify file integrity and restore to a disposable local database or approved isolated project. Confirm row counts, constraints, permissions, revisions, history, and synthetic sign-in/save/recovery; do not expose actual data. Disable outbound mail and other external integrations in the isolated restore. Record date, checksum, tested scope and outcome, not account data.
5. No paid services or production restoration without explicit approval.

## If a release breaks

1. Pause deployment queue, document symptoms and exact deployed commit; tell players to keep local backups and not clear browser storage or retry paid/reward claims.
2. Classify client bug vs database bug vs outage. For ordinary service outage, keep existing saves; allow sync reconciliation after reconnect, never overwrite newer state.
3. Prefer a forward hotfix or revert only the bad code, preserving later security controls. On a candidate branch verify compatibility with the current database migrations and both old/current save formats. Run all regression tests against the candidate and confirm only intended changes. Do not force-push main.
4. Publish only the approved, tested candidate with a fresh cache identifier. Confirm GitHub Pages serves the intended version; test a disposable account and guest on mobile, verify no destructive schema changes.
5. If the database is damaged, first prevent further corruption via an approved incident plan, preserve a fresh encrypted forensic backup, and rehearse targeted recovery in isolation. Never restore the entire live DB just to fix one save or a frontend issue. A project-level restore can erase valid progress made after the backup, and requires a separate explicit approval and reconciliation plan.
6. Re-enable releases only when recovery and security verification have passed. Record recovery time and any unrecoverable interval. Do not claim zero data loss: guest storage can be cleared and an independent backup may be older than the latest progress.

## Test command

`node --test cloud-security.test.mjs tests/recovery-disaster.test.mjs`

Tests use fabricated saves and injected storage failures only. Physical phone file pickers, provider-wide disaster restoration and actual live Pages rollback have not been executed.
