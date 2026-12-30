# Adult purchase eligibility

**Review only.** Epic Kids Web Services (KWS) is the first candidate for the UK shop. Didit remains the backup for a separate review. The earlier Yoti path remains for regression tests. There is no provider account, key, database login, review date, automatic cleanup schedule or deployment in this change. Adult checks and real-money sales both default to off. Players can play for free without this check.

See the [eligibility questions and enquiry draft](kws-eligibility.md) before contacting Epic. The [Phase 4C review](age-check-review.md) describes the earlier Yoti proposal.

## KWS rehearsal

The [offline harness](../tests/kws-gateway-db.mjs) joins the real shop, authenticated handler, [KWS adapter](../supabase/functions/_shared/kws-provider.mjs), restricted database roles and disposable PostgreSQL. It injects synthetic authentication, a local transport, test signatures and a simulated, independently confirmed ID-only policy. It cannot determine Scanborn's eligibility. No KWS route, live sender, account, email delivery or public webhook is enabled.

1. A signed-in player chooses **Market → Seeker Tokens → Purchases → Age check**. The UK notice explains which data leaves Scanborn. Only **Agree and email me** sends the KWS-specific agreement. The server accepts no player address, method, URL or decision from the browser. Free play stays open.
2. The server takes the address from the verified account. The [email request](https://dev.epicgames.com/docs/kids-web-services/age-verification-service/av-service-integration) contains the address, GB, English, the age context and a random reference. A 202 acknowledgement only means the mail request was accepted. The UI never receives an Epic URL. Repeated starts during a pending check send no additional email.
3. The [KWS webhook](https://dev.epicgames.com/docs/kids-web-services/age-verification-service/set-up/av-service-configure-webhook) authenticates the exact bytes, checks freshness, requires a product-specific event and an exact 18+ success, and checks ID policy separately. An authenticated callback alone cannot grant anything. A dedicated role can execute only `record_kws(uuid,text,text,timestamptz)`. No raw address, document, birth date, transaction ID or event body is saved in the payment schema. Short-lived hashes used for matching are still personal data.
4. **Check status** on the initiating login checks the current account, address binding, deadline, policy, revocation and matching evidence in a single transaction. Another session can cancel. A detected address change invalidates that attempt. Failed delivery and expiry require a fresh start. An inconclusive check remains unapproved. KWS documents a success event only, so the separate 24-hour decline pause cannot be inferred from silence.
5. A receipt stops matching after 16 minutes at the latest. Schedule and monitor `prune_age_checks()` to remove expired receipts and stale records before a pilot. Expiry alone does not delete them.

**Method assurance remains unresolved.** Epic's documented webhook carries the minimum age without the verification method. The code requires a separate trusted policy confirmation. Only the test harness supplies it. Never wire a constant success value into a running service. Confirm UK document and selfie matching, global coverage and previously verified AgeGraph users with Epic. If the configuration cannot guarantee this, keep the flow off.

The entry point accepts only an explicitly selected legacy `SCANBORN_AGE_PROVIDER=yoti` with its other switches and credentials. An unset value, `kws` or `didit` leaves it disabled. The database flag `kws_id_only` defaults to false. No login or privileges for either KWS role are provisioned here.

Before any connected KWS rehearsal, obtain Epic activation, review its terms, separate credentials and credential rotation, and use an independent test database with no path to game approvals. Confirm actual payloads, the operator test email allowlist, API limits, timed retries and handling of ambiguous mail responses. Test real mobile email handoff, accessibility and the use of shared accounts.

## When the age policy changes

The [policy migration](../supabase/migrations/20261230193000_age_policy.sql) gives each reviewed configuration a random ID. Changing `settings.kws_id_only` or `settings.age_reviewed_until` automatically rotates it. Switching back or restoring a deadline also creates a new ID. Existing approvals, checks and reservations without a matching ID are ineligible. The server also requires the provider on the approval to match the selected provider.

1. Before changing methods, pause checkout, expire outstanding Stripe links and stop dispatch and callback processing. A provider-side change or an environment variable alone cannot update the database. For a change within one provider, clear the age review deadline and complete the review again.
2. Require fresh consent and a new check. Old attempts, late callbacks, previously issued approvals and earlier reservations cannot unlock checkout. The age service, personal limit controls, price quotes, reservations and session binding all check the current policy. Revocations, decline pauses, attempt limits and personal spending preferences survive a switch.
3. Keep the verifier available to resolve previously bound payments, refunds and disputes. A policy change cannot cancel an already issued Stripe URL. Follow the [shutdown procedure](payment-incident-response.md) to confirm expiry or payment.

## Didit contingency

Keep Didit unconnected unless selected separately. Its [ID rules](https://docs.didit.me/core-technology/id-verification/overview) can check a minimum age from a document. Evaluate an explicit 18-year minimum for every accepted document, liveness and face matching. Review the [training preference](https://docs.didit.me/console/model-training-preference) and [deletion of both profiles and sessions](https://docs.didit.me/console/data-retention). Require fresh notice and consent. Never transfer a KWS attempt, email or refusal automatically to another provider.

## Earlier Digital ID rehearsal

In **Market → Seeker Tokens → Purchases → Age check**, a signed-in player can review what the check shares and choose whether to continue. Only an explicit agreement starts the hosted check in a separate tab. Players can cancel or return to the game to check progress. The return page discards URL parameters. It never updates the account.

The game requests an 18+ result with age estimation disabled. Scanborn does not ask for a birth date or an identity document. The provider gets a random attempt reference, separate from the player's account and login IDs. The server reads the result directly and checks the session, application, reference, deadline, method and threshold. It checks the active account and login again before accepting the result. Missing, unexpected or inconclusive evidence cannot grant approval.

An approval only records eligibility. The [checkout service](stripe-wallet.md) separately checks the account, sales switches, policy, remaining approval time, optional limits and order confirmation. Verified adults have no default spending cap. Renewing approval preserves personal limits. Age checks cannot create orders or change either token balance.

## Proposed settings for review

| Setting | Behaviour |
| --- | --- |
| Attempt | One per account for 15 minutes. Only the initiating login can claim the result. KWS delivers its own email link. Keep the link private. A signed-in owner can cancel from another session. |
| Repeat checks | Up to three starts per 24-hour window from the first start. An explicit provider decline pauses new checks for 24 hours. Neither rule limits purchases. |
| Approval | Up to 90 days. New and existing approvals require more than one hour remaining in the same age-policy review. A checkout quote also requires more than 45 minutes left on the buyer's approval. |
| Revocation | The owner-only `scanborn_payments.revoke_adult(uuid)` invalidates outstanding attempts and blocks automatic renewal. A late reply cannot override it. |

## Service and retention

- Keep JWT verification on for `scanborn-age-check`. It accepts only the configured game origin. The authenticated actions are `status`, `cancel` and `start` with explicit consent. No browser-supplied outcome, session ID or unauthenticated webhook is accepted.
- The legacy runtime checks `SCANBORN_AGE_PROVIDER`, `SCANBORN_AGE_CHECKS`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SCANBORN_AGE_DATABASE_URL`, `SCANBORN_AGE_SDK_ID` and `SCANBORN_AGE_API_KEY`. It needs a separate restricted `scanborn_age` login with schema usage and execution of only `scanborn_payments.age_step(uuid,uuid,text,uuid,uuid)` in the private schema. Keep age, payment and administrative credentials isolated. The database review field `settings.age_reviewed_until` starts empty.
- The private `age_checks` table holds one row per checking account. It tracks the policy ID, status, time and attempt counts. Attempt, login and provider session IDs are cleared when a check ends. Success removes the row and records the policy ID, provider name and approval expiry in `purchase_grants`. The service does not persist provider responses, documents, dates of birth or hosted links.
- Rehearse [age record cleanup](age-retention.md) on disposable data. Arrange an owner-controlled schedule for `scanborn_payments.prune_age_checks()` before any pilot. It removes expired references and deletes rows last changed at least 24 hours ago. Without a schedule, abandoned records may remain until revisited or cleaned up manually. Local cancellation invalidates the attempt in Scanborn. Provider retention and deletion need separate review.
- To stop new checks, disable the age service and close its database review window. Closing the window invalidates approvals. Use the separate revocation procedure to prevent a specific account from renewing.

## Before a pilot

1. Review provider terms, cost, method assurance and handling of shared devices or accounts. A hosted result alone cannot establish who will use the account later. Agree on accessible alternatives, appeals, privacy information and a retention policy.
2. Review hosting, credential separation and access logs. Exclude hosted links, session IDs, query strings, tokens and raw provider responses from logs and analytics. The initial return request can reach infrastructure before the page clears its URL.
3. Rehearse in an isolated environment with approved provider test credentials and matching staging origins and return URLs. Check actual response fields, redirects, mobile handoff, expiry, cancellation, outages, age refusal, revocation, account switching and cleanup. Keep checkout disabled. The current adapter pins Scanborn's origin and rejects responses marked as test data. Use a separate test configuration with no path to production grants.
4. Obtain separate approval before deploying or enabling any feature. No payment or age-provider settings change when these tests run.

Run the [isolated test commands](stripe-wallet.md#isolated-verification). The age tests use simulated provider and authentication responses, a disposable PostgreSQL database and offline mobile browser checks. They do not verify provider onboarding or real-world identity assurance.

Provider references for review include [session creation](https://developers.yoti.com/age-verification/create-a-session), [Digital ID settings](https://developers.yoti.com/age-verification/digital-id), [results](https://developers.yoti.com/age-verification/results) and [notifications](https://developers.yoti.com/age-verification/notifications).
