# Test Stripe Checkout with the verified wallet

**Review only. Keep sales off.** The [local tester](../tests/verified-sandbox/start.mjs) creates a new synthetic adult and an empty Seeker Token ledger each time. It accepts no game login, existing database URL or externally supplied buyer. The [earlier test shop](stripe-sandbox.md) keeps its own balance. No test credits transfer between these systems or to the playable game.

## Offline verification

Use the repository root or the extracted tester directory. Install the pinned test dependencies with Node 22 as an ordinary local user. The bundled headless Chromium checks are tested on Linux. On Windows use a Linux environment such as WSL2 for these automated browser checks. The manual rehearsal below uses your normal browser.

```sh
npm ci --prefix tests/gifting
node --test tests/verified-sandbox/integration.mjs
node --test tests/verified-sandbox/browser.test.mjs
```

The first command after installation drives a real loopback server, the checkout and verifier handlers, the game migrations and a disposable PostgreSQL instance. Chromium visits the local page. The hosted payment page and all Stripe API replies are simulated. The second test exercises the narrow-screen controls and interrupted orders with a simulated server. Neither test needs or reads provider keys. The regular database and account jobs run these checks too.

## Optional Stripe-hosted sandbox rehearsal

Install the dependencies above first. Use a dedicated [Stripe sandbox](https://docs.stripe.com/testing) with test data only. This run contacts Stripe. No Supabase deployment, existing developer account in the game or change to site settings is needed.

1. In that sandbox, create two different restricted test keys. The issuer needs Checkout Session create, read and expire access including inline prices and reading expanded payment intents. The verifier reads Checkout Sessions, payment intents, charges, refunds, disputes and reviews. Give it no write access. Use test credentials from the same account throughout.
2. In a private terminal with the [Stripe CLI](https://docs.stripe.com/webhooks) connected to that sandbox, start the listener below. Leave it running. Use its signing secret for this run. No internet-facing tunnel is needed.

   ```sh
   stripe listen --all-snapshot --forward-to http://127.0.0.1:4243/webhook
   ```

3. In a second private terminal run `node tests/verified-sandbox/start.mjs --stripe-test`. At the three hidden prompts enter the issuer key, verifier key and listener signing secret one at a time. Keep them out of shell history, project files, screenshots, chat, browser storage and CI. Alternatively supply all three using a local secret manager before startup. Partial configuration stops the run.

   | Environment variable | Required value |
   | --- | --- |
   | `SCANBORN_SANDBOX_ISSUER_KEY` | Restricted issuer key starting with `rk_test_` |
   | `SCANBORN_SANDBOX_VERIFIER_KEY` | Separate restricted verifier key starting with `rk_test_` |
   | `SCANBORN_SANDBOX_WEBHOOK_SECRET` | Current listener secret starting with `whsec_` |

4. Open the temporary link on the same computer. It gives access to this test wallet only. Keep the link private. The page removes the fragment and keeps the tester token in that tab. The synthetic approval exercises the database age-check procedure without contacting an identity provider.
5. Use only Stripe test cards and synthetic contact details. Check the sandbox indicator before entering test values. Keep the process running through the final reconciliation.

| Exercise | Expected result |
| --- | --- |
| Pay once for each pack | 100, 550, 1,200, 2,600 and 7,000 ST total 11,450 ST for £85.95 in test payments. |
| Review your offer | Save the UK-02 draft with the price and pack. Check both choices start unticked. Back out without a payment, then choose the pack again. |
| Check your local inbox | Open **View receipt** and refresh if needed. Each verified order gets one original copy, even after a repeated event. Save the confirmation. Check it against the offer and both agreed choices. No real email is sent. |
| Return before the webhook arrives | The wallet remains unchanged until independent verification. A return link proves nothing. |
| Decline, interrupt or complete a 3D Secure challenge | No delivery without a complete payment and matching captured charge. Resume an unpaid session with fresh consent. |
| Miss a notification | **Recheck with Stripe** retrieves the actual sandbox records for bound orders, including settled orders. One failed lookup flags an incomplete recheck while later pages still run. Repeat it and check that no balance changes twice. |
| Review the 550 ST order and refund it in the Stripe sandbox using the steps below | After starting with all five packs, 10,900 ST remain. Replaying the event leaves that balance unchanged. |
| Cancel an open order | Verify the expired state via webhook or recheck. No tokens arrive. |

## Review a test request

1. On the 550 ST receipt, select a request, choose **Review request**, then send it. To test a cancellation choose **I want to cancel this order**. No explanation is needed. Save the request receipt and note the full test order ID. No ST or money move on submission.
2. In the private terminal running the wallet, type `review ORDER-ID`, replacing `ORDER-ID` with that UUID. Refresh the receipt and check **Under review**. Try `close ORDER-ID` before a refund. It must leave the case open.
3. Only inside the dedicated Stripe sandbox, verify the £4.99 test payment and matching order metadata. Simulate a full refund there. The wallet terminal cannot issue refunds. A pending or partial refund cannot close the test case.
4. Allow the signed notification to arrive or use **Recheck with Stripe**. Check that the pack is refunded and only 550 ST were removed. Type `close ORDER-ID` in the wallet terminal. Refresh the receipt to see **Case closed**. Check the original confirmation and request receipt are unchanged. Recheck and confirm there is no second adjustment.

Cancel unpaid sessions or let them expire before closing. Stop both processes with Ctrl+C and remove the temporary secrets. A restart discards the previous local wallet. Stripe retains its own sandbox records. Finish testing one run before starting another. Events for discarded orders cannot credit a new wallet.

## Boundaries

- The local server binds to 127.0.0.1 only. Browser actions require the exact local origin and a random session token. The separate webhook checks the timestamp and signature over the original bytes. It never takes a target account from the request.
- Distinct constructors enforce test keys, test session IDs, false live-mode flags, a separate purpose and separate idempotency keys. The verifier checks payment details again with Stripe before applying any change. A review or dispute can hold tokens.
- The [database helper](../tests/verified-sandbox/database.mjs) verifies its new local cluster and the empty schema before installing a test-only session constraint. The issuer, verifier, buyer, receipt worker and support reviewer have separate logins. The worker delivers only to an in-memory inbox for the synthetic buyer. The private terminal is the only support interface. No runtime login owns the database. The production schema retains its live-only constraint. No public route can choose modes.
- The [age policy](adult-verification.md#when-the-age-policy-changes) applies to reservations and link creation in both environments. Before a provider change, pause checkout and expire outstanding hosted links. A database policy change cannot withdraw a URL already issued by Stripe.
- A successful offline rehearsal does not confirm account permissions, provider eligibility, real authentication, physical iPhone behaviour, email delivery or a release decision. UK-02 uses placeholders for legal details and proposes contract acceptance on verification and issue of the order copy. Human review within 24 hours of a delayed payment needs an operational rota before launch.
