# Scanborn UK refunds and payment problems

**Operator rehearsal for PR #286. Sales remain disabled.** Use fictional cases, the in-memory provider and disposable database only. The payment verifier can read Stripe records and reconcile Seeker Tokens (ST). It cannot send money or respond to a dispute. This draft grants no authority to do either.

See also the [draft buyer terms](uk-purchase-terms.md) and [purchase privacy notice](uk-purchase-privacy.md).

## Take the report privately

1. Record when the customer sent the message and when it arrived. Preserve any clear request to cancel even if the buyer cannot sign in or has no receipt. Acknowledge it promptly in a form they can keep. Give a case reference and a specific next update.
2. Ask for the order reference from **Market → Seeker Tokens → Purchases → Game receipts**, if available. Otherwise use the approximate time, pack and GBP amount to investigate. Never request a card number, ID document, login code, checkout link or full bank statement. Keep case data out of GitHub.
3. Verify account ownership before disclosing account details. A receipt reference alone proves nothing about ownership. Accept reports from cardholders and parents without disclosing another player's history. If someone reports a payment they did not authorise, advise them to [contact their bank immediately](https://www.fca.org.uk/consumers/fraudulent-payments). Escalate suspected account compromise and failed age controls at once. An adult check cannot prove who authorised a card payment.

## Decide which problem to solve

| Report | Checks and action in the rehearsal |
| --- | --- |
| Unfinished checkout | **Cancel checkout** requests expiry. Verify the session expired unpaid. If capture won the race, preserve the cancellation request and review the paid order. Closing a tab proves neither outcome. |
| Charged but no ST | Ask the buyer to avoid paying again. For a pending receipt, use **Request payment check** once, then **Check status**. Reconcile the bound order against the current session, PaymentIntent, charge, amount, currency, capture and review state. A request only joins a queue. Follow the [recovery rehearsal](stripe-wallet.md#recovery-rehearsal). Escalate unresolved delivery or a missing account, receipt or binding. Never guess a recipient or grant ST manually. |
| Charged twice | Distinguish an authorisation hold from a second capture. Compare both order references, charges and deliveries. A repeated notification for one charge should produce one credit. For a confirmed duplicate charge, record which payment needs reversing and check for an existing refund or dispute first. |
| Changed mind, faulty content or missing features | Apply the rights review below. Record what was promised, supplied and used. Spending ST does not automatically disqualify a claim. Include complaints about items bought with paid ST, even when the pack arrived correctly. |
| Dispute or chargeback | Record the exact response deadline, reason and amount. Escalate to the authorised reviewer to accept or contest through the [Stripe dispute process](https://docs.stripe.com/disputes/responding). Prepare only necessary evidence of checkout, terms, delivery, relevant use and correspondence. Avoid parallel reimbursement. Escalate conflicting deadlines immediately. |

## Check the UK remedy and deadline

This rehearsal assumes a distance contract for digital content supplied electronically. Before launch, obtain a UK review of the classification of packs, items and ongoing services, the point of contract formation and the effect of mixed earned and paid balances. Consider each applicable remedy separately.

- **Change of mind.** Normally allow cancellation through the end of the 14th day after the contract date. Any clear statement sent in time can count. Never insist on a particular form or a reason. Missing cancellation information can extend the period by up to 12 months. Check the dates under [regulations 30–32](https://www.legislation.gov.uk/uksi/2013/3134/part/3).
- **Early delivery.** Check for express consent to early supply and acknowledgement that cancellation rights will be lost once supply starts. Both must precede supply. Verify actual delivery and a durable contract confirmation covering both choices. The current [pack confirmation](../seeker-purchases.mjs) records the price and quantity. It does not establish those choices. If records are incomplete, escalate instead of refusing. Where [regulation 37](https://www.legislation.gov.uk/uksi/2013/3134/regulation/37) applies to a valid cancellation and the required consent, acknowledgement or [confirmation](https://www.legislation.gov.uk/uksi/2013/3134/regulation/16) was missing, charge nothing for the early supply.
- **Valid cancellation.** Reimburse promptly and no later than the end of 14 days after the day the trader was informed. The clock runs from notice, even if an internal review starts later. See [regulation 34](https://www.legislation.gov.uk/uksi/2013/3134/regulation/34).
- **Faulty or misdescribed content.** Cancellation rules leave these rights intact. Where applicable, provide repair or replacement at no cost within a reasonable time and without significant inconvenience. If neither is available, or the trader fails that standard, consider an appropriate price reduction up to the full price. If the trader lacked the right to supply, refund the affected content. Pay refunds under sections 44 and 45 promptly, within 14 days counting the date the trader agrees entitlement as day one. See the [Consumer Rights Act 2015, sections 33–47](https://www.legislation.gov.uk/ukpga/2015/15/part/1/chapter/3).

## Reconcile the money and the wallet

For each case record the decision, reason, reviewer, due date, total in pence, prior repayments and remaining amount. Check the current charge again before simulating one authorised refund. Use the original payment method and charge no customer fee. Never substitute ST for money owed. If a request times out, check its status before retrying. Escalate failures, blocked refunds or approaching deadlines immediately. See [Stripe refunds and reversals](https://docs.stripe.com/refunds).

The [wallet calculation](../supabase/migrations/20261229223000_stripe_recovery.sql) combines successful refunds and amounts in open, appealed or lost disputes. Cap the total at the pack price. Multiply by the pack size, divide by the original price in pence and round down once. Compare the target, actual deduction and shortfall with the private adjustment record. Pending, failed and cancelled refunds alone justify no deduction.

| Synthetic case | Expected result in this branch |
| --- | --- |
| £9.99 for 1,200 ST, then two successful 3p refunds | After the first, 1,197 ST remain. After both, 6 × 1,200 ÷ 999 rounds down to 7 ST withheld in total. Balance 1,193 ST. |
| 99p for 100 ST, spend 25 ST, then full refund | Remove 75 ST. Balance zero, 25 ST under review. Replaying the same refund after a new 550 ST purchase leaves 550 ST and the acquired items intact. |
| £9.99 for 1,200 ST, spend 1,000 ST, then dispute the full charge | Hold the available 200 ST. A win releases exactly 200 ST once. A loss leaves the deduction in place. |
| £4.99 for 550 ST, payment confirmed late while sales are paused | The first notification returns HTTP 503. Two simultaneous retries after confirmation deliver 550 ST once. |
| £9.99 for 1,200 ST, missed full refund with the balance unspent | A pending-order check leaves 1,200 ST. The settled-order audit reduces the balance to zero. Repeating the audit leaves it at zero. |

**Before launch, resolve a wallet conflict.** The current rules treat a successful refund as a proportional reversal against a shared balance. They do not distinguish a statutory price reduction where the buyer keeps the content. The deduction can also affect earned ST. Review and test a way to preserve the agreed remedy and protect unrelated value before accepting money. Never collect a shortfall as a debt, edit balances by hand or delay an owed refund for a token check.

Use the [isolated suite](stripe-wallet.md#isolated-verification) to repeat the [adjustments](../tests/stripe-adjustments-db.mjs), [recovery](../tests/stripe-recovery-db.mjs) and [delayed notifications](../tests/checkout-gateway-db.mjs). Keep unresolved cases assigned. Explain the GBP outcome and ST change separately, give a route to human review and reconcile the final provider status against the receipt and ledger before closure. Reopen on a later failure or reversal. For repeated mismatches, follow the [checkout stop procedure](stripe-wallet.md#operator-review-before-any-release).
