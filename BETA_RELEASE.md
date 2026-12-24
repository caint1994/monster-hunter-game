# Phase 7F — Public beta readiness

The existing game remains at the root URL. Share the lightweight `beta.html` landing page, which includes an optional silent trailer and direct game entry. No account or save migration, gameplay/economy changes, automatic tracking, paid service or new database are introduced. Feedback is generated locally, optionally with coarse browser/screen categories and a manually selected load-time estimate. Only the player can choose to copy and post it publicly on GitHub. Never request private account details in GitHub issues.

## Release gate

- [ ] Run all expected GitHub checks on the same release commit and resolve failures.
- [ ] Confirm landing layout, poster, trailer playback, guide links, small-screen report preview, and no automatic feedback data transmission.
- [ ] Test a real iPhone Safari guest first hunt, camera permission/photo scan, first battle and persistent verified-account session. Verify an existing save using an authorised test account (do not use real player records).
- [ ] Confirm the private support/privacy contact, operator identity, processing purposes/legal bases, recipients/international transfers, retention/deletion process, and player rights information for the complete privacy notice. Review the current service configuration and age/audience policies before broad promotion.
- [ ] Confirm beta status and expected limitations, then obtain release approval. Check the deployed pages and existing game entry before sharing promotional links.
- [ ] Monitor voluntary public issues for non-sensitive reports and remove or escalate accidentally posted private content. Prioritise save-loss, account/security and scanner blockers.

The current website notice is intentionally provisional where operator details are not yet confirmed. It is not a completed legal compliance review. No public announcement is performed by this change.

Regenerate the optional promotional media with `python tools/generate_beta_media.py` (Pillow, DejaVu fonts, ffmpeg). Source art is reused unchanged.


## Family safety — pre-launch gate

Scanborn is intended for all ages and is currently an independently operated project, not a registered company. Treat children as a likely audience. The first guidance update provides plain-language safety advice and a private email reporting route; it does not itself enforce age restrictions, parental consent, moderation, blocking or legal compliance. The proposed private report queue adds category-only reports for verified accounts, with operator review; it must not be activated until the approved database rollout, isolated test and monitoring procedure are confirmed. See `docs/player-safety.md`.

- [ ] Confirm the responsible individual/operator's publishable identity and contact route, actual processing, lawful bases, service providers (including transactional email), transfer safeguards, retention and verified rights/deletion procedures. Do not put a private home address in the repository without confirming what is necessary.
- [ ] Complete a child-focused data protection impact assessment and suitable age/privacy approach. Review UK Children's Code and applicable online safety obligations, and assess additional children's privacy rules before promoting in other countries.
- [ ] Decide how younger players can use accounts and online features safely, including any necessary parental authorisation and age assurance. Review high-privacy defaults for all players. Do not collect date of birth or add age checks without a documented need and reviewed design.
- [ ] Audit and implement effective safeguards for player and club names, friend invitations, online matchmaking and private reports; verify moderation, appropriate blocking/restriction and escalation with synthetic accounts. Do not claim that email guidance alone provides these controls.
- [ ] Keep monetisation, behavioural advertising and unnecessary tracking out of the beta. Review current network/data flows and protect existing saves. Keep competitive ratings/rewards and public launch disabled until separately approved.
- [ ] Confirm the private reporting inbox is actively monitored and define a safe acknowledgement, investigation, action and retention process. Avoid publishing any report details. Test family guidance and reporting links on phones.

## Custom domain and transactional email — separate launch gate

The tester preview now has the custom address `https://scanbornmonsters.com/`.
The original GitHub Pages URL was `https://caint1994.github.io/monster-hunter-game/`.
Domain connection does not open the public beta. Keep the legacy callback authorised
and do not rely on the old Pages URL as an independent guest-save recovery route;
GitHub Pages may redirect it to the custom domain.

- Verify domain ownership, registrar activation, hosting, DNS and HTTPS before
  adding the public domain to any authentication configuration. Do not publish
  DNS credentials or SMTP keys. Do not redirect the existing game origin until
  all tester saves are safely synced or exported and a rollback route is tested.
- In the existing Supabase project (not a new database), retain the exact
  existing GitHub callback and add only the verified public callback,
  `https://scanbornmonsters.com/account.html`. Verify the site URL and any other
  legitimate existing callback paths; do not replace the existing allowlist
  or enable wildcard production redirects. Confirm the authentication email
  templates use the supplied callback correctly.
