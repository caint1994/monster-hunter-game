# Scanborn payment incident rehearsal

**Review only. Keep sales off.** The review checkout refuses to issue links. There is no deployed operator service, scheduled monitor or notification channel. All examples use disposable PostgreSQL and simulated payments.

## First response

1. **Stop new checkouts.** Keep the issuer disabled. Use the private [pause procedure](#stop-and-check) if the order switch opens unexpectedly, verification becomes unreliable or money and wallet entries disagree. Preserve sign-in, game receipts, cancellations and support. Never ask a buyer to pay again for a missing delivery.
2. **Check existing links.** Confirm the committed pause independently, then inspect open sessions. A buyer may finish paying while a link is being closed. Keep signed notifications and [recovery](stripe-wallet.md#recovery-rehearsal) running when trusted. If the verifier itself is suspect, preserve evidence and replay from verified provider records after repair.
3. **Assign an owner.** Record UTC start time, last trustworthy sample, affected functions, aggregate counts, actions, next check and responsible reviewer in a private incident record. Keep payment references in the restricted support system. Never copy private links, account details, signatures, addresses or provider errors into alerts or public issues.
4. **Check the result.** Require an empty sweep and a fresh independent read. Review payment holds, receipt failures and refund cases separately. The end of a shutdown drill leaves checkout disabled.

## Read the monitor

Run [stripe-readiness.sql](../supabase/checks/stripe-readiness.sql) read-only against the primary in the disposable environment. The [monitor](../supabase/functions/_shared/payment-monitor.mjs) accepts a function that reads one report row. Keep one monitor instance per rehearsal. Each `tick()` returns the current state and lists of active, newly opened and cleared codes. The monitor cannot stop checkout, contact anyone or modify records.

| State or code | Meaning and response |
| --- | --- |
| `unknown` / `report_unavailable` | Preserve previous alerts. Check database reachability, clock, permissions and the settings row. Do not infer safety from an unavailable monitor. |
| `sales_enabled` / `unsafe_roles` | The database switch is on during the sales-off rehearsal, or the privilege check failed. Stop issuance, inspect grants and verify the pause. |
| `paused_links` / `overdue_links` / `orphaned_links` | A bound order still needs checking after a pause, is past its deadline or has no buyer. Complete the sweep. Route orphaned orders to a private reviewer because account recovery cannot handle them. Never transfer a payment to a different buyer. |
| `binding_pending` | Session creation may be in progress or its response may be lost. Check the provider privately. A local reservation closes in 10 minutes but the possible hosted window lasts 45 minutes from order creation. |
| `request_delay` | A buyer's missing-payment request has waited at least 5 minutes. Check the verifier and requested recovery queue. |
| `receipt_delay` / `receipt_abandoned` / `receipt_review` | The oldest pending submission reached 15 minutes, a lease expired or a submission needs private review. Use the [missing confirmation procedure](uk-refund-procedure.md#missing-confirmation). Do not repeat the credit. |
| `payment_hold` / `token_shortfall` / `dispute` | Review the verified payment, token history and any provider deadline. A held capture is separate from an open link. |
| `refund_delay` | A refund request is still open after 24 hours. Check the [private queue](uk-refund-procedure.md#private-request-queue) and any earlier case deadlines. |

The first two groups after `unknown` are critical. Other codes are warnings. The time thresholds are rehearsal choices. They do not define customer deadlines. Historical totals for high spending, risk flags and sent copies do not generate fresh incidents. `clear` describes the available sample only. The monitor cannot independently establish provider uptime, external delivery or launch readiness.

Poll once per minute for a drill. Reject samples older than two minutes, more than five seconds ahead or older than the last trusted sample. A missing or malformed row also produces `unknown`. The default read timeout is five seconds. Set connection and database statement timeouts as well. A late read cannot clear an alert. A concurrent tick returns `busy`. Restarting loses in-memory alert history.

## Stop and check

**Database stop only.** In the disposable owner session, run the first statement in [pause-checkout.sql](../supabase/operations/pause-checkout.sql) in autocommit mode. Confirm the setting from a separate connection. This action alone does not close a hosted session. Never wrap the stop and external calls in one transaction.

**Full drill.** The [shutdown worker](../supabase/functions/_shared/payment-shutdown.mjs) uses two dedicated autocommit clients on the same primary and the simulated issuer. It has no public route. The writer stops orders before every page. The observer checks the writer's [PostgreSQL transaction status](https://www.postgresql.org/docs/17/functions-info.html#FUNCTIONS-PG-SNAPSHOT), a separate backend and the closed switch before any expiry attempt. Missing proof stops the page even if the switch was already off.

Process at most 25 bound orders per tick. Only matching open, unpaid sessions are candidates for [Stripe expiration](https://docs.stripe.com/api/checkout/sessions/expire). Read the session again after the attempt, including after an error. Only the independent verifier can record a confirmed expiry, settle a payment or release a spending reservation. The returned counts are observations for the current sweep. They are never authority to credit or refund.

| Result | Next action |
| --- | --- |
| `more` | Run the next tick on the same worker. Earlier errors remain counted while later pages proceed. |
| `busy` | Let the active tick finish. |
| `unknown` | Confirm issuance is disabled by other means. Check both connections and the committed setting before restarting the sweep. Treat external effects as uncertain. |
| `retry` | Check the provider and leave the switch off. After recovery, retry from the beginning. Do not loop rapidly or skip the failed link. |
| `verify` | Reconcile payments and expiries through signed events or recovery. Inspect unbound attempts and orphaned orders. Start another sweep after reconciliation. |
| `paused` | A new empty sweep and the second database read found no remaining candidates or recent unbound attempts. Review separate alerts and confirm that the issuer remains disabled. |

If provider access fails, keep sales stopped and check outstanding links through the authorised provider account once access returns. If a worker stops midway, start a fresh sweep. Do not assume a previously displayed checkout link has been cancelled. Never edit the ledger or clear a hold to silence an alert.

## Repeat the isolated checks

From the repository root with Node 22 or newer, use the locked test dependencies.

```sh
npm ci --prefix tests/gifting --no-audit --no-fund
node --test tests/payment-monitor.test.mjs tests/payment-shutdown.test.mjs
node --test tests/developer-gifting-db.test.mjs
```

The [database drills](../tests/payment-shutdown-db.mjs) use synthetic buyers, two database connections and an in-memory payment provider. The [monitor checks](../tests/stripe-controls-db.mjs) use the actual read-only query. The offline tests exercise pagination, concurrent calls and stale or missing observations. No project credentials are required.

**Before a future pilot**, assign primary and backup responders, test private alert routing and a missing-heartbeat alarm, agree thresholds, verify least-privilege access, test provider outages in an approved sandbox and reconcile every affected order. A separate release decision is required to reopen sales. This procedure never reopens them.
