# Age check retention rehearsal

Use a disposable PostgreSQL fixture with synthetic accounts and all migrations through the [policy migration](../supabase/migrations/20261230193000_age_policy.sql). The tests in [age-retention-db.mjs](../tests/age-retention-db.mjs) run with the [isolated wallet suite](stripe-wallet.md#isolated-verification). They exercise the existing owner routine without a scheduled task, provider, external database or new privileges.

## Review first

Run [age-retention-review.sql](../supabase/operations/age-retention-review.sql) as the migration owner. It returns one row with aggregate counts and a switch check. No row, an error or open switches means stop. Keep even aggregate reports private.

The retention report uses time limits to count rows. An attempt or approval can still have time left after a policy change has made it unusable. The [readiness report](../supabase/checks/stripe-readiness.sql) counts only approvals matching the active provider and review. Changing the review deadline to prepare a fixture invalidates its prior approvals.

| Count | Expected treatment |
| --- | --- |
| Expired references | Clear the attempt, login, provider session, address binding and deadline once the 15-minute attempt expires. |
| Stale checks | Remove rows last changed at least 24 hours ago. Some expired references are also stale. |
| Expired receipts | Remove the transaction and attempt tags once their 16-minute lifetime has elapsed. |
| Active attempts, protected receipts | Keep the live attempt and evidence used to reject duplicate events. |
| Protected declines and start limits | Keep the 24-hour pause after an explicit refusal and the three-start window. These counts can overlap other rows. |
| Expired approvals and revocations | Flag for separate policy review. Keep the grants, personal limits and revocations intact. |

## Rehearse cleanup

In a fresh owner session on the isolated fixture, run the following from the repository root in psql. Confirm that the database target is disposable before running. The transaction marker prevents accidental reuse across transactions. It cannot detect which environment you connected to.

```sql
\set ON_ERROR_STOP on
BEGIN;
\i supabase/operations/age-retention-review.sql
-- Inspect the report before proceeding.
SELECT set_config('scanborn.age_prune_fixture', pg_current_xact_id()::text, true);
\i supabase/operations/age-retention-prune.sql
\i supabase/operations/age-retention-review.sql
ROLLBACK;
```

The [cleanup script](../supabase/operations/age-retention-prune.sql) requires checkout off, an empty age policy deadline and KWS off. It refuses conflicting activity or inconsistent attempt timing. Roll back immediately if a command fails. The second report should show zero due rows unless another deadline has just elapsed. Repeating cleanup should leave protected records unchanged. Rollback restores the original fixture.

## Before a pilot

An operator still needs to approve a retention schedule and monitoring, test a separate maintenance process suitable for concurrent use, and decide how to handle backups, access logs, provider retention and subject requests. The rehearsal neither expires purchase links nor erases payment records. It cannot confirm deletion by Epic or another supplier. See the [age check design](adult-verification.md).
