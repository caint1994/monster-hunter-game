# Scanborn — child privacy and online safety assessment working record (draft)
 
**Not a final DPIA, Online Safety Act assessment, legal opinion or launch approval.** Last review: 24 December 2026. Intended audience is all ages; independently operated game in tester preview. Do not record identities, ages, real reports, case details or personal contact information in this repository. Keep evidence with the authorised operator in private storage. This record identifies design and verification work, not statutory compliance.

## Operator-confirmed planning decisions (24 December 2026)

- Individual operator (not incorporated); approved public support route is scanbornmonsters@gmail.com. The operator approved the publishable legal name for the privacy and terms drafts; any additional required contact particulars still need review. Do not include private identity/contact material in this assessment.
- Guest gameplay for all ages; review parent-assisted account access and age-appropriate restrictions on online features (including stranger matchmaking) before launch. No restriction or new collection has been enabled. Complete the risk assessment and safe implementation plan first; preserve current player accounts and saves.
- UK-first promotion, not a geoblock. Public beta is to be free with no purchases, behavioural advertising or unnecessary tracking. Verify actual release configuration and review other locations before wider promotion.

## Scope and decisions

- Map guest, registered, scanner, profile, invitation, matchmaking, club, gift/reward, support/feedback and account-recovery interactions. Document providers, data categories and flows, lawful bases, necessity, retention, transfers and safeguards. Ascertain which surfaces expose another user's content, even when chat is absent, including user/club names and reports. Confirm whether any automated decisions have relevant effects.
- Consider likely ages and accessibility needs, child-specific risks and age-appropriate comprehension; consult families/children safely and suitable expertise as appropriate, without acquiring unnecessary personal data. Establish a proportionate age-appropriate approach. Do not rely on a consent checkbox or an email verification as proof of parent authorisation.
- Determine UK Online Safety Act applicability using current Ofcom guidance, including current tester preview, first UK availability, whether the service permits user interaction or user-generated content and applicable exemptions. If in scope, record applicable illegal-content and child access/risk assessment duties and deadlines, measures, reporting and complaints, responsibilities, records and reviews. A small free game is not automatically exempt. Do not assert these duties are met based on this document.
- Confirm launch geography, responsible operator identity, support capacity, data protection fee status where applicable, and any relevant rules outside the UK. Document the rationale and who has approved the decisions. No fee payment, identity publication, registration, settings change or policy acceptance is authorised here.

## Risk and mitigation working register

These are preliminary qualitative risks, not measured incident rates or final risk scores. The authorised operator and appropriate advisers should assess likelihood and severity before and after safeguards, prioritise children’s interests, document residual risk and consult the ICO if required for unmitigated high risk.

| Scenario | Observed or implemented protections | Required assessment / proposed test |
| --- | --- | --- |
| A child exposes identifying details in a Seeker or club name | Fantasy-name guidance; private report categories | Audit each name creation, edit and display path; implement proportionate server-side checks/normalisation and human review; test synthetic names, appeals and false positives; preserve existing account/save links. |
| Stranger contact, deliberate repeat matching, pressure to share invitations or trade/gift | Invitation guidance and private reporting for completed matches/current club | Review all interaction surfaces and child access. Design mutual block/exclusion and safe default matchmaking; test both directions, invite codes, rematches, club/gift interactions and race conditions. Do not expose block lists or locations. |
| Child creates or recovers account without suitable assistance | Guest play without email; verified email account and family guidance | Choose risk-based age/account approach; validate lawful bases, parental authorisation where needed, recovery and shared-device sign-out. Ensure guest save exports and account migration protect data. |
| Personal barcode or camera image inadvertently scanned | Product-only guidance and browser decoding | Test permission denial, selected photo, camera shutdown and server requests; document exact payloads, logs and retention. Prevent collection of unnecessary images or identifiers. |
| False/retaliatory safety report or private-record disclosure | Live private queue, context validation, duplicate/rate controls and no client table grants; synthetic rollback smoke passed | Rehearse private queue, evidence verification, confidentiality, restriction/appeal and rights requests; no automatic punishment. Consider reporter account deletion and subject unlinking. |
| Safety concern goes unattended or requires urgent action | Private support email and reporting page; emergency guidance; operator confirmed daily monitoring and 90-day resolved-case review | Rehearse acknowledgment, escalation, triage, secure recordkeeping, retention/backup behavior and pauses if capacity inadequate. Clarify not an emergency service; no promise of instant responses. |
| Loss of access/progress or disclosure of account data | Cloud saves, private save-protection regression checks, daily physical backup | Complete real password recovery with disposable test account and independently encrypted production export and isolated restore; verify access controls and rights process without exposing real player data. |
| Third-party feedback, CDNs, email or hosting reveal data | Feedback generated locally and optional public issue posting; core service providers identified in draft notice | Verify actual network/storage behavior and vendor terms, logs, contracts, transfer safeguards and optional data; provide a child-readable private support route; no unnecessary tracking/ads/paid features proposed for beta. |
| Excessive play or commercial pressure | Confirmed planned free beta, guidance to take breaks | Review nudges, streak/reward and scanner energy designs for child impact; verify no purchases, behavioural advertising or pressure to share personal data on release candidate. Reassess before monetisation. |

## Sign-off and verification

- [ ] Confirm decisions for age/parent-assisted access, online interactions, operator identity/contact, geographic promotion and data use.
- [ ] Document complete data flow, retention, provider roles/transfer safeguards and lawful-basis rationale by purpose; review the child-focused DPIA with appropriate advice and evidence.
- [ ] Establish Online Safety Act scope; where applicable, complete and record required assessments and measures, reporting/complaints, risk and review dates. Check current statutory deadlines independently of the intended beta date.
- [ ] Rehearse name moderation, blocks, reporting, escalation, appeals, rights requests and recovery with isolated or specifically authorised synthetic data. No alteration of any real save.
- [ ] Record remaining risks, proposed mitigations, owner, deadline, verification and sign-off; reassess upon material changes. If high risk cannot be mitigated, obtain appropriate advice including whether prior consultation is required. Do not publicly promote or activate the beta on the basis of this draft.

## Official guidance for review

- ICO age-appropriate application: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/3-age-appropriate-application/
- ICO child-focused DPIA: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/2-data-protection-impact-assessments/
- ICO privacy information: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/what-privacy-information-should-we-provide/
- Ofcom gaming guide: https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/the-online-safety-act-and-gaming-know-the-risks-know-the-rules-know-how-to-comply
- Ofcom children's access assessments: https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/childrens-access-assessment-duties-under-the-online-safety-act
