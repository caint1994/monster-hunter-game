# Scanborn integrated beta safety review — not a release

This branch combines five previously independent review drafts against main `cc89830f420e43beac246b2919e34c512ed69b3b`. It does not merge any original pull request, deploy SQL, change existing players or activate public access.

| Source draft | Exact head used |
| --- | --- |
| #178 | `a489702a8bf0c66b00cadc2b2fde67ca7a33b7e3` |
| #179 | `5f15470bfd619ba96c2fd451848d55d9b6129b13` |
| #180 | `e40a073af4833019b2449a22f4dd67847e9c8633` |
| #181 | `b8edc2b1fc0484a3909d1d7b9fe0039ea9141d9d` |
| #182 | `6bfb84e7493c9834e3787f99620786216386a28e` |

## Combined decisions

- Both original name-format checks and new restricted club UI clearing/leave controls are retained. Shared names are checked at server boundaries once installed. Display names not meeting the rules are masked; stored saves are untouched.
- Arena- and club-origin blocks share one private directed relation and block-list capacity. They prevent future pairing, club sharing and new gifts, while maintaining the ability to leave an existing club. The source-specific management pages explain that removing your block does not revoke another account's block.
- Family review remains disabled by default. When separately activated, admission requires approved known contacts for friend Arena and club groups, separate reviewed adult queue access, and pauses new developer gifts. Existing rewards and save claims remain in place. Generic club activity actor labels do not identify departed members. Confirm those club and gifting decisions with Cain before rollout.
- Private reporting already operates separately; the integration does not add new real reports or enrol real accounts. Guest access is preserved; no DOB, age attestation, parental authorisation mechanism, automatic moderator, new tracking or age verification is implemented. Public beta, paid features and ranking remain disabled.
- The existing policy pages describe upcoming safety features rather than pretending they are live. Formal privacy notice and terms remain review-only drafts; they are not replacement live pages.

## Test and deployment gates

1. Run the entire GitHub suite on this exact combined head, including isolated database installs, browser failure/refresh behavior, synthetic gift redemption, save snapshots, name filters, both Arena formats and legacy RPCs. A successful test-only workflow is not authority to release. If there is any failed, missing, skipped or pending expected check, do not merge.
2. Confirm the production database's backup and recovery procedure (daily backup observed previously, independent encrypted export and isolated recovery not confirmed), password recovery, and a support/incident rehearsal. Confirm privacy/legal assessment, actual policy/age process and user-facing copy against deployed functionality.
3. Obtain explicit operator approval on exact integration contents and rollout sequence. Do not merge original overlapping draft branches individually after integration. Keep them open for provenance pending decision; close as superseded only after approved integrated merge, if requested.
4. Review production RPC definitions/owners/grants and private schemas, then apply the additive server patches in dependency order: existing reporting (already installed), shared name screening, player blocking, family Arena admission, club/gift restrictions. Prefer a planned compatible UI-first deployment (new club sentinel can be safely handled); during UI-only interval controls report unavailable and restricted claims are described as staged. Any production rollout requires separate explicit permission and fresh checks. Review rollback/containment; never restore over live saves to test.
5. Verify actual HTTPS site, existing login/save, safe names, private reporting, both block origins, club leave/rejoin, existing gifts, synthetic account flow and old clients. Review real tester cohort with the operator before activating the family switch. Do not turn on child account access, stranger queues, public beta or competitive rating as part of this PR.

No real player records are needed for CI. If a test uses a database, it must be disposable/local and synthetic only. 
