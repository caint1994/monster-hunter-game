# Private player-safety reporting — deployment and manual review

**Not a live release:** this change needs an explicitly authorised database rollout and a verified end-to-end test before publishing the website. The SQL is a separately reviewed patch (the workspace has no Supabase CLI). Never apply the patch to the live project just to test it. Use isolated synthetic accounts and check privileges, the report RPC and the save protection regression suite first.

The page uses the current verified session, lists up to 20 completed battles within the last 24 hours and the current club, and sends only an enumerated reason with explicit confirmation. Other players cannot read reports. Opponent and club membership are determined on the server, not from supplied user IDs. The private table has RLS enabled with no client policies or grants. A maximum of five new reports per account in a rolling day, one receipt per context/reason, and no automatic sanction reduce abuse. There is no report text, image, email address, barcode, invitation code, or player-save content. Names displayed in options are current names, not preserved evidence; the private operator must corroborate the report before acting.

## Operator workflow

Only the authorised project operator can inspect the queue using the authenticated Supabase dashboard SQL Editor. Do not publish results or screenshots, export reports to shared files, or expose the schema in the Data API. Do not give ordinary players SQL Editor access. The operator must confirm they can monitor the queue and choose a response timeframe before launch.

1. Review new cases in order, without joining private user email records unnecessarily:
   `select id, context_kind, context_id, subject_user, category, created_at, status from scanborn_safety.reports where status in ('open','reviewing') order by created_at limit 100;`
2. Set an individual case to reviewing by its verified receipt ID; validate the context using existing server records. All reports are allegations, not proof of misconduct.
3. Only after reviewing, resolve the case with a verified receipt, status closed, reviewed_at set to now(), and resolution chosen from no_action, action_taken, referred. A human must conduct any separate authorised moderation action.
4. Do not automatically ban accounts, edit saves, adjust ratings, or share reporter identities. Escalate serious concerns using appropriate established safeguarding procedures. Keep manual decisions confidential and allow a private contact path for questions or appeals.
5. Agree and document retention, deletion/rights handling, incident escalation and review responsibilities before accepting public reports. The database does not automatically delete open or closed cases; this needs an agreed retention process. The privacy notice remains provisional.

## Remaining safety gates

Account-level blocking, name filtering/moderation, a player appeal process, age/parental authorisation, legal scope/risk assessment and retention review are not implemented by this first reporting queue. No competitive or public-beta switches are changed. For club-member-specific or older incidents, use private email.

The tool has been intentionally kept separate from the battle and club runtimes: no extra polling, active-turn interruptions, public report feed or modification of save data. If rollout fails, remove the new website links or leave the page unpublished; preserve any collected reports privately per the agreed policy.
