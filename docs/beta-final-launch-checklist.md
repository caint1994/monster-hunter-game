# Public beta — final decision checklist (draft, 24 December 2026)

This is a launch planning record for Scanborn's independently operated, all-ages game. It does **not** activate public-beta limits, change auth, enable competitive ranking, deploy reporting or edit player saves. Keep the current tester preview available until an explicit release decision.

## Confirmed from observed progress

- Domain ownership verification, GitHub Pages DNS and authentication callbacks were configured previously; the user confirmed the new domain registration/login and existing saves worked.
- The user confirmed physical phone checks and online multiplayer worked. The latest family safety guidance was published through PR #176; the Pages deployment was observed successful.
- The reporting PR #177 is separate and must remain unpublished until all exact-head checks pass and the operator approves the database rollout and moderation procedure. Its isolated database security test passed after correcting the fixture; all 26 checks and 24 workflow runs passed at exact head a5be6638f363b9d5038d6e950f604cc6db04a8d8. CI is not a real production test. The operator has confirmed daily monitoring and a 90-day review of resolved reports, not production rollout or public launch.
- User describes Scanborn as independently operated (not a registered company) and intended for all ages. Do not invent a company or assume an age eligibility rule.

## Required operator decisions

| Decision | Recommendation for review | Owner's confirmation |
| --- | --- | --- |
| Publishable controller/operator identity and contact | Confirm the responsible person's legal identity and appropriate public contact information. Do not publish a home address without establishing necessity and permission. | Outstanding |
| Child-friendly account and online access | Guest gameplay without email; apply high-privacy defaults to everyone as appropriate. Assess parental authorisation/age assurance and safe access to stranger matchmaking, clubs and public feedback. Do not collect new age data without a reviewed need. | Outstanding |
| Launch geographic scope | UK-first promotion pending review of other countries' child-privacy requirements; technical site accessibility and planned audience must both be assessed. | Outstanding |
| Report moderation and support coverage | Monitor queue and support inbox daily while operating public beta; no automatic punishment; private review/appeal route. Do not promise coverage the operator cannot deliver. | Operator confirmed daily monitoring (24 Dec); verify operational workflow |
| Safety data retention | Review resolved cases after 90 days, erase/anonymise when no longer needed, documented exceptions and regular review for active investigations/appeals/legal duties. | Operator approved review period (24 Dec); verify execution |
| Encrypted independent backup | Supabase daily backups have been observed by user. Independently encrypted export and isolated restore have not been confirmed. Do not attach exports to GitHub, chat or CI. | Outstanding |
| Password recovery | A previous real reset attempt could not verify the received code. Repeat only with an authorised disposable test account; verify the new password and unchanged save. | Outstanding |
| Beta monetisation | Keep planned beta free, no paid features, behavioural advertising or unnecessary tracking. Confirm actual release configuration. | Recommended / confirm |
| Release authorisation | Explicit approval of the exact checked release and deployment, then observe HTTPS, privacy/support routes and gameplay. | Outstanding |

## Verification sequence

1. Confirm operator decisions and actual service/provider data flows. Complete appropriate privacy, child safety, and online-service risk assessments. Review draft privacy notice and terms in this directory, and arrange any needed legal/data-protection expertise.
2. Verify independent encrypted production backup and isolated recovery before launch. Do not restore over production. Verify support and real account password recovery with a disposable test account.
3. Verify safety-report patch and every current GitHub check on the exact approved revision; confirm monitored queue, retention and permissions. Only after separate authorisation, use an approved, verified rollout procedure. Test the report RPC with scoped synthetic/authorised accounts, then publish the corresponding UI only after checks and approval. Report data is private; do not post case details in issues.
4. Decide, implement and test any remaining required blocking, name moderation and child/online safeguards. Confirm the privacy notice and community rules accurately describe implemented features. Publish policies only when reviewed and approved.
5. Recheck the beta campaign limits (3 story chapters, 50 Standard and 50 Rival matches) and all four separately approved battle modes with ratings/rewards disabled. Verify old saves, no lockout or destructive migration, camera permissions and mobile browser reloads.
6. Confirm hosting terms and third-party artwork, audio, package and licensing permissions, operational load/monitoring and backup/rollback readiness. Obtain explicit launch approval after all exact-release checks pass; activate the public beta and share promotional links only then.

## Launch monitoring (proposed)

Daily review of private support and safety reports, authentication errors, database usage, save/recovery defects, scanner and multiplayer availability. Prioritise loss of access/progress and safety incidents. Stop or postpone public promotion if a critical issue cannot be managed. Do not expose sensitive player data in monitoring notes. Competitive ratings/rewards and paid features remain separate launch decisions.
