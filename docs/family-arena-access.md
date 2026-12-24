# Family-safe Arena access — staged proposal, not live

## Agreed direction and limits

Scanborn is intended for all ages, with guest play available to children and
adults. Keep the free UK-first beta closed while its protections are reviewed.
The parent-assisted account path remains under review; the proposed page
recommends guest play for children, and does not claim email verification proves
age or parental responsibility. No child accounts, age claims, date-of-birth
forms, identity-document upload, parental PIN, new authentication code,
automatic parental monitoring, or account migration are introduced.

A separate, operator-controlled Arena policy can be switched on after review.
It initially installs with enforcement explicitly **off** so existing closed
testing is unchanged. Do not treat installation as the activation of protection.
When the reviewed policy is active:

- Unreviewed, expired or revoked accounts cannot start a new Arena match. Their
  account login, cloud progress, private reporting and guest/offline gameplay
  are not restricted by this patch.
- Friend invitation codes work only for an explicitly approved pair of
  currently reviewed accounts. Both sides are checked by the server, even in
  an old client. Code possession alone is insufficient; the operator must
  separately review the relationship and authorization before approving a pair.
- Public queue matching requires both accounts to have separate reviewed
  online-test permission. This permission is intended only for reviewed adult
  testers after the operator has assessed the appropriate level of assurance.
  Do not auto-grant it on email verification or a self-declared age.
- Current active rooms can still finish or be exited; old unreviewed waiting
  rooms cannot acquire a new opponent and their online polling no longer
  extends the waiting deadline. Legacy and current public name leaderboards
  are suppressed when the gate is active. No rating configuration is changed
  and the existing squad competitive ranking flag stays off.
- No age or relationship information is exposed to other players. Private
  review rows contain account IDs, a permission flag and an expiry; pair
  rows contain the two reviewed IDs and expiry. The read-only own-account
  RPC returns three booleans. No browser can approve itself or enumerate pairs.
- No club/member data, gifting, scanning, offline game mechanics, save
  data, password recovery or auth registration behavior is changed. **This is
  Arena-only.** The later club/gift patch in the combined review extends the
  same enforcement switch to reviewed club access and pauses new developer gifts.
  Do not broaden public promotion or allow independent child accounts before
  verifying all remaining surfaces, reviewing the tester cohort and establishing
  a suitable parental access/age assurance process.

## Review procedure (operator only; not an automatic age check)

1. Keep guest play available. Do not request a child's name, DOB, ID document,
   school, contact details or photos by email or in the game simply to
   obtain a beta permission. Review methods and legal basis before collecting
   any new data. Do not mistake "parent helped with email" for verified authority.
2. Contact existing adult account holders privately; explain what social access
   allows and that it may be withheld or expire. Verify the existing tester
   relationship and appropriate account-holder assurance privately with a
   reviewed, proportionate process. Do not infer age from email or account
   age, and do not automatically classify the existing tester accounts as adults.
3. If sufficient review is not possible, leave the account ungranted. Until
   parental/age assurance is settled, children use guest play. A reviewed
   parent-assisted account policy, including any permitted known-contact
   pairs, requires a further decision and test before granting access.
4. The operator prepares reviewed account permissions with a short expiry and
   explicit, mutually reviewed contact pairs. Store only the necessary internal
   account identifiers and permission metadata in the private schema; do not
   put real user IDs or evidence into GitHub. Review expiry and need to retain
   old records. Remove access when withdrawn. A player cannot add a pair.
5. In an authorized maintenance window, verify backups, all existing tester
   permissions, live active/waiting matches, reviewed deployment order and
   rollback plan before switching the gate on. The configuration change is
   deliberately separate from this patch and requires explicit approval.
6. Test synthetic denied and allowed paths in both Arena APIs, login and
   guest/online saves, active-room continuation and revocation. If an eligible
   tester lacks access, verify the review privately; never disable a protection
   in production merely to make a test pass.

## Technical release checklist

- This PR is separate from the name and blocking drafts. Re-test the combined
  latest main and apply the reviewed reporting/name/blocking changes first;
  blocking's SQL expects the original admission-lock fragment. This family
  patch preserves the blocking clauses and name projection wrappers, but the
  combined exact deployment order needs isolated integration tests.
- SQL is atomic, with exact source anchors, owner checks and shared admission
  locks for review/pair/config edits. Changing policy does not change an
  existing save or unrelated engine. All new tables have RLS enabled and no
  end-user grants. Keep scanborn_family and seeker_arena private in the Data API.
- Confirm DB owner, existing function definitions and role privileges match the
  reviewed code. Refuse drift. Do not run any production write as part of review.
- Pass all exact-head GitHub checks. Test disposable PostgreSQL with synthetic
  identities, including a concurrently revoked invite. Review guest/account
  browser paths and approved test devices. No production rollout has been done.
- Verify a rollback that preserves access-review records and real player data.
  Reverting the access gate can reopen social interactions, so require explicit
  operator approval and a safe containment plan, not an automatic rollback.
- The website, auth, parental process, incident response, all social features,
  privacy/terms, recovery and UK launch safety assessment still need the
  completed operator review. This is a design measure, not a finding of legal
  compliance or a determination of Online Safety Act scope.

## UK guidance informing the staged design (reviewed 24 December 2026)

- ICO Children's Code, age-appropriate application: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/3-age-appropriate-application/
- ICO Children's Code, default settings: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/7-default-settings/
- Ofcom, protection of children duties: https://www.ofcom.org.uk/online-safety/protecting-children/protection-of-children-duties-under-the-online-safety-act
