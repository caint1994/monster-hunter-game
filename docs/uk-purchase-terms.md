# Buying Seeker Tokens in the UK

**Review draft UK-02 · 30 December 2026 · Sales disabled.** This is proposed wording for a future shop. The beta remains free. Keep this document out of the live site until the [release checks](#release-checks) are complete. The legal treatment of the token pack and the content bought with it still needs UK review.

## Before you spend

You can play Scanborn and earn Seeker Tokens (ST) for free. The proposed shop is for people aged 18 or over in the UK. You need a verified Scanborn account and a current adult check. Use your own account and a card you have permission to use. Sign out on shared devices and keep payment links private. See [how age checks and purchases use your data](uk-purchase-privacy.md).

**Seller** · [approved legal name], an individual trading as Scanborn, [geographical trading address], [complaints address if different], [applicable contact and registration details]. Email **scanbornmonsters@gmail.com** for help, cancellations or complaints. Never post purchase details in public.

## What you get

Each pack is a single purchase in pounds sterling. The amount shown is the full proposed price including any applicable tax. There is no subscription, automatic top-up or delivery fee.

| Seeker Tokens | Total to pay |
| ---: | ---: |
| 100 ST | £0.99 |
| 550 ST | £4.99 |
| 1,200 ST | £9.99 |
| 2,600 ST | £19.99 |
| 7,000 ST | £49.99 |

You get the exact number of ST shown for the pack. They join your earned ST in the same wallet and work only in Scanborn on the account you select. You cannot transfer, trade or cash them out. This does not affect any right to a refund.

**Some uses of tokens involve chance.** For example, you can spend ST on upgrades or refill scanner energy. A refill costs 1 ST per missing charge, up to 50 charges. You can also wait for a free charge every 20 minutes while below the cap. Scanning can give a random monster or item. Buying energy does not guarantee a particular reward, rarity or Radiant form. Check the cost and current chances before spending. You can leave without spending anything.

## Paying and receiving your pack

1. Use the English-language game at [scanbornmonsters.com](https://scanbornmonsters.com/) in a supported web browser with an internet connection. You need access to your account email, JavaScript and browser storage. The pack is a credit to your online wallet. You need no physical delivery or separate app.
2. Check the signed-in account, number of tokens and total before continuing. If anything is wrong, go back before paying. Changing accounts will not move a purchase. Read the delivery and cancellation choices below.
3. Stripe opens for card payment. Your bank may ask you to confirm. You commit to pay when you use the final payment button on Stripe. Under this proposal Scanborn accepts your order when it verifies payment and issues your order confirmation. Save the confirmation with the terms and your two choices.
4. **Delivery is usually immediate after payment verification. If delivery is delayed, a person will review your order within 24 hours of payment.** Your confirmation may arrive before your tokens. A bank authorisation or return to the game alone does not confirm delivery. Open **Market → Seeker Tokens → Purchases → Game receipts** and choose **Check status**. If an order is still pending, use **Request payment check** once if available. If you were charged, do not pay again. Contact us even if you have no receipt or cannot sign in.

**Optional limits.** Verified adults start without a default spending cap. In **Purchases → Personal limits** you can set, change or remove a rolling 24-hour or 30-day spend limit and an hourly order count. Pending orders reserve the full price. Refunds do not restore the spending allowance. Abandoned orders can count towards the hourly limit. A change cannot cancel a payment link already open.

## Cancelling or asking for help

**Before payment**, go back or choose **Cancel checkout** when available. Confirm the status. Closing the tab alone may leave the link open. If payment completes first, contact us as described below.

**After ordering**, you normally have until the end of the 14th day after the day the contract is made to change your mind without giving a reason. If required cancellation information is missing, you may have longer. For qualifying digital content, you can expressly request earlier supply and acknowledge that you will lose this right once supply begins. We will confirm those choices in a copy you can keep. Paying, passing an age check or ticking a general terms box alone does not establish those choices. Your rights if something goes wrong still apply.

To cancel, send a clear statement to the email or postal address above before the deadline. You can also open an eligible game receipt, select **I want to cancel this order** and confirm. No explanation is required. We will acknowledge an online notice immediately in a copy you can keep. Any refund decision follows separately. Use the private support email if the option is missing or you need to correct a request. For example, “I want to cancel my Scanborn token order placed on [date]. My game receipt reference, if available, is [reference].” You can also use the [model cancellation form](https://www.legislation.gov.uk/uksi/2013/3134/schedule/3) we supply. Using a form is optional. For a valid statutory cancellation we reimburse you without undue delay, at the latest 14 days after you tell us, by the original payment method unless you expressly agree otherwise, with no refund fee.

### Optional cancellation form

Use this only if you want to cancel. Delete any words that do not apply. You can also send a simple statement without this form.

> To [legal name] trading as Scanborn, [geographical address], scanbornmonsters@gmail.com
>
> I/We give notice that I/we cancel my/our order for [token pack or description].
>
> Ordered on [date]. Received on [date if applicable].
>
> Buyer name(s) and address [complete here]
>
> Signature(s) [paper only]. Date [complete here]

### Problems with your purchase

**Missing, faulty or misdescribed content.** Tell us what happened. Paid digital content should be of satisfactory quality, fit for purpose and as described. Where applicable you can ask for repair or replacement at no cost, within a reasonable time and without significant inconvenience. If this is impossible or the remedy fails to meet those requirements, you may be entitled to a price reduction up to a full refund. Where due, we refund the reduction without undue delay and within 14 days counting the day we agree you are entitled to it as day one. Your statutory rights are unaffected.

**Unexpected or duplicate charge.** Contact us privately. For a payment you did not authorise, contact your card provider promptly too. Include only the approximate time, amount and game receipt reference if you have it. Never send your card details, ID, password, sign-in code or payment link. You can ask a person to review a decision.

**Your wallet.** Spending uses available purchased ST first, oldest pack first, then earned ST. A refund or dispute can remove or hold only unspent ST from the affected pack. If some have been spent, the difference can go to review. Other packs and earned ST stay intact. We will explain any adjustment and how to challenge it. Tell us if you think your earned tokens, purchases or other rights have been affected.

---

## Release checks

**Operator notes only.** The wording above assumes the proposed shop. This branch rehearses the buyer choices, saved confirmations, [automatic delivery to a simulated inbox](stripe-wallet.md#automatic-receipt-rehearsal), refund intake and token adjustments in isolation. The checks below still require a launch review. Do not enable sales on the strength of these drafts.

The [UK-02 checkout copy](../tests/verified-sandbox/terms.sql) runs only in the disposable test wallet. It leaves UK-01 orders and the game unchanged. The individual seller model and 24-hour human review are the chosen draft terms. We propose measuring from payment, including weekends. Review does not guarantee resolution in that period. Confirm staffing and tracking against the actual provider payment time before launch. The acceptance point is a proposal for review.

Proposed email wording, subject to end-to-end delivery testing and approval.

> **Your order copy.** We plan to send the original confirmation to your verified account email. You can also choose **Save confirmation (.txt)** on the individual game receipt. If your email changes or you cannot find your copy, contact us privately. A payment confirmation can arrive while token delivery is under review. Check the receipt for current status.

- **Seller and scope.** Verify the individual trading as Scanborn against the [beta operator draft](beta-terms-and-community-rules-draft.md) and Stripe arrangements. Supply the lawful geographic address, complaints route, applicable telephone, register, VAT, dispute resolution and other required details privately for publication review. Never put an unapproved home address in a public pull request. Confirm territories including Northern Ireland, acceptable card types, tax-inclusive prices, the acceptance point, delayed delivery remedies, browser support, updates, access duration, account closure and unused balances. Replace every placeholder.
- **Review the product.** Confirm the legal classification of ST and each downstream use. Review the paid energy route separately with UK advisers, the payment provider and Epic. Show real-money costs, odds and material restrictions wherever relevant before a decision. Avoid pressure on children. If the random reward route cannot be cleared, keep it closed to purchased value. A shared wallet makes that a technical change. Test shared devices and access after sign-out. Approval of an account does not identify the person holding a device.
- **Prove the buyer’s choice.** For an immediate digital supply model, present two separate unchecked choices, for example “I want Scanborn to supply these tokens as soon as payment is verified, within the 14-day cancellation period.” and “I understand that once supply starts at my request I lose my 14-day right to change my mind.” Do not bundle either with age verification or general terms. Allow the buyer to back out. If either choice is absent, block the immediate flow. Do not promise deferred delivery without implementing it.
- **Keep evidence.** Link the account, order, pack, GBP total, terms version, exact choices, time and supply event on the server. Recheck the details on a resumed order. A changed order or wording needs a fresh choice. Check the final Stripe button makes payment unambiguous. A price confirmation alone is insufficient. Test missing consent, stale terms, a dropped reply and a reused link.
- **Supply a durable copy.** Provide the applicable pre-contract disclosures and completed Schedule 3 model form where required. At contract formation, send a record the buyer can keep unchanged, such as an email with the terms attached. Include the seller details, game reference, date, pack, price, delivery terms, cancellation information, both choices and help route. Verify delivery and retries without duplicate credits. Test access after sign-out and fallback for failed mail. Verify prompt acknowledgement of each online cancellation under [regulation 32](https://www.legislation.gov.uk/uksi/2013/3134/regulation/32). A local download alone does not prove that a customer received this record. A receipt that can change, a payment link or a reference to the latest terms alone is inadequate.
- **Protect remedies.** Rehearse the [refund procedure](uk-refund-procedure.md). Verify the per-order allocations and owner classification of price reductions against the agreed remedy before a pilot. Review privacy, retention, dispute escalation, complaint response times and accessibility. Confirm that customer-facing notices, ads, the free beta and paid screens tell the same story.

## UK review references

- [Distance sales guidance and model form](https://www.businesscompanion.info/en/quick-guides/distance-sales/consumer-contracts-distance-sales) and [GOV.UK online selling guidance](https://www.gov.uk/online-and-distance-selling-for-businesses/online-selling)
- [Consumer Contracts Regulations, information duties](https://www.legislation.gov.uk/uksi/2013/3134/schedule/2), [contract confirmation](https://www.legislation.gov.uk/uksi/2013/3134/regulation/16), [cancellation period](https://www.legislation.gov.uk/uksi/2013/3134/regulation/30) and [early supply](https://www.legislation.gov.uk/uksi/2013/3134/regulation/37)
- [Digital content remedies](https://www.businesscompanion.info/en/quick-guides/digital/selling-and-supplying-digital-content) and [Consumer Rights Act 2015, section 44](https://www.legislation.gov.uk/ukpga/2015/15/section/44)
- [CMA price transparency](https://www.gov.uk/government/publications/price-transparency-cma209/providing-clear-and-accurate-information-about-prices-summary) and [UK government review of industry protections for random rewards](https://www.gov.uk/guidance/loot-boxes-in-video-games-update-on-improvements-to-industry-led-protections)
