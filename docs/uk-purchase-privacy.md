# Scanborn UK purchase privacy notice

**Review only · 30 December 2026.** Real-money sales and live age checks are disabled. Epic has yet to confirm eligibility. This draft would supplement the [game privacy notice](../privacy.html). The operator decisions below must be resolved before publishing it or collecting real information for a pilot.

## Draft for players and families

**You can play for free and earn Seeker Tokens without an age check.** Only adults aged 18 or over could buy tokens for real money. If you are under 18, skip the check. Never use another person's ID, payment card or login. Ask a trusted adult for help if something goes wrong.

### Before you choose an age check

Checking your age would cost nothing and would never place an order. You could leave at any time and keep playing. This check would only apply to purchases. It would give no permission for a child to use other features.

1. If you choose **Agree and email me**, Scanborn would send Epic's Kids Web Services (KWS) your confirmed account email and a random reference for the age check. The request specifies the UK and English. KWS would email you a private link. Keep it to yourself.
2. KWS or its verification partner may ask you for photo ID and a selfie to compare your face with the photo. Review the provider's privacy information before continuing. The proposed result sent to Scanborn excludes your ID, selfie and date of birth.
3. KWS can remember a check across games through **AgeGraph**. It keeps a digital fingerprint (hash) of your email and details such as the method and date. These can still be linked to you. See [KWS privacy and support](https://support.kidswebservices.com/) for help with a check, opting out or asking for deletion. Cancelling in Scanborn stops that attempt here. It does not erase records held by KWS.
4. On success, KWS would send Scanborn the 18+ result, email address, time and matching references. We would check that the result belongs to your account and the original login. Return to that login and choose **Check status** within 15 minutes of starting. Missing or uncertain evidence leaves purchasing unavailable. It does not mean we have decided you are a child.

We would keep the attempt status, times, number of starts and temporary references to match results and prevent reuse. Three starts in a 24-hour window would pause further starts until the window ends. We would record which service verified you and which age policy applied to the check, approval and order. An approval could last up to 90 days. A change of provider or policy would require a new check. Anyone using your account might use its approval. Sign out on shared devices.

### Before paying

Scanborn would use your account, approval, recent orders and any spending limits you set to decide automatically whether checkout can open. Adults start with no personal limit. An expired approval or a limit you would exceed can stop checkout. Pending orders reduce the amount you can spend under your limits.

After you confirm a pack, Scanborn would send Stripe the order reference, pack, price in pounds and return information. Enter payment details only on Stripe's checkout. [Stripe](https://stripe.com/gb/privacy) may collect contact, billing, device and network information and share transaction details with your bank to check the payment and prevent fraud.

We would use Stripe's payment, risk and review results to match your order, deliver tokens once and check missing payments. Our system would delay delivery if Stripe blocks the payment, assigns its highest risk rating or has an unresolved review. We would also flag unusually frequent or large deliveries for review. Those flags alone would never stop an order. Refunds and disputes may remove or hold tokens.

Scanborn would keep account-linked receipts, payment references, amounts, times, token changes, limits, risk flags and refund or dispute records. We would record your delivery choices and terms with the order. Your saved confirmation contains a private game reference. Save it on a device you trust. We would track how many tokens from each paid pack you used so that a refund does not take away earned tokens. A cancellation or refund request would record the order, your chosen category and when the request was made, reviewed or closed. You can cancel without giving an explanation. You could keep an acknowledgement showing the order reference, request type and original time. Support staff would use these records to investigate. Supabase supports accounts and storage. Cloudflare Pages receives web requests when serving the game. Asking for help by email also shares your address and what you tell us with the support inbox provider.

**Your confirmation.** We plan to send the order reference, price, pack, choices and terms to the verified account email used for the purchase. This email would be separate from the age check and contain no marketing. We would compare a temporary digital fingerprint of that address and its verification time before sending. If the details no longer match, we would stop and review the order privately. We would record submission attempts, times and status. Email already received would remain in your mailbox. You could also save your copy from your individual game receipt.

**Expiry and deletion are separate.** A check or approval can expire while records remain. Deleting your account would remove the account link from orders. Payment references may still identify a transaction through Stripe. Clearing the browser cannot delete server records.

### Get help, challenge a decision or complain

Email [scanbornmonsters@gmail.com](mailto:scanbornmonsters@gmail.com) privately. Describe the problem and roughly when it happened. Ask for a person to review a decision, including a mistaken approval, or for help if you cannot complete the check. Never email ID, selfies, card details, passwords, codes or private links. Keep support requests off public forums.

You can ask for access, correction or deletion. Depending on how your information is used, you can also object, ask us to restrict its use or request a portable copy. Where we rely on consent, you can withdraw it for future use. You can raise a privacy complaint with us and have the right to complain to the [Information Commissioner's Office](https://ico.org.uk/make-a-complaint/).

---

## Operator decisions before publication

Keep this section out of player copy. Record the decisions privately, incorporate the answers into the notice and verify both the short explanation at each decision and the full text on mobile.

| Decision | Evidence needed |
| --- | --- |
| Who is responsible | Verify the individual trading as Scanborn in the [beta draft](beta-privacy-policy-draft.md), controller identity, contact details and any required representative or data protection officer. Check the support inbox and publish an accessible alternative. |
| Why each use is lawful | Assess contract necessity for checkout and delivery. Test the necessity and balance of any legitimate interests in age assurance, fraud prevention and monitoring. Identify specific legal duties for any mandatory records. Explain the chosen basis per purpose, any required information and the consequences of declining. The email button alone cannot establish every basis. |
| Children and identity checks | Complete a child-focused data protection impact assessment, including proportionality, shared logins, mistaken decisions, methods accessible without a smartphone or ID, and scanner energy for random rewards. Identify who processes any biometric data for unique identification and establish applicable UK GDPR Article 9 conditions and safeguards. |
| Recipients and locations | Confirm [KWS eligibility](kws-eligibility.md), actual UK methods, returning AgeGraph users, opt-out, deletion and method evidence. Audit provider roles, contracts, subprocessors, checkout cookies, the proposed receipt sender and mail processor, support email, logs, overseas access and transfers. Explain applicable safeguards and how to obtain copies. Didit stays a separate backup with no automatic handoff. Revisit the notice before any switch. |
| Record lifetimes | Set and disclose periods or criteria for each record type, including approvals, revocations, limits, receipts, abuse flags, disputes, signed-in receipt copies, delivery choices, mailbox fingerprints, submission attempts, delivery and bounce evidence, pack allocations, support cases, logs, processors and backups. [Rehearse cleanup](age-retention.md). The 16-minute replay receipt and 24-hour stale record rules need a monitored cleanup process. No schedule is installed. Test erasure, legal holds and access requests across systems. |
| Decisions and complaints | Assess automated decisions and profiling, explain the logic and effect, and test a meaningful human challenge route with power to correct errors. Assign an owner to acknowledge privacy complaints within 30 days, investigate, update and report the outcome without undue delay. Handle simultaneous rights requests on their own deadlines. |

### Review references

- [ICO notice checklist](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/individual-rights/right-to-be-informed/), [lawful basis](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/a-guide-to-lawful-basis/) and [complaints handling](https://ico.org.uk/for-organisations/how-to-deal-with-data-protection-complaints/what-do-we-do-when-we-receive-a-complaint/)
- [ICO Children's code](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/code-standards/), [biometric recognition](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/biometric-data-guidance-biometric-recognition/biometric-recognition/) and [transfer safeguards](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/international-transfers/appropriate-safeguards/what-are-the-rules-on-appropriate-safeguards/)
- [Age flow](adult-verification.md), [KWS request and response fields](../supabase/functions/_shared/kws-provider.mjs), [hosted checkout fields](../supabase/functions/scanborn-checkout/service.mjs), [wallet controls](stripe-wallet.md) and [order record after deletion](../supabase/migrations/20261229221000_stripe_wallet.sql)
