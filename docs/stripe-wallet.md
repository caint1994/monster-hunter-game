# Seeker Token wallet fulfilment · Phase 3A

Sales stay disabled. This change has no checkout creator, public endpoint, production secrets, client role grants or shop switch. The migration starts with orders closed. Only the disposable database test creates a caller and opens orders. The existing Stripe test function and its test balance stay separate. There is no sandbox import or conversion.

## Contract for a future trusted server

The private module `supabase/functions/_shared/stripe-wallet.mjs` takes a PostgreSQL client, a Stripe SDK client for a single account and a webhook signing secret. A trusted server would need narrowly scoped permission to call the three order functions. The database trusts that server to verify Stripe. Never expose those functions, the client or its credentials to browsers.

1. Authenticate the player on the server. Call `reserve(buyer, order, pack)` with the verified account ID, a stable server-generated order UUID and a pack ID. The database checks the account and fixes the GBP price in pence. Reuse any bound session. A future creator must use the same idempotency key and parameters on every retry of an order.
2. For a new session, set `client_reference_id` to the returned `orderId` and copy the returned `metadata` to both the Checkout Session and its PaymentIntent. This includes `purpose=scanborn_st_wallet`, `order_id` and `pack_id`. Call `bind(buyer, order, sessionId)` before releasing the hosted URL. It retrieves the open session and binds the exact amount, order, pack and session to the buyer.
3. Send the original raw bytes and Stripe-Signature header to `receive`. It checks the signature and timestamp, rejects test mode, and handles completed or asynchronously paid Checkout Sessions. A success redirect never authorises a credit. The private `reconcile(sessionId)` method does the same Stripe lookup for server-side recovery.
4. The verifier retrieves the session with `payment_intent.latest_charge` expanded. All three objects must be in live mode. It checks the payment, amount received, full GBP capture, matching IDs, metadata and absence of refunds or disputes. The database uses the buyer from the bound order and checks the account again. It records the payment and calls the existing wallet credit function in one transaction.

A result of `credited` or `replayed` confirms settlement. An `ignored` or `unpaid` result grants nothing. A later success event can settle an unpaid order. Retry transient lookup or database failures and investigate invalid signatures, mismatches or inactive accounts. Pausing orders prevents new reservations and bindings while permitting previously bound payments to settle. Unique session, payment and charge IDs prevent reuse across accounts. Deleted accounts leave the order references consumed.

The existing shop reads the server ledger on each device. Restoring a save cannot reset that ledger. Later work includes refund and dispute handling after delivery, operational recovery, buyer eligibility checks, and production routing. This PR leaves those launch decisions open.

## Isolated verification

Run from the repository root with Node 22 or newer.

```sh
npm ci --prefix tests/gifting --no-audit --no-fund
node --test tests/developer-gifting-db.test.mjs
node --test tests/stripe-sandbox.test.mjs
```

The database suite starts disposable PostgreSQL with synthetic players and applies the game migrations. An in-memory Stripe client returns signed fixtures shaped like live payments. No Stripe credentials, project connection or real purchases are required. The five fixtures deliver 100, 550, 1,200, 2,600 and 7,000 ST, totalling 11,450 ST. Other cases cover replay, concurrent payments and spends, invalid and unpaid events, account changes, a forced write failure, stale saves and sandbox isolation.
