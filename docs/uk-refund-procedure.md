# Scanborn UK refunds and payment problems

**Operator rehearsal for PR #286. Sales remain disabled.** Use fictional cases and a disposable database with the simulated provider or the dedicated Stripe sandbox described below. The payment verifier can read Stripe records and reconcile Seeker Tokens (ST). It cannot send money or respond to a dispute. This draft grants no authority to do either.

See also the [draft buyer terms](uk-purchase-terms.md) and [purchase privacy notice](uk-purchase-privacy.md).

## Take the report privately

1. Record when the customer sent the message and when it arrived. Preserve any clear request to cancel even if the buyer cannot sign in or has no receipt. Acknowledge it promptly in a form they can keep. Give a case reference and a specific next update.
2. Ask for the order reference from **Market → Seeker Tokens → Purchases → Game receipts**, if available. Otherwise use the approximate time, pack and GBP amount to investigate. Never request a card number, ID document, login code, checkout link or full bank statement. Keep case data out of GitHub.
3. Verify account ownership before disclosing account details. A receipt reference alone proves nothing about ownership. Accept reports from cardholders and parents without disclosing another player's history. If someone reports a payment they did not authorise, advise them to [contact their bank immediately](https://www.fca.org.uk/consumers/fraudulent-payments). Escalate suspected account compromise and failed age controls at once. An adult check cannot prove who authorised a card payment.

## UK-02 delayed deliveries

The proposed human review window is 24 hours from payment, including weekends. Start from the earliest reliable payment time. If the time is uncertain, investigate immediately. Do not restart the clock when an email arrives or a webhook is retried. Check for missed payments, holds and any missing confirmation separately. Assign a person to review and update the buyer within the window, escalating in advance if the deadline is at risk. Keep the original statutory notice time for a cancellation. A delivery review is separate from any repayment deadline.

The rehearsal does not staff a queue or operate an alert service. Before release, verify the payment timestamp source, weekend cover, responsibility for overdue cases and a fallback if the payment provider or messaging service is down.

## Missing confirmation