- Verify the intended Resend sending domain `mail.scanbornmonsters.com` using
  only the DNS records displayed in the authenticated Resend dashboard. Enable
  custom SMTP using a restricted sending credential stored in server-side
  Supabase settings, not the repository. Keep email confirmation required and
  preserve server-side rate limits. Verify SPF and DKIM and review DMARC.
- Browser storage and sign-in state are scoped to the web origin. A new domain
  does not inherit the existing site's localStorage, sessions or pending save
  writes. Before any move, have testers confirm synchronisation, export a
  recovery backup if available, and retain the old origin for guest recovery.
  Use the same authorised test account on the new origin and verify restored
  collection, inventory, progression and a subsequent save/reload. Never
  automatically copy credentials, modify existing save data, or delete saves.
- Test registration, confirmation link, resend (including rate-limit handling),
  password recovery, persistent login and a real iPhone Safari session on both
  intended origins. Confirm links arrive at an authorised test mailbox and
  return to the originating site. Do not claim delivery from mock tests.
- Only after explicit approval and all launch checks pass may the public beta
  content limits be activated and the launch announced. If the old hosting route would
  automatically redirect to the new domain, keep the rollout on hold until
  an independent recovery route is confirmed.

## Independent save backup — pre-launch gate

- The private save-protection CI workflow rehearses a PostgreSQL custom-format
  dump and restore with two synthetic accounts in a disposable test service.
  It compares the restored account IDs, saves, revisions, timestamps and
  private history and checks restored RLS, grants and trigger behaviour. It
  never connects to the live database or uploads a dump. A passing rehearsal
  is **not** evidence of an independent production backup or a full Supabase
  project recovery.
- Before launch, the operator must separately confirm available Supabase
  backups and take an independent encrypted export using a trusted machine,
  approved private storage and the current Supabase backup/restore procedure.
  Keep database credentials and exports out of GitHub, chat, public storage,
  and CI artifacts. Confirm the export covers all required schemas, account
  links, saves and authoritative reward/encounter ledgers; document any
  provider-managed components requiring separate recovery.
- Verify the backup date, integrity and a restore into an isolated,
  access-controlled environment using separate credentials. Check accounts,
  save revisions, permissions and consistency with authoritative ledgers.
  Never restore over the live database or enable email delivery from a
  recovery environment. Obtain explicit authorisation for any live recovery.
- Treat confirmed independent backup and recovery verification as a launch
  gate; on the free tier do not assume automatic retained backups are available.


## Final tester pass before public promotion

Run these checks using authorised test accounts, synthetic gameplay where possible, and non-sensitive notes. Mark a check complete only after observing the expected result; passing CI alone is not a real-device test. Keep the public landing page in tester-preview mode until release approval.

| Check | Expected result |
| --- | --- |
| New verified account | Confirmation arrives; starter is granted exactly once; reload preserves collection. |
| Account recovery | Latest reset code verifies, password updates, new password signs in, and existing collection and save progress remain intact. |
| Existing player on custom domain | Sign in and compare previously recorded collection, inventory, story/arena progress and subsequent save/reload. |
| Guest save and recovery | Export a backup privately; test recovery using disposable guest data, without clearing a real player's browser storage. |
| iPhone Safari scanner | Built-in starter, camera/photo paths, repeat barcode cooldown and encounters behave as intended. |
| Beta campaign | Test three story chapters, 50 Standard and 50 Rival matches in the release configuration; locked content preserves existing progress. |
| Online battles | Complete Casual Friend/Online and Competitive Friend/Online tests; competitive rating and rewards stay disabled for beta. |
| Feedback and support | Build a synthetic report on mobile, verify no automatic transmission, and confirm the private support inbox is monitored. |
| Private backup and restore | Independently verify encrypted production backup and isolated restore before release. |
| Privacy and release | Finalise the operator notice and age/audience policy; confirm HTTPS, email and all expected CI checks; obtain explicit launch approval. |

Record pass/fail, device/browser and non-sensitive observations. Do not put account emails, recovery tokens, private save exports or production diagnostics in public issues. Any loss of account access or progress blocks public launch.
