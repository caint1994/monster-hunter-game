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

## Proposed moderation procedure — operator approval required

These are proposed operating practices, not service commitments or a completed legal assessment. Confirm capacity and authority before enabling the reporting page.

| Step | Proposed procedure |
| --- | --- |
| Intake | Check the private safety queue and support inbox at least once per day when operating the beta. Give a private acknowledgement where a verified contact route is available; never reveal a reporter to the reported player. If the operator cannot monitor safely, pause new online admissions or promotion rather than promise a response that cannot be delivered. |
| Prioritisation | Review credible risks to a child's safety first. Name concerns and ordinary conduct complaints can be reviewed in order; emergency situations require appropriate emergency or safeguarding services, not the game inbox. |
| Evidence | Confirm the report is linked to an actual match or club membership. A current nickname may differ from what the player saw. Do not treat a report, repeated reports or a screenshot alone as proof. Do not request a child's address, passwords, sign-in codes, or unrelated personal details. |
| Action | No automatic sanctions; document the reason for any decision privately. Consider proportionate action only using a separately approved, tested moderation capability. Never alter monsters, credits, inventories or saves as a punishment. |
| Appeal | Allow a private review request through the existing support email and verify the relevant receipt/account without asking for credentials. Review the decision against the evidence and applicable rules. Do not promise a second moderator if only one operator is available. |
| Retention | Suggested starting point: review open cases weekly and review resolved cases for deletion or anonymisation 90 days after closure. Keep only the data needed for an active investigation, appeal or documented legal/safety obligation, with a review date. Confirm the period is justified with the operator before adopting it. No automatic deletion job is enabled by this PR. |
| Rights & incidents | Establish identity verification and a process for access, correction, erasure and complaints, respecting other players' information. Document breach assessment, escalation, backups and retention, including what happens when an account is deleted. Avoid exposing case details in public GitHub issues or shared screenshots. |

Do not activate the production patch until the operator confirms who monitors reports, feasible response coverage, approved privacy information, and the retention/rights approach. The proposed 90-day review is not a statutory period. The ICO explains that retention depends on the actual purpose and must be justified: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-protection-principles/a-guide-to-the-data-protection-principles/storage-limitation/

## Child-safety review starter (not a completed DPIA or Online Safety Act assessment)

| Risk | Existing or proposed safeguard | Still required |
| --- | --- | --- |
| Children expose identifying details in nicknames or clubs | Plain-language guidance; no public reporting feed; category-only private reports | Evaluate effective name moderation, review and safe nicknames; verify all name display paths. |
| Unwanted interactions with strangers | Private invitation guidance, no direct chat in the currently reviewed battle/club screens | Audit all user-to-user surfaces; decide and test player blocking/restriction and age-appropriate online access. |
| Account, barcode or save disclosure | Verified accounts and existing save protections; reports omit free text and credentials | Check actual data flows, providers, access grants, retention, lawful bases and rights handling. Verify independent recovery and password reset. |
| False or retaliatory reports | Validate context server-side, limit repeat reporting, keep receipt private, require human review | Test operational workload, evidence checks and appeal handling. |
| Reports are not acted on or exposed | Restricted queue and no client read permissions | Confirm operator availability, emergency procedure, secure access and monitored inbox; run the end-to-end rehearsal before launch. |
| Younger players face inappropriate data use | Guest play and safety guidance | Document an age/privacy approach, any parental authorisation needed, high-privacy defaults, risks by age group and consultation with suitable expertise or families. |

Review likelihood, severity, mitigations and residual risks before release; record sign-off and repeat the assessment when features or intended audiences change. The ICO child-focused DPIA guidance is at https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/2-data-protection-impact-assessments/ . Ofcom's guidance specifically discusses user profiles and matchmaking in games: https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/the-online-safety-act-and-gaming-know-the-risks-know-the-rules-know-how-to-comply . Confirm applicability of UK rules and any other intended promotion locations before broad release; no compliance claim is made here.

## Remaining safety gates

Account-level blocking, name filtering/moderation, a player appeal process, age/parental authorisation, legal scope/risk assessment and retention review are not implemented by this first reporting queue. No competitive or public-beta switches are changed. For club-member-specific or older incidents, use private email.

The tool has been intentionally kept separate from the battle and club runtimes: no extra polling, active-turn interruptions, public report feed or modification of save data. If rollout fails, remove the new website links or leave the page unpublished; preserve any collected reports privately per the agreed policy.
