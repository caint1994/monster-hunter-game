# Seeker Token wallet fulfilment · Phases 3A–3C

Real-money sales stay disabled. This change contains no live checkout creator, live payment endpoint, production secrets or shop switch. The migration starts with orders closed. Only the disposable database test creates a caller and opens orders. The existing Stripe test function and its test balance stay separate. There is no sandbox import or conversion.

## Contract for a future trusted server

The private module `supabase/functions/_shared/stripe-wallet.mjs` takes a PostgreSQL client, a Stripe SDK client for a single account and a webhook signing secret. A trusted server would need narrowly scoped permission to call only the six functions demonstrated by the test role, namely `reserve`, `bind_session`, `order_state`, `recovery_page`, `requested_page` and `reconcile`. The original `settle` function stays private to the database. The database trusts that server to verify Stripe. Never expose those functions, the client or its credentials to browsers.

1. Authenticate the player on the server. Call `reserve(buyer, order, pack)` with the verified account ID, a stable server-generated order UUID and a pack ID. The database checks the account and fixes the GBP price in pence. Reuse any bound session. A future creator must use the same idempotency key and parameters on every retry of an order.
2. For a new session, set `client_reference_id` to the returned `orderId` and copy the returned `metadata` to both the Checkout Session and its PaymentIntent. This includes `purpose=scanborn_st_wallet`, `order_id` and `pack_id`. Call `bind(buyer, order, sessionId)` before releasing the hosted URL. It retrieves the open session and binds the exact amount, order, pack and session to the buyer.
3. Send the original raw bytes and Stripe-Signature header to `receive`. It checks the signature and timestamp, rejects test mode, and handles completed or asynchronously paid Checkout Sessions. A success redirect never authorises a credit. The private `reconcile(sessionId)` method does the same Stripe lookup for server-side recovery.
4. The verifier retrieves the session with `payment_intent.latest_charge` expanded. All three objects must be in live mode. It checks the payment, amount received, full GBP capture, matching IDs and metadata. It reads all refunds and disputes for the charge before calculating the net delivery. The database uses the buyer from the bound order and checks the account again. It records the payment, credits the pack and applies any adjustments in a single transaction. A fully refunded payment discovered during recovery has zero spendable value, even on its first delivery.

A result of `credited` confirms first delivery. A `replayed` result requires no new wallet entry. An `ignored` or `unpaid` result grants nothing. A later success event can settle an unpaid order. Retry transient lookup or database failures and investigate invalid signatures, mismatches or inactive accounts. Pausing orders prevents new reservations and bindings while permitting previously bound payments to settle. Unique session, payment and charge IDs prevent reuse across accounts. Deleted accounts leave the order references consumed.

The existing shop reads the server ledger on each device. Restoring a save cannot reset that ledger. Older clients only understand existing receipt types. They get the adjusted balance and version, while the detailed adjustment history stays private. Buyer eligibility and production routing remain future work.

## Refunds and chargebacks

This code reads Stripe. It never sends a refund, issues a charge, submits evidence or changes a dispute. Money movement and dispute decisions remain with the payment provider. The following wallet rules are proposed for review.

- Signed events include `charge.refunded`, `refund.created`, `refund.updated`, `refund.failed`, `charge.refund.updated` and the created, updated, closed, funds withdrawn and funds reinstated events under `charge.dispute`. The server looks up the current charge, original order and complete provider history. It ignores the amounts in the notification itself.
- Count successful refunds and open, appealed or lost chargebacks. Pending, cancelled, failed and action-required refunds leave the balance alone. Warnings, prevented disputes and wins carry no hold. Recompute from current records so a loss retains the deduction and a win releases only the applicable amount. A later verified refund failure can undo an earlier deduction.
- Add affected pence, cap at the pack price, multiply by the pack size and divide by its price in pence, rounding down once. For example, two 3p refunds against 1,200 ST at £9.99 withhold a total of 7 ST.
- The account wallet lock serialises spending and adjustments. The balance cannot go below zero. Record any shortfall in `review_st` for manual review. Retries leave subsequent earnings and acquired items alone. A release cannot restore more than the amount actually withheld.
- Each changed history adds a private audit record. Only a balance change adds a ledger entry. A revision check makes a slow worker refresh conflicting observations. Incomplete, unknown or mismatched evidence fails closed.

## Missing payments and missed changes

A trusted worker can call `recover()` for up to 25 outstanding bound orders. To audit previously delivered orders as well, call `recover({includeSettled:true})`. Pass the returned `next` as `after` until it is null, with the same mode and a page size from 1 to 100. Start each new sweep from the beginning. A session that was never bound requires investigation. Never infer a buyer from the email, redirect or receipt supplied by a player.

The response contains only order IDs and results. An `adjusted` result confirms a balance change. A `review` result flags an unresolved shortfall, including on later audits. An `error` isolates a failed lookup or database check so the remaining orders can proceed. Retry transient failures and investigate persistent errors. No scheduler, production caller or public settlement endpoint is installed.

## Market and purchase history

Open **Market → Seeker Tokens → Purchases** while signed in with a verified account. The original shop packs remain previews with sales off.

- **Game receipts** lists ten bound orders per page for the signed-in account. Select a receipt to see its reference, price, delivery status, refunds, tokens held or removed, and any amount under review. The game refreshes the wallet from the server after a completed receipt. Closing the market, disconnecting or switching accounts discards the view.
- **Request payment check** records a single request on an existing pending order. **Check status** reads the latest receipt. The authenticated functions `scanborn_purchase_history` and `scanborn_request_payment_check` verify the caller and expected account. Neither exposes provider identifiers or accepts prices, credits or payment evidence. Guests cannot call them.
- A trusted worker can use `recoverRequested({after,limit})` to prioritise requested orders. Follow the same cursor rules as `recover`. Unpaid orders and failures remain eligible for another sweep. A verified settlement removes the order from the queue. Before launch, arrange a worker schedule, backoff for unpaid orders, monitoring and escalation for unresolved cases. Without a worker, requesting a check only records the request.
- **Test checkout** appears only after a successful response from the existing allowlisted sandbox on the top-level Scanborn site. Review a pack, prepare the order, then open Stripe test checkout in a new tab. Return to the game to check delivery, or select a recent test order to check, resume or cancel it. The test service alone creates checkout links. Only the sandbox balance changes. No sandbox receipt can enter the game recovery queue.

## Isolated verification

Run from the repository root with Node 22 or newer.

```sh
npm ci --prefix tests/gifting --no-audit --no-fund
node --test tests/developer-gifting-db.test.mjs
node --test tests/stripe-sandbox.test.mjs
```

The database suite starts disposable PostgreSQL with synthetic players and applies the game migrations. An in-memory Stripe client returns signed fixtures shaped like live payments. No Stripe credentials, project connection or real purchases are required. The five fixtures deliver 100, 550, 1,200, 2,600 and 7,000 ST, totalling 11,450 ST. Other cases cover replay, concurrent payments and spends, invalid and unpaid events, account changes, a forced write failure, stale saves, sandbox isolation, proportional reversals, holds, late events and paginated recovery.

The account workflow also runs `tests/purchases-browser.mjs` via `tests/cloudflare-pages.mjs`. Playwright intercepts every request. The checks exercise phone-width screens, access restrictions, receipt paging and recovery, duplicate taps, returning from test checkout, cancellation and a sign-out during checkout. The database suite covers receipt privacy, tied timestamps, pending checks and settlement, refunds, disputes and review amounts.