- First check the order and payment status. A missing email alone is no reason to pay again. A buyer who can sign in can open their individual game receipt and choose **Save confirmation (.txt)**. Continue to accept cancellations and complaints if the buyer cannot sign in.
- Check the [receipt queue](stripe-wallet.md#automatic-receipt-rehearsal) privately after verifying ownership. For a pending submission, allow the existing retry to finish. If the result is uncertain, check the original delivery key with the approved provider before considering a resend. Keep payment verification, token delivery and mail delivery separate.
- For an address change, rejection or expired attempt window, arrange a private, accessible alternative after verifying the recipient. Never redirect to an address supplied in a support message. Preserve the original terms and timestamps. Record the action in the private case. The rehearsal has no live provider, manual resend control or automated support reply.

## Private request queue

The [intake migration](../supabase/migrations/20261230170000_refund_requests.sql) supports delivered and partly refunded orders with no active or lost dispute or token shortfall. The verified buyer chooses cancellation, duplicate charge, unauthorised payment, faulty content or another reason, then reviews and confirms. No free text, attachments or payment details are collected. The first submission preserves its timestamp and reason. A retry returns the current stage. A changed reason, closed case, missing receipt or other issue can go straight to private support. Do not require someone to use the in-game option before helping them.

**Local wallet exercise.** Follow the [private terminal steps](verified-sandbox.md#review-a-test-request). The local version gives the buyer a saveable acknowledgement with the order, original timestamp and request type. It records a cancellation without an explanation. It only demonstrates full-refund closure after verified payment evidence. A declined claim, partial settlement, dispute, subsequent reversal or corrected cancellation needs separate human handling. The tester sends no email and cannot move money.

**Separate database exercise.** The earlier UK-01 procedure below uses synthetic data only.

1. In the disposable owner session, check the [aggregate readiness report](../supabase/checks/stripe-readiness.sql) for new and reviewing cases and the age of the oldest open case. Review outstanding rows in the private refund_requests table in request time order. Keep identifiers out of logs, chat and public issue trackers.
2. Take ownership using `scanborn_payments.advance_refund_request(order_id,'reviewing')` and check that it returned true. A false result needs a fresh read. The browser can only show the stage and first request time. Confirm receipt privately in a form the buyer can keep. The case table alone sends no acknowledgement.
3. Follow the checks below, record the decision separately and explain the outcome. Only then transition a reviewing case with `scanborn_payments.advance_refund_request(order_id,'closed')`. This sets status only. It cannot approve or pay a refund. Before launch assign staff, secure case records, escalation, response deadlines and notifications. No live staff queue or email delivery has been connected.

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
- **Early delivery.** Check for express consent to early supply and acknowledgement that cancellation rights will be lost once supply starts. Both must precede supply. Verify actual delivery and a durable contract confirmation covering both choices. Inspect the stored wording, both choices, their timestamps and the original confirmation for this order. Never infer consent from a quoted price or from today’s terms. If records are incomplete, escalate instead of refusing. Where [regulation 37](https://www.legislation.gov.uk/uksi/2013/3134/regulation/37) applies to a valid cancellation and the required consent, acknowledgement or [confirmation](https://www.legislation.gov.uk/uksi/2013/3134/regulation/16) was missing, charge nothing for the early supply.
- **Valid cancellation.** Reimburse promptly and no later than the end of 14 days after the day the trader was informed. The clock runs from notice, even if an internal review starts later. See [regulation 34](https://www.legislation.gov.uk/uksi/2013/3134/regulation/34).
- **Faulty or misdescribed content.** Cancellation rules leave these rights intact. Where applicable, provide repair or replacement at no cost within a reasonable time and without significant inconvenience. If neither is available, or the trader fails that standard, consider an appropriate price reduction up to the full price. If the trader lacked the right to supply, refund the affected content. Pay refunds under sections 44 and 45 promptly, within 14 days counting the date the trader agrees entitlement as day one. See the [Consumer Rights Act 2015, sections 33–47](https://www.legislation.gov.uk/ukpga/2015/15/part/1/chapter/3).

## Reconcile the money and the wallet

For each case record the decision, reason, reviewer, due date, total in pence, prior repayments and remaining amount. Check the current charge again before simulating one authorised refund. Use the original payment method and charge no customer fee. Never substitute ST for money owed. If a request times out, check its status before retrying. Escalate failures, blocked refunds or approaching deadlines immediately. See [Stripe refunds and reversals](https://docs.stripe.com/refunds).

The [wallet calculation](../supabase/migrations/20261230165000_payment_sources.sql) combines ordinary successful refunds and amounts in open, appealed or lost disputes. Cap the total at the pack price. Multiply by the pack size, divide by the original price in pence and round down once. Compare the target, actual deduction and shortfall with the private adjustment record. Pending, failed and cancelled refunds alone justify no deduction.

| Synthetic case | Expected result in this branch |
| --- | --- |
| £9.99 for 1,200 ST, then two successful 3p refunds | After the first, 1,197 ST remain. After both, 6 × 1,200 ÷ 999 rounds down to 7 ST withheld in total. Balance 1,193 ST. |
| 99p for 100 ST, spend 25 ST, then full refund | Remove 75 ST. Balance zero, 25 ST under review. Replaying the same refund after a new 550 ST purchase leaves 550 ST and the acquired items intact. |
| £9.99 for 1,200 ST, spend 1,000 ST, then dispute the full charge | Hold the available 200 ST. A win releases exactly 200 ST once. A loss leaves the deduction in place. |
| £4.99 for 550 ST, payment confirmed late while sales are paused | The first notification returns HTTP 503. Two simultaneous retries after confirmation deliver 550 ST once. |
| £9.99 for 1,200 ST, missed full refund with the balance unspent | A pending-order check leaves 1,200 ST. The settled-order audit reduces the balance to zero. Repeating the audit leaves it at zero. |

**Protect unrelated tokens.** Spending uses the oldest available paid ST first, then earned ST. The verifier can withhold only the unspent units from the affected pack. In the mixed-wallet test, a buyer earns 10 ST, buys 100 and 550 ST, then spends 200 ST. Reversing both purchases removes only the remaining 450 purchased ST. All 10 earned ST remain.

**If the buyer keeps the content**, the owner can record the agreed price reduction with `scanborn_payments.preserve_refund(order_id, verified_refund_id)` using an exact refund already seen in the provider history. Check the reason, amount and reference against the decision. A pending or action-required refund can be marked before it succeeds. A successful refund can be classified later to restore the related withheld tokens once. This preserves the GBP refund history. Other refunds and disputes still apply. In the test a £3 price reduction on a £9.99 pack leaves 1,200 ST, and a separate 3p ordinary refund reduces it to 1,197 ST. This owner operation never sends funds. Review authorisation and correction procedures before use. Never collect a shortfall as a debt, edit balances by hand or delay an owed refund for a token check.

Use the [isolated suite](stripe-wallet.md#isolated-verification) to repeat the [adjustments](../tests/stripe-adjustments-db.mjs), [recovery](../tests/stripe-recovery-db.mjs) and [delayed notifications](../tests/checkout-gateway-db.mjs). Keep unresolved cases assigned. Explain the GBP outcome and ST change separately, give a route to human review and reconcile the final provider status against the receipt and ledger before closure. Reopen on a later failure or reversal. For repeated mismatches, follow the [checkout stop procedure](stripe-wallet.md#operator-review-before-any-release).
