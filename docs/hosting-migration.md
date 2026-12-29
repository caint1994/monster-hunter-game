# Scanborn hosting migration

Merging this preparation leaves GitHub Pages serving the game. Keep the production origin `https://scanbornmonsters.com`, the Supabase project and the existing save format. Real-money sales stay off.

## Stage without changing DNS

1. After verification and merge, [import just this GitHub repository into Cloudflare Pages](https://developers.cloudflare.com/pages/get-started/git-integration/). Use `main`, no framework, the repository root, build command `node .github/ci/cloudflare.mjs` and output directory `dist`. No secrets are needed. Set [preview branch deployments](https://developers.cloudflare.com/pages/configuration/branch-build-controls/) to **None**. Allow only reviewed, verified changes onto `main`.
2. Check that `/release.json` reports the approved GitHub commit. Open `/account.html` and confirm the guest preview has no login form. Check that a missing asset gives HTTP 404. Check the assigned Pages URL in a fresh browser with disposable guest progress. Test Story Mode, scanner access on iPhone Safari, reload, artwork and audio. Check the shop shows **Sales off**. This separate origin only permits guest play. Its local progress stays separate from live saves.
3. Before switching, record a test guest's squad and Story checkpoint and a test account's token balance on the live site. Keep both browser profiles intact.

## Move DNS and hosting separately after approval

1. Confirm the registrar and authoritative DNS provider. Save the zone and nameservers privately. If needed, [set up Cloudflare DNS](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/) in the Pages account. Compare every record before changing nameservers. Keep GitHub web records DNS-only initially. Preserve MX priorities, SPF, DKIM, DMARC, verification records and [Resend configuration](https://resend.com/docs/guides/dns/cloudflare). Keep mail hosts DNS-only.
2. If moving nameservers on a signed zone, [prepare DNSSEC](https://developers.cloudflare.com/dns/dnssec/) by removing the old DS at the registrar and wait for its expiry before changing nameservers. Once Cloudflare is authoritative, restore DNSSEC using its new DS. Verify HTTPS, mail and recovery on the existing host before proceeding.
3. Pause releases. Using [Pages custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/), replace only conflicting web records. Keep `www` redirecting to the HTTPS apex with paths and queries intact. Verify certificates and the approved commit at `https://scanbornmonsters.com/release.json`. Check that Pages' redirects from `/account.html` to `/account` and from `/chart/index.html` to `/chart/` keep query strings and fragments. Retain the exact Supabase callback `https://scanbornmonsters.com/account.html` and keep preview hosts out of the redirect list.
4. Reopen both profiles. Check saved progress, remembered login, confirmation and recovery through `/account.html`, scanner, free rewards and two purchases of the same bundle using earned tokens on a test account. Confirm deductions, inventory and persistence after reload. Keep the old host available. Replace the GitHub Pages check in `.github/ci/publish.mjs` in a separate reviewed release before retiring it.

## Recover

If checks fail, pause deployments. [Roll back](https://developers.cloudflare.com/pages/configuration/rollbacks/) to a known good Cloudflare production build. For a first deployment or routing failure, restore the saved GitHub web records and redirects in Cloudflare DNS. Leave mail, nameservers, saves and Supabase intact. Repeat the checks before resuming releases.
