# Seeker Token purchases · Phase 4C review

**Decision on 30 December 2026 — keep sales and real age checks disabled.** The offline rehearsal exercises the game and server code together. A commercial agreement, privacy review and provider-connected rehearsal remain open. The 18+ purchase rule, 90-day maximum approval and limits on starting checks are Scanborn proposals. Free play stays available.

The [Phase 4D rehearsal](adult-verification.md) prioritises Epic KWS, with Didit as a backup. The pricing and draft below cover the original Yoti option.

## Cost before signup

The proposed integration requests Digital ID alone, with age estimation off. Yoti's published free offer refers to using Digital ID alongside other services. Standalone pricing for this configuration remains unconfirmed. Get a written quote before opening a Hub account. The [organisation terms](https://www.yoti.com/terms/age-verification/organisations/) dated 22 September 2026 explain that signing up without an order form can itself create a contract.

| Item | What to confirm in writing |
| --- | --- |
| Setup and assistance | Section 6.4 lists a default £250 setup fee. Integration support, if used, has a £750 minimum. Request explicit waivers or exclusions where agreed. |
| Digital ID check | Sections 6.1–6.2 describe transaction prices excluding VAT and billing when an attribute is returned. Ask about negative results, abandoned attempts, repeated checks, usage tiers, minimum invoices and sandbox fees. |
| Renewal | Section 7.1 describes a year with automatic annual renewal and at least 30 days' written notice. Check the pilot term and cancellation route. |
| Provider selection | Compare cost per paying account, supported devices, accessible alternatives and account sharing. Review branding, promotional rights and external-link permission under section 9. |

For illustration, a £250 setup fee alone works out to £2.50 each across 100 initial buyers or £0.25 each across 1,000. The smallest pack is £0.99. Add checks for people who never pay, renewals, tax and processing costs before assessing margins.

### Draft enquiry for the owner

> We are evaluating an optional 18+ check for UK players buying digital currency in a free browser game. Can you quote for Digital ID alone with document-backed age and estimation disabled, at 100 and 1,000 checks a month? Please itemise setup, minimums, VAT, negative results, retries, repeat checks, support and renewal. Can we test the exact method with synthetic results before any paid commitment? Please confirm account-level reuse for up to 90 days, the information returned to us, deletion procedures after we discard session identifiers, retention and processing locations, accessibility options and the process for disputed results.

## Privacy and player support

- The game shows the purpose, free-play option and **Privacy and help** before agreement. The help panel links to private Scanborn support without sending any account or session details. A refused player can still access help. Support should ask for a description and approximate time only. Never request identity documents, selfies, passwords or verification links by email.
- The [proposed flow](adult-verification.md) sends an opaque reference. Treat it and linked results as personal data. Yoti Digital ID setup may use a document and selfie. Scanborn requests a threshold result. An age check does not establish who controls a shared account or who pays later.
- The 15-minute check, the account's approval period and data retention are separate. A successful check removes temporary IDs. An owner-run cleanup must remove stale references and inactive rows. Expiry alone does not delete approval, revocation or limit information. Set a justified retention period and test deletion without resetting limits or lifting revocations.
- Yoti's notice describes six months for check results unless removed earlier, with possible legal exceptions. Its app and service may keep different records. Agree how to honour deletion requests after temporary references are gone. Review processing roles, subprocessors, transfers, access controls and redaction of URLs from hosting and analytics logs.
- Before a pilot, document the lawful basis separately from the player's choice to proceed. Complete the children's privacy impact assessment, obtain accuracy evidence, test accessibility, and agree on alternative checks and a human review process. Update the public privacy notice for the final provider, payment processing, retention and rights before collecting real data. The in-game guidance is only part of this work.

## Repeatable isolated rehearsal

Run the [isolated verification commands](stripe-wallet.md#isolated-verification). The [mobile rehearsal](../tests/adult-checkout-staging.mjs) runs inside the disposable PostgreSQL suite. It uses a 320-pixel Chromium viewport, the game shop and cloud transport, separate service roles and signed synthetic webhook requests. Browser requests stay local. Simulated Auth, Yoti and Stripe responses replace all external accounts. Only the disposable fixture temporarily accepts orders.

| Step | Expected result |
| --- | --- |
| Start with an existing test order | Sandbox 550 ST, game 0 ST |
| Approve one account and decline another | Neither can buy while sales are closed. The declined account stays blocked when the fixture opens. |
| Set an optional £85.95 daily limit, decline a card and cancel | 0 ST. Verified expiry releases the reservation. |
| Confirm each pack twice and deliver each signed event twice concurrently | Five paid orders. Game balances reach 100, 650, 1,850, 4,450 and 11,450 ST. |
| Try an extra purchase and revoke approval during confirmation | The personal limit blocks the extra purchase. Revocation prevents checkout and hides the buttons. |
| Pause issuance and partially refund the 550 ST order by £0.99 | 11,341 ST |
| Dispute the remaining £4, win and refund the rest | 10,900 → 11,341 → 10,900 ST. The sandbox still holds 550 ST. |

This scenario tests an optional player setting. The separate uncapped case runs without a default purchase limit. Other database tests cover missing webhook recovery, pending approvals and stale sessions.

## External rehearsal still needed

Yoti's sandbox requires a verified organisation and separate OAuth credentials. Its responses can resemble production results. Use a separate test service, isolated database and test origins. Never switch the production adapter to accept a sandbox result or use a real player to test. Keep keys out of chat, source files, test logs and the browser.

After commercial and privacy review, verify the actual Digital ID threshold fields, return URLs, mobile handoff, denial and deletion in the provider sandbox. Validate Stripe test checkout and webhook delivery independently from production credentials and balances. Rehearse recovery and the [shutdown procedure](stripe-wallet.md) before requesting a separate release decision.

## Sources reviewed

- Yoti [free offer](https://www.yoti.com/blog/free-digital-id-age-checks/), [Digital ID settings](https://developers.yoti.com/age-verification/digital-id), [app setup](https://www.yoti.com/blog/how-can-i-use-my-digital-id-to-prove-my-age/) and [privacy notice](https://www.yoti.com/privacy/age-verification/).
- Yoti [sandbox integration](https://developers.yoti.com/age-verification/sandbox-integration-guide) and [example results](https://developers.yoti.com/age-verification/sandbox-results).
- ICO [age assurance guidance](https://ico.org.uk/about-the-ico/what-we-do/information-commissions-opinions/age-assurance-for-the-children-s-code/6-expectations-for-age-assurance-and-data-protection-compliance/) and [children's privacy impact assessments](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/2-data-protection-impact-assessments/).
