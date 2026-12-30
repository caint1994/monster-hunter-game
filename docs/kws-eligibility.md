# Scanborn and Epic Kids Web Services

**30 December 2026 · Eligibility pending.** The proposed use fits Epic’s description of verifying an adult to unlock a feature in a game. Epic has not confirmed that Scanborn qualifies. Keep real age checks and sales off. The review covers the proposed UK shop in PR #286 and does not establish legal compliance.

## What Epic needs to assess

| Area | Evidence and open decision |
| --- | --- |
| Purpose | Free guest play stays open. Only a signed-in person choosing to buy Seeker Tokens would need an 18+ check. Use [Age Verification](https://dev.epicgames.com/docs/kids-web-services/age-verification-service/av-service-introduction). A parent’s verification, an age declaration or an email confirmation cannot approve a purchase. |
| Currency | The [proposed GBP checkout](../supabase/migrations/20261229221000_stripe_wallet.sql) sells five fixed packs from £0.99 to £49.99. The [ledger](../supabase/migrations/20261227152000_seeker_tokens.sql) binds tokens to one account. The reviewed shop has no player transfers, cash redemption or cryptocurrency. Ask Epic how its [financial services and gambling exclusions](https://dev.epicgames.com/docs/kids-web-services/kws-overview) apply. |
| Random discoveries | Earned and purchased tokens would share a balance. Alongside [specified items and boosts](../seeker-tokens.js), players can [refill scanner energy](../supabase/migrations/20261227210003_item_refill.sql) for 1 ST per missing charge. Energy also regenerates for free. [Eligible scans consume energy and generate random rewards](../supabase/migrations/20261227122055_radiant_forms.sql), including a chance of a Radiant monster. Include this indirect purchase path in the review. |
| Audience and social features | Children can play as guests. The [club interface](../club-hub.mjs) uses preset messages, player-chosen names and links to blocking and reporting. Check name filtering, blocking, reporting and moderation response in practice against [KWS General Terms](https://www.kidswebservices.com/general-terms), especially section 4.2.3(g). A purchase check grants no social or parental permissions. |

## Decisions before a pilot

1. Confirm the adult operator can enter the commercial terms on behalf of the developer. Request a written scope decision and [service activation](https://dev.epicgames.com/docs/kids-web-services/age-verification-service/set-up/av-service-set-up). Epic requires a technical account manager to activate Age Verification. Its [production review](https://dev.epicgames.com/docs/kids-web-services/kws-go-live) is a separate step.
2. Confirm UK [ID scan with selfie matching](https://dev.epicgames.com/docs/kids-web-services/age-verification-service/av-service-verification-methods) can be required while meeting Epic’s global method coverage rule. Test [returning users](https://dev.epicgames.com/docs/kids-web-services/age-verification-service/av-service-flow) who previously used a card or facial age estimate. Neither method should suffice. Confirm what evidence the server receives and how a fresh check can be required at renewal.
3. Review email, language and country sharing, [AgeGraph](https://support.kidswebservices.com/) reuse of hashed emails and verification details, opt-out, deletion, accessibility, appeals and shared accounts. Complete the privacy assessment and update the player notice before collecting real information. Keep provider correspondence and user records out of GitHub.
4. Keep Didit as a separate candidate if KWS access or evidence proves unsuitable. Do not forward an unsuccessful player’s information to a second service. Resolve any issue with the underlying shop design independently of provider choice.

The proposed integration requires [fresh approval when the selected provider or review changes](adult-verification.md#when-the-age-policy-changes). Epic still needs to confirm how a returning user can satisfy the required method. The local check alone cannot establish which method Epic used.

## Draft private enquiry

Use [Developer Issue Reporting](https://developerissuereporting.epicgames.com/s/) and check **My Cases** first. Follow up privately on the existing case if listed. For a new enquiry choose **Kids Web Services**, the Scanborn organisation, **General Inquiry** and **Age Verification**. Keep any case number and reply private.

> Can you confirm whether Scanborn, a UK-first free browser game at scanbornmonsters.com, qualifies for KWS Age Verification solely to restrict real-money Seeker Token purchases to adults aged 18+? Sales are disabled. Guests of all ages can play. Online features include player-chosen names, preset club messages, reporting and blocking.
>
> We propose fixed GBP packs of account-bound game currency with no cash redemption or transfers between players. Earned and purchased tokens can buy specified items, boosts and scanner energy. Energy also regenerates for free. Scanning a barcode can yield random in-game monsters or items. Are the shop and this scanner mechanic permitted under your content restrictions?
>
> If eligible, how can an independent developer obtain test access? Can we require document-backed UK ID checks with selfie matching, exclude card checks and facial age estimates even for returning AgeGraph users, and verify the method on our server? Can we reuse approval on the same account for up to 90 days and require a fresh check afterwards? Please confirm any coverage conditions, fees, review steps and data retention terms.
