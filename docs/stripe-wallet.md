# Seeker Token wallet fulfilment · Phases 3A–3E

Real-money sales stay disabled. This change contains no live checkout creator, live payment endpoint, production secrets or shop switch. The migration starts with orders closed. Only the disposable database test creates a caller and opens orders. The existing Stripe test function and its test balance stay separate. There is no sandbox import or conversion.

## Contract for a future trusted server

The private module `supabase/functions/_shared/stripe-wallet.mjs` separates two responsibilities. Both services use a Stripe SDK client for the same account. Give each its own restricted PostgreSQL login and keep all server credentials outside the browser.

- `createCheckoutIssuer({db,stripe})` needs only `reserve` and the seven-argument `bind_session`. It has no credit function or signing secret.
- `createWalletBridge({db,stripe,signingSecret})` needs only `order_state`, `recovery_page`, `requested_page`, `mark_expired` and `reconcile_checked`. The database trusts this private service to verify Stripe. It cannot reserve or bind orders.
- Neither role can grant approval, change limits, call `settle`, access tables directly or write to the wallet. Only the disposable database suite creates these roles.

1. Authenticate the player on the server. Call `reserve(buyer, order, pack)` with the verified account ID, a stable server-generated order UUID and a pack ID. The database checks the account and fixes the GBP price in pence. Reuse any bound session. A future creator must use the same idempotency key and parameters on every retry of an order.
2. For a new session, set `client_reference_id` to the returned `orderId` and copy the returned `metadata` to both the Checkout Session and its PaymentIntent. This includes `purpose=scanborn_st_wallet`, `order_id` and `pack_id`. Use the returned `payment_method_options` to request automatic 3D Secure. Present the server quote for confirmation. Call `bind(buyer, order, sessionId, confirmation)` before releasing any new or resumed hosted URL. It retrieves the open session and binds the exact amount, order, pack and session to the buyer.
3. Send the original raw bytes and Stripe-Signature header to `receive`. It checks the signature and timestamp, rejects test mode, and handles completed or asynchronously paid Checkout Sessions. A success redirect never authorises a credit. The private `reconcile(sessionId)` method does the same Stripe lookup for server-side recovery.
4. The verifier retrieves the session with `payment_intent.latest_charge` expanded. All three objects must be in live mode. It checks the payment, amount received, full GBP capture, matching IDs and metadata. It reads all refunds and disputes for the charge before calculating the net delivery. The database uses the buyer from the bound order and checks the account again. It records the payment, credits the pack and applies any adjustments in a single transaction. A fully refunded payment discovered during recovery has zero spendable value, even on its first delivery.

The future issuer must collect an explicit confirmation from the authenticated buyer for each checkout. Submit exactly `{confirmed:true, orderId, pack, units, pence, currency:'gbp'}` from the reviewed quote. Never generate confirmation automatically. PostgreSQL compares all fields to the reserved order and records the confirmation time. A valid confirmation grants no wallet credit. The only buyer-facing checkout implemented here is the isolated test flow.

A result of `credited` confirms first delivery. A `replayed` result requires no new wallet entry. An `ignored` or `unpaid` result grants nothing. A later success event can settle an unpaid order. Retry transient lookup or database failures and investigate invalid signatures, mismatches or inactive accounts. Pausing orders prevents new reservations and bindings while permitting previously bound payments to settle. Unique session, payment and charge IDs prevent reuse across accounts. Deleted accounts leave the order references consumed.

The existing shop reads the server ledger on each device. Restoring a save cannot reset that ledger. Older clients only understand existing receipt types. They get the adjusted balance and version, while the detailed adjustment history stays private. Provisioning real approvals and production routing remain future work.

## Refunds and chargebacks

This code reads Stripe. It never sends a refund, issues a charge, submits evidence or changes a dispute. Money movement and dispute decisions remain with the payment provider. The following wallet rules are proposed for review.

- Signed events include `charge.refunded`, `refund.created`, `refund.updated`, `refund.failed`, `charge.refund.updated` and the created, updated, closed, funds withdrawn and funds reinstated events under `charge.dispute`. The server looks up the current charge, original order and complete provider history. It ignores the amounts in the notification itself.
- Count successful refunds and open, appealed or lost chargebacks. Pending, cancelled, failed and action-required refunds leave the balance alone. Warnings, prevented disputes and wins carry no hold. Recompute from current records so a loss retains the deduction and a win releases only the applicable amount. A later verified refund failure can undo an earlier deduction.
- Add affected pence, cap at the pack price, multiply by the pack size and divide by its price in pence, rounding down once. For example, two 3p refunds against 1,200 ST at £9.99 withhold a total of 7 ST.
- The account wallet lock serialises spending and adjustments. The balance cannot go below zero. Record any shortfall in `review_st` for manual review. Retries leave subsequent earnings and acquired items alone. A release cannot restore more than the amount actually withheld.
- Each changed history adds a private audit record. Only a balance change adds a ledger entry. A revision check makes a slow worker refresh conflicting observations. Incomplete, unknown or mismatched evidence fails closed.

