# Adult purchase eligibility · Phase 4B

**Review only.** The proposed provider is Yoti Digital ID. There is no provider account, key, database login, review date, automatic cleanup schedule or deployment in this change. Adult checks and real-money sales both default to off. Players can play for free without this check.

See the [Phase 4C cost, privacy and staging review](age-check-review.md) before registering for a provider service.

## What a player would see

In **Market → Seeker Tokens → Purchases → Age check**, a signed-in player can review what the check shares and choose whether to continue. Only an explicit agreement starts the hosted check in a separate tab. Players can cancel or return to the game to check progress. The return page discards URL parameters. It never updates the account.

The game requests an 18+ result with age estimation disabled. Scanborn does not ask for a birth date or an identity document. The provider gets a random attempt reference, separate from the player's account and login IDs. The server reads the result directly and checks the session, application, reference, deadline, method and threshold. It checks the active account and login again before accepting the result. Missing, unexpected or inconclusive evidence cannot grant approval.

An approval only records eligibility. The [checkout service](stripe-wallet.md) separately checks the account, sales switches, policy, remaining approval time, optional limits and order confirmation. Verified adults have no default spending cap. Renewing approval preserves personal limits. Age checks cannot create orders or change either token balance.

## Proposed settings for review

| Setting | Behaviour |
| --- | --- |
| Attempt | One per account for 15 minutes. Only the initiating login can retrieve the link from Scanborn or claim the result. Keep the link private. A signed-in owner can cancel from another session. |
| Repeat checks | Up to three starts per 24-hour window from the first start. A declined check pauses new checks for 24 hours. Neither rule limits purchases. |
| Approval | Up to 90 days, ending sooner if the age-policy review expires first. A new decision requires more than one hour of review time remaining. |
| Revocation | The owner-only `scanborn_payments.revoke_adult(uuid)` invalidates outstanding attempts and blocks automatic renewal. A late reply cannot override it. |

## Service and retention

- Keep JWT verification on for `scanborn-age-check`. It accepts only the configured game origin. The authenticated actions are `status`, `cancel` and `start` with explicit consent. No browser-supplied outcome, session ID or unauthenticated webhook is accepted.
- The runtime checks `SCANBORN_AGE_CHECKS`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SCANBORN_AGE_DATABASE_URL`, `SCANBORN_AGE_SDK_ID` and `SCANBORN_AGE_API_KEY`. It needs a separate restricted `scanborn_age` login with schema usage and execution of only `scanborn_payments.age_step(uuid,uuid,text,uuid,uuid)` in the private schema. Keep age, payment and administrative credentials isolated. The database review field `settings.age_reviewed_until` starts empty.
- The private `age_checks` table holds one row per checking account. It tracks status, time and attempt counts. Attempt, login and provider IDs are cleared when a check ends. Success removes the row and records the approval expiry in `purchase_grants`. The service does not persist provider responses, documents, dates of birth or hosted links.
- Arrange an owner-controlled schedule for `scanborn_payments.prune_age_checks()` before any pilot. It removes expired references and deletes rows last changed at least 24 hours ago. Without a schedule, abandoned records may remain until revisited or cleaned up manually. Local cancellation invalidates the attempt in Scanborn. Provider retention and deletion need separate review.
- To stop new checks, disable the age service and close its database review window. Previously granted approvals have their own expiry. Revoke affected accounts separately. To stop purchases, use the [payment shutdown procedure](stripe-wallet.md), including expiry of outstanding Stripe links. Closing age checks alone leaves existing links intact.

## Before a pilot

1. Review provider terms, cost, method assurance and handling of shared devices or accounts. A hosted result alone cannot establish who will use the account later. Agree on accessible alternatives, appeals, privacy information and a retention policy.
2. Review hosting, credential separation and access logs. Exclude hosted links, session IDs, query strings, tokens and raw provider responses from logs and analytics. The initial return request can reach infrastructure before the page clears its URL.
3. Rehearse in an isolated environment with approved provider test credentials and matching staging origins and return URLs. Check actual response fields, redirects, mobile handoff, expiry, cancellation, outages, age refusal, revocation, account switching and cleanup. Keep checkout disabled. The current adapter pins Scanborn's origin and rejects responses marked as test data. Use a separate test configuration with no path to production grants.
4. Obtain separate approval before deploying or enabling any feature. No payment or age-provider settings change when these tests run.

Run the [isolated test commands](stripe-wallet.md#isolated-verification). The age tests use simulated provider and authentication responses, a disposable PostgreSQL database and offline mobile browser checks. They do not verify provider onboarding or real-world identity assurance.

Provider references for review include [session creation](https://developers.yoti.com/age-verification/create-a-session), [Digital ID settings](https://developers.yoti.com/age-verification/digital-id), [results](https://developers.yoti.com/age-verification/results) and [notifications](https://developers.yoti.com/age-verification/notifications).
