# Guest-first public beta launch candidate — do not merge until approved
The operator accepted a guest-first public launch: new players use local guest saves, existing testers can sign in to their own accounts, and public account registration and wider online access are postponed. The release does not assume reviewed family-access controls are active. Existing physical gameplay results stand; automated checks still apply.

- Enabled scope: three story chapters, 50 Standard + 50 Rival battles, and repeat training. The existing display clamps preserve progress earned beyond those limits.
- Public play links explicitly enter guest mode. The account page disables new registration, retains existing sign-in, recovery, confirmation and save actions, and guards against a synthetic registration submission.
- The frontend restriction is not a security boundary. Before deployment the operator must pause Supabase Auth **Allow new users to sign up** and verify it is off, while leaving existing sign-in, email confirmation, password reset, anonymous sign-ins, session settings and redirect URLs unchanged. Existing client caches must not be able to register via the server.
- The public landing does not advertise wider online access, competitive rankings, purchases or behavioural advertising. Existing testers are not migrated to a new access policy. The pending family, blocking, shared-name, club/gift and legacy unranked SQL is deliberately excluded from this guest-first release.

## Observed preparation
- The production Supabase signup toggle was saved off and verified after reload on 24 December 2026; email authentication and confirmation remained enabled; anonymous sign-ins and manual linking remained disabled. No player records or database schema were modified.
- The operator approved the proposed privacy-retention and support rules. The notice records the individual operator, guest-only scope, privacy contact, proposed purpose/processing grounds, review-based retention, and rights. Provider transfer arrangements and the broader children's data-protection review remain incomplete; no claim of compliance is made.
- Hosting-suitability clarification has been drafted. Do not claim a GitHub Support response or change DNS/hosting without separate approval.

## Launch gates
1. Confirm this branch and main; finish all exact-head automated checks. No production SQL, save migration, restore or change to the tester cohort. Daily backups were observed; the independent encrypted backup and isolated recovery have not been confirmed and remain prerequisites to the later database safety rollout. This release does not perform a database migration.
2. Privately review the guest-first scope and existing tester access; verify server signup pause before public promotion. New guest players must not be promised cloud saves, social features or parent-assisted registration. Review appropriate privacy notice, terms, children's data protection, support and incident handling. Do not claim family controls that are not installed.
3. Password recovery remains an unresolved Supabase Auth issue for existing testers; the account and guide explain the limitation privately. Do not collect credentials, codes or recovery links, bypass authentication or suggest a replacement account.
4. Verify hosting suitability with GitHub given its Pages usage guidance; keep the domain, DNS, email delivery and Supabase redirects unchanged. 
5. Obtain exact merge approval, verify all checks pass, and confirm HTTPS Pages deployment before announcing wider guest play. Do not advertise account registration or the pending reviewed online controls.