## Missing payments and missed changes

A trusted worker can call `recover()` for up to 25 outstanding bound orders. To audit previously delivered orders as well, call `recover({includeSettled:true})`. Pass the returned `next` as `after` until it is null, with the same mode and a page size from 1 to 100. Start each new sweep from the beginning. A session that was never bound requires investigation. Never infer a buyer from the email, redirect or receipt supplied by a player.

The response contains only order IDs and results. An `adjusted` result confirms a balance change. A `review` result signals a payment hold before delivery or an unresolved wallet shortfall. A `refunded` result means a held payment was fully refunded before delivery. An `error` isolates a failed lookup or database check so the remaining orders can proceed. Retry transient failures and investigate persistent errors. No scheduler, production caller or public settlement endpoint is installed.

## Market and purchase history

Open **Market → Seeker Tokens → Purchases** while signed in with a verified account. The original shop packs remain previews with sales off.

- **Game receipts** lists ten bound orders per page for the signed-in account. Select a receipt to see its reference, price, delivery status, refunds, tokens held or removed, and any amount under review. The game refreshes the wallet from the server after a completed receipt. Closing the market, disconnecting or switching accounts discards the view.
- **Request payment check** records a single request on an existing pending order. **Check status** reads the latest receipt. The authenticated functions `scanborn_purchase_history` and `scanborn_request_payment_check` verify the caller and expected account. Neither exposes provider identifiers or accepts prices, credits or payment evidence. Guests cannot call them.
- A trusted worker can use `recoverRequested({after,limit})` to prioritise requested orders. Follow the same cursor rules as `recover`. Unpaid orders and failures remain eligible for another sweep. A verified settlement removes the order from the queue. Before launch, arrange a worker schedule, backoff for unpaid orders, monitoring and escalation for unresolved cases. Without a worker, requesting a check only records the request.
- **Personal limits** lets verified adults set, change or remove any combination of a 24-hour amount, a 30-day amount or an hourly order count. Leave a field blank for no limit. Review changes and confirm before saving. Settings are private to the account and persist while sales are disabled. The two authenticated functions `scanborn_purchase_limits` and `scanborn_set_purchase_limits` check account identity and adult approval. Concurrent edits use a version check. A stale view reloads the current settings for review.
- **Test checkout** appears only after a successful response from the existing allowlisted sandbox on the top-level Scanborn site. Confirm the pack, test price and zero real charge before opening Stripe test checkout in a new tab. Resuming or retrying also requires confirmation. Return to the game to check delivery, or select a recent test order to check, resume or cancel it. The test service alone creates checkout links. Only the sandbox balance changes. No sandbox receipt can enter the game recovery queue.

## Launch controls and spending rules

This unmerged draft updates the purchase controls migration in place. No approved buyers are provisioned. Prices and item exchanges in the existing game shop are unchanged.

- **Sales start closed.** The server needs the order switch, a current finite review date, and an active verified account. An operator must also record an unrevoked, time-limited adult purchase approval in the private `purchase_grants` table. This project has no age-assurance provider. Email verification, self-reported information, developer privileges, Arena access and test access never issue approval. No date of birth or identity document is stored here.
- **Verified adults start with no spending or order frequency cap.** Only player-selected limits are enforced. They apply to new checkouts and reissued links. Changing a limit cannot cancel an already issued link. Gross spend uses integer GBP pence over rolling 24-hour and 720-hour windows, starting when delivery is recorded or a held payment is fully refunded before delivery. Successful refunds and chargebacks do not replenish the allowance. The hourly limit counts recently accepted orders, including abandoned and expired orders. The same order reference uses one slot.
- **Pending checkouts reserve the full price.** An unbound reservation lapses after ten minutes and its ID cannot be reused. Once bound, it counts until payment or verified expiry, including across spending windows. Each reservation, retry and binding checks the budget inside the transaction. Concurrent checkouts for the same buyer serialise on their approval record. Game item exchanges, earned tokens and sandbox orders do not use this budget.
- **Use short sessions.** Bind only a card-only session with a lifetime of 30–60 minutes, no recovery link and no recovered origin. Its expiry cannot outlast either approval. An existing link must pass binding checks again before being reissued. No local timer, Stripe redirect or email can establish payment or expire a bound order.
- **Expiry needs verification.** On `checkout.session.expired` or recovery the verifier retrieves the bound session. The status must be expired and unpaid, with no intent or an unambiguously cancelled, matching intent with no received money or charge. Ambiguous evidence still reserves the amount for investigation. A confirmed expiry closes the receipt and removes it from both recovery queues. A stale notification cannot reopen an allowance for a delivered payment.

### Risk checks and spending alerts

