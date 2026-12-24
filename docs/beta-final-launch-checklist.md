# Public beta — final decision checklist (draft, 24 December 2026)

This is a launch planning record for Scanborn's independently operated, all-ages game. It does **not** activate public-beta limits, change auth, enable competitive ranking, deploy reporting or edit player saves. Keep the current tester preview available until an explicit release decision.

## Confirmed from observed progress

- Domain ownership verification, GitHub Pages DNS and authentication callbacks were configured previously; the user confirmed the new domain registration/login and existing saves worked.
- The user confirmed physical phone checks and online multiplayer worked. The latest family safety guidance was published through PR #176; the Pages deployment was observed successful.
- On 24 December 2026, the separately approved reporting PR #177 was merged after 26/26 checks and 24/24 workflow runs passed on the approved head. The private reporting database patch was applied; the production synthetic-account smoke test passed (context verification, one receipt for repeated submission, unrelated account and guest denial, private-table permission denial, rollback of all synthetic records). No player saves were changed. GitHub Pages deployment succeeded and the reporting page was observed on the custom domain with a verified-account sign-in requirement. The public beta and competitive rankings remain disabled. The operator confirmed daily monitoring and a 90-day review of resolved reports; real operational queue/rights handling still needs rehearsal.
- User describes Scanborn as independently operated (not a registered company) and intended for all ages. Do not invent a company or assume an age eligibility rule.

## Required operator decisions

| Decision | Recommendation for review | Owner's confirmation |
| --- | --- | --- |
| Publishable controller/operator identity and contact | Confirm the responsible person's legal identity and appropriate public contact information. Do not publish a home address without establishing necessity and permission. | Outstanding |
| Child-friendly account and online access | Guest gameplay without email; apply high-privacy defaults to everyone as appropriate. Assess parental authorisation/age assurance and safe access to stranger matchmaking, clubs and public feedback. Do not collect new age data without a reviewed need. | Outstanding |
| Launch geographic scope | UK-first promotion pending review of other countries' child-privacy requirements; technical site accessibility and planned audience must both be assessed. | Outstanding |
| Report moderation and support coverage | Monitor queue and support inbox daily while operating public beta; no automatic punishment; private review/appeal route. Do not promise coverage the operator cannot deliver. | Operator confirmed daily monitoring (24 Dec); verify operational workflow |
| Safety data retention | Review resolved cases after 90 days, erase/anonymise when no longer needed, documented exceptions and regular review for active investigations/appeals/legal duties. | Operator approved review period (24 Dec); verify execution |
| Encrypted independent backup | The latest Supabase production scheduled physical backup was observed on 24 December 2026; synthetic CI dump/restore also passed. Independently encrypted production export and isolated recovery have not been confirmed; physical backups do not cover storage objects. Do not attach exports to GitHub, chat or CI. | Outstanding |
| Password recovery | A previous real reset attempt could not verify the received code. Repeat only with an authorised disposable test account; verify the new password and unchanged save. | Outstanding |
| Beta monetisation | Keep planned beta free, no paid features, behavioural advertising or unnecessary tracking. Confirm actual release configuration. | Recommended / confirm |
| Release authorisation | Explicit approval of the exact checked release and deployment, then observe HTTPS, privacy/support routes and gameplay. | Outstanding |

## Additional pre-launch evidence required

- Record the individual operator's publishable identity and appropriate contact info separately from private personal details. Check the ICO data-protection fee self-assessment (https://ico.org.uk/for-organisations/data-protection-fee/data-protection-fee-self-assessment/); a project being free or unincorporated does not itself establish an exemption. Do not register or pay a fee without the operator's decision.
- Complete the child-focused data protection impact assessment (DPIA), including actual provider data flows, necessity and proportionality, children’s views where appropriate, risks and safeguards, residual risk and sign-off. Review Online Safety Act scope, including the existing tester preview, user-to-user features and the date the service first became available to UK users. Do not assume obligations start only at public promotion. If in scope, establish applicable children’s access, illegal-content and children’s risk-assessment, recordkeeping and mitigation duties with appropriate advice. Ofcom's gaming guide: https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/the-online-safety-act-and-gaming-know-the-risks-know-the-rules-know-how-to-comply
- The recommendations below are planning options, not gate changes: high-privacy guest play for all ages and safe parent-assisted account access as appropriate, with stranger matchmaking and other sharing reviewed before public access. Apply child-protective defaults to everyone where justified; an email verification is not an age or parental-authorisation check. Do not introduce birthdate, identity documents or parental data without reviewed necessity, legal basis, safeguards and implementation plan. UK-first promotion is a proposed scope, not an implemented geoblock.

## Verification sequence

1. Confirm operator decisions and actual service/provider data flows. Complete appropriate privacy, child safety, and online-service risk assessments. Review draft privacy notice and terms in this directory, and arrange any needed legal/data-protection expertise.
2. Verify independent encrypted production backup and isolated recovery before launch. Do not restore over production. Verify support and real account password recovery with a disposable test account.
3. Reporting rollout and private synthetic RPC verification are complete; rehearse the operator-only queue, safe acknowledgement, investigation, escalation, retention, rights handling and appeal with simulated cases before public promotion. Do not post any real case details in issues. Check all current exact-release workflows and exercise the signed-in reporting page with an authorised disposable account, without retaining a real report or modifying saves.
4. Decide, implement and test any remaining required blocking, name moderation and child/online safeguards. Confirm the privacy notice and community rules accurately describe implemented features. Publish policies only when reviewed and approved.
5. Recheck the beta campaign limits (3 story chapters, 50 Standard and 50 Rival matches) and all four separately approved battle modes with ratings/rewards disabled. Verify old saves, no lockout or destructive migration, camera permissions and mobile browser reloads.
6. Confirm hosting terms and third-party artwork, audio, package and licensing permissions, operational load/monitoring and backup/rollback readiness. Obtain explicit launch approval after all exact-release checks pass; activate the public beta and share promotional links only then.

## Launch monitoring (proposed)

Daily review of private support and safety reports, authentication errors, database usage, save/recovery defects, scanner and multiplayer availability. Prioritise loss of access/progress and safety incidents. Stop or postpone public promotion if a critical issue cannot be managed. Do not expose sensitive player data in monitoring notes. Competitive ratings/rewards and paid features remain separate launch decisions.
