# Seeker Token checkout in Stripe test mode

Only verified, allowlisted testers can start Checkout or see a test wallet. The public shop stays on **Sales off**. Test tokens have no spending path and never appear in the in-game wallet. This feature has no live mode.

| Test pack | Test price |
|---|---:|
| 100 ST | £0.99 |
| 550 ST | £4.99 |
| 1,200 ST | £9.99 |
| 2,600 ST | £19.99 |
| 7,000 ST | £49.99 |

## Set up a private test

1. After the PR checks pass, apply `supabase/migrations/20261229180000_stripe_sandbox.sql` once. Deploy `supabase/functions/scanborn-stripe-test` with gateway JWT verification disabled for this function only. The browser route verifies the bearer with Supabase Auth and the webhook verifies the Stripe signature on the original body. Keep the default gateway settings for other functions.
2. In the [Stripe Dashboard](https://dashboard.stripe.com/), switch to a sandbox or test mode. Under Workbench → Webhooks create an event destination for **Your account**. Use snapshot events. Enter your Supabase project URL followed by `/functions/v1/scanborn-stripe-test/webhook`. Select the five events below.
3. In the same project's [Edge Function Secrets](https://supabase.com/dashboard/project/_/functions/secrets), add the three settings below. Keep credentials in the dashboards. Never put them in code, PRs, screenshots, browser storage, or chat. The project provides the Supabase server credentials automatically.
4. After deployment, sign in to Scanborn with your verified tester account, then visit [Test checkout](https://scanbornmonsters.com/sandbox/checkout) in the same browser. Pages preview hosts cannot start checkout. Use test card numbers only.

| Secret name | Value |
|---|---|
| `SCANBORN_STRIPE_TEST_KEY` | Server API key from that sandbox beginning with `sk_test_` or a suitably scoped `rk_test_` key with Checkout Session read and write access, including inline pricing |
| `SCANBORN_STRIPE_TEST_WEBHOOK_SECRET` | The `whsec_` signing secret for that exact Dashboard destination |
| `SCANBORN_STRIPE_TESTERS` | Verified user UID from Supabase Authentication → Users. Separate multiple approved tester UUIDs with commas. |

Subscribe to `checkout.session.completed`, `checkout.session.expired`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` and `payment_intent.payment_failed`. Cards are the only payment method offered. Checkout uses inline GBP prices so there are no live products or preconfigured price IDs to select.

## Verify before declaring Stripe connected

Record the starting sandbox and game balances. Use any future expiry and any three-digit CVC with the following [Stripe test cards](https://docs.stripe.com/testing).

| Check | Expected result |
|---|---|
| Complete each pack once with `4242 4242 4242 4242` | Each receipt adds the listed amount. Together the five add 11,450 sandbox ST. |
| Close the browser after a successful test and inspect the webhook delivery in Stripe | A 2xx response and one paid order even without a redirect. Open the plain checkout URL to check the balance. |
| Try `4000 0000 0000 0002` | Stripe declines. No credit. An open Checkout can still accept a new attempt. |
| Use the return link on an unpaid Checkout | The sandbox asks Stripe to expire the session. No credit. Simply closing a tab can leave an unpaid order pending until expiry. |
| Resend a completed event twice from Workbench and refresh the return page | The balance and paid receipt count stay unchanged. |
| Sign out or use an account outside the allowlist | No test pack buttons or account history. |

Confirm that the playable balance and saved game are unchanged. A Stripe-generated sample event has no bound Scanborn order and grants nothing. Use a real **sandbox** Checkout Session for the delivery check. Keep live payments disabled.

## How it works

The browser supplies an order UUID and pack ID. The function derives the owner from Auth, reserves the order in PostgreSQL, and uses the order for Stripe idempotency. It binds the unique test session before exposing the URL. A signed event or an authenticated order refresh retrieves the Session from Stripe and checks test mode, the order, pack, currency, amount and payment state. Only a complete, paid session can award tokens. The database checks the bound order and counts each paid row once. Duplicate deliveries, retries and stale declines cannot increase the balance twice or undo payment. Test IDs survive account deletion without an owner to prevent reuse.

## Operations

- Remove the tester list to stop browser access. Signed deliveries for existing orders can still settle. Remove the test API key as well to stop all processing and disable the Stripe destination to avoid retries.
- If a test stays pending, inspect the event delivery in Stripe and check the key, signing secret, event selection and URL. Resend the event after correcting the settings. Never add gameplay tokens to compensate for a sandbox failure.
- Run `node --test tests/stripe-sandbox.test.mjs` for simulated Stripe and Auth traffic. For the full local integration suites use Node 22, `npm ci --prefix tests/gifting`, `node tests/account-flow-browser.mjs` and `node --test tests/developer-gifting-db.test.mjs`. Browser requests are intercepted and the database tests use a disposable PostgreSQL cluster.
- References include [Stripe Checkout fulfilment](https://docs.stripe.com/checkout/fulfillment), [webhook verification](https://docs.stripe.com/webhooks), [Checkout expiry](https://docs.stripe.com/api/checkout/sessions/expire) and [Supabase secrets](https://supabase.com/docs/guides/functions/secrets).