- **Verify before delivery.** Use the same Stripe account for Checkout, charges, PaymentIntents and Radar reviews. Verify the signed `review.opened` and `review.closed` events as lookup hints. Retrieve the canonical review and match it to the captured charge or PaymentIntent and the bound session. The server remembers the review ID even when a later response omits it. Neither a redirect nor an approval in an event snapshot releases ST.
- **Hold unsafe deliveries.** A blocked outcome, highest risk or unresolved manual review withholds the initial tokens. A held payment needs a fresh, linked approval and a safe outcome to release. Missing evidence stays unresolved for operator investigation. A fully refunded held charge closes without minting ST. A refund failure reopens verification. A partial refund is applied atomically on approval. Once ST have been delivered, a late review is flagged for investigation. Ordinary refunds and dispute adjustments continue independently of the review API.
- **Monitor without capping.** Elevated or unassessed risk on an otherwise verified capture is flagged. On each first delivery, Scanborn also flags four or more deliveries in a rolling hour or £100 or more in gross deliveries over a rolling 24 hours for that buyer. These proposed thresholds trigger internal flags only. They never block purchases. Replays and test orders do not add deliveries.
- **Keep details private.** A buyer sees a generic review notice. The [read-only report](../supabase/checks/stripe-readiness.sql) counts current payment holds, recorded risk signals and orders that triggered each activity flag. A flagged order can appear in multiple counts. The flags stay on the private order. No external notification service, Radar settings, issuer or identity provider is configured.

### Operator review before any release

1. Run [the read-only database check](../supabase/checks/stripe-readiness.sql) as the migration owner in an isolated rehearsal. Expect the switch off, no current policy or grants, no access by API roles and zero outstanding orders on a fresh install. Review any privilege warnings, overdue checkouts, requested checks and shortfalls. The report contains aggregate counts only. It cannot certify the hosting environment or authorise a launch.
2. Keep the public beta free. Review purchase eligibility, the approval and revocation process, monitoring thresholds and how to handle support cases before provisioning anything. Provide the buyer with the price, limits, relevant terms and explicit confirmation. No production amounts or identity checks should be inferred from the fixtures.
3. Before accepting money, separately review the server-only Checkout creation and return flow, HTTPS webhook routing and signature verification, Stripe account and API version, restricted credentials, role separation, recovery jobs, alerting and secret rotation. Rehearse outages, late events, cancellation, duplicate delivery and a shutdown with open links. Production routing and automation are not included here.
4. During a stop, disable new orders, suspend link issuance and use a trusted operator to expire outstanding open sessions at Stripe. **Pausing the database alone does not cancel an already issued URL.** Keep verification and recovery available while charges are in flight. Confirm provider state before releasing holds, and investigate individual shortfalls. Never reset payment IDs or edit the token balance to resolve a retry.

Reference material for operators includes [Radar risk evaluations](https://docs.stripe.com/radar/risk-evaluation), [review objects](https://docs.stripe.com/api/radar/reviews/object), [3D Secure](https://docs.stripe.com/payments/3d-secure/authentication-flow), [Stripe Checkout expiry](https://docs.stripe.com/api/checkout/sessions/expire), [session parameters](https://docs.stripe.com/api/checkout/sessions/create), [webhook delivery](https://docs.stripe.com/webhooks) and [Supabase authorisation](https://supabase.com/docs/guides/database/postgres/row-level-security).

## Isolated verification

Run from the repository root with Node 22 or newer.

```sh
npm ci --prefix tests/gifting --no-audit --no-fund
node --test tests/developer-gifting-db.test.mjs
node --test tests/stripe-sandbox.test.mjs tests/stripe-risk.test.mjs
```

The database suite starts disposable PostgreSQL with synthetic players and applies the game migrations. An in-memory Stripe client returns signed fixtures shaped like live payments. No Stripe credentials, project connection or real purchases are required. The five fixtures deliver 100, 550, 1,200, 2,600 and 7,000 ST, totalling 11,450 ST. Other cases cover replay, concurrent payments and spends, invalid and unpaid events, account changes, a forced write failure, stale saves, sandbox isolation, proportional reversals, holds, late events and paginated recovery.

The account workflow also runs `tests/purchases-browser.mjs` via `tests/cloudflare-pages.mjs`. Playwright intercepts every request. The checks exercise phone-width screens, access restrictions, receipt paging and recovery, duplicate taps, returning from test checkout, cancellation and a sign-out during checkout. The database suite covers receipt privacy, tied timestamps, pending checks and settlement, refunds, disputes and review amounts.

The controls tests cover closed defaults, adult approval and revocation, separate issuer and verifier privileges, explicit confirmation, uncapped purchases, optional limits, concurrent spending, expired checkouts, risk assessments and the operator report. Monitoring cases cover duplicate and conflicting reviews, approval, refunds before and after delivery, simultaneous purchases and rolling windows. All payment data and purchase approvals are synthetic.
