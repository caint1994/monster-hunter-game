# Scanborn beta launch readiness and tester plan

Status: PREPARATION ONLY. Do not promote or invite testers until owner authorizes the appropriate wave. This is a proposed test plan, not a launch announcement. Do not post private information in this repository.

## Release gates (all required before first controlled wave)

- [ ] Approved release PRs integrated sequentially on current main; all checks on the actual integrated candidate pass, not just isolated branch checks. Verify GitHub Pages serves the intended revision. No production schema changes or rollback without specific authorization.
- [ ] Cross-device layout results green; confirm battle controls and animation area remain usable without scrolling away from monsters on portrait phones, tablets, desktop and landscape. Confirm physical iOS Safari and Android Chrome scanner, photo fallback, permission denial, orientation and camera shutdown.
- [ ] Complete two-player online battles across all four modes using disposable verified test accounts; verify turn advancement, switching, forced replacement, refresh/rejoin and result. Competitive rating, ranking and rewards remain disabled. A stalled match or lost progress stops expansion.
- [ ] Recovery correction approved and verified; demonstrate valid file import using versions 38/45 on disposable saves, never overwrite existing players' saves for testing. Take owner-controlled encrypted off-site database backup and rehearse restoration in isolation. Record compatible rollback target.
- [ ] OVH domain active and DNS controlled; validate Resend sending domain, configure Supabase SMTP securely with a restricted sending credential, verify confirmation/resend/password reset with consented test accounts (including spam folder and retry limits). Existing verified accounts and saves remain intact. Do not expose credentials.
- [ ] Private support route operational and operator privacy notice reviewed/updated before invitations; public GitHub reports only for non-sensitive gameplay problems. No real barcode, account, password, save file or personal data in public issues. Confirm age audience and privacy approach before broader public recruitment.
- [ ] No unresolved P0/P1 issue; confirm owner approval for controlled invitation. No monetisation, paid energy or beta promotion without separate consent.

Domain hosting strategy: until a domain migration has been planned and tested, use the existing GitHub Pages origin for gameplay. Guest browser storage is origin-specific; moving to a new hostname can make old guest progress appear missing. Keep original origin accessible and give players export/import guidance; verified cloud-account recovery should be verified on the new origin separately. Email DNS activation does not require switching the gameplay origin.

## Suggested test waves

1. Owner + 2 trusted adult testers, 24 hours: one iPhone Safari, one Android Chrome if available, desktop secondary; use first-time accounts and a disposable guest save. Stop immediately on P0/P1; do not ask existing players to clear storage.
2. 5–10 invited adult testers, 48–72 hours, only after wave 1 gates pass. Include varied phone models and network quality, at least one tablet and desktop. Invite only through an owner-approved private channel; existing game URL is not an access restriction. No promise of a wipe-free beta, future rewards or release dates.
3. 20–30 testers with explicit owner approval and capacity monitoring after successful wave 2. Public promotion only after all readiness gates and completed private support/privacy arrangements. Keep competitive rating and rewards disabled until integrity can be demonstrated independently.

## First session guide (20–30 minutes)

- Open the game in the same browser you plan to keep using. Take note of device type and browser, but don't share personal information.
- Start a disposable guest session, claim the starter barcode, finish the tutorial battle and check that the monster is saved after a refresh.
- Use the Rift Scanner on ordinary retail items. Check repeated scans do not consume energy twice. Try permission denial and photo fallback, and ensure the camera stops after leaving the scanner.
- Inspect the collection, compare monsters, equip an item if available, and complete a normal battle. Confirm rewards and EXP appear once.
- If invited to account testing and email is operational, verify a test account, sign in, reload and check saved progress. Check account sync on another supported device using only that test account. Do not copy someone else's guest data.
- With another consented tester, complete two casual online battles and one competitive-mode unranked battle if enabled; check start, every turn, switch and finish. Test brief disconnect only with disposable accounts.
- Export a backup using Save & Recovery. Restore only into a designated disposable save; never replace your own established progress.
- Use the feedback tool for non-sensitive reports, review its preview, and choose whether to share. For account/privacy/save issues, contact the owner through the approved private support channel. If progress disappears, stop playing and keep the browser storage and backups unchanged.

## Manual scorecard (no personal data)

One row per tester using an assigned anonymous code. Track device family/browser, completed starter/tutorial, scanner success/fallback, save after refresh, completed battles, load-time band (under 3s / 3–10s / over 10s), and non-sensitive issue reference. Only track tasks actually attempted. Do not publish email addresses, names, device fingerprints or raw save data; retain only necessary notes. No new analytics or data collection in the game.

Suggested go/no-go targets (owner to confirm, not measured results):
- 100% of attempted recovery and account protection tests pass; zero confirmed save loss or duplicated rewards.
- 100% of attempted login confirmation/resend tests succeed within 5 minutes or have a clear verified cause and resolution.
- At least 90% of testers complete first hunt without intervention.
- At least 95% of attempted online battles reach an expected ending; no reproducible hard-lock, cross-account leakage or unauthorized ratings.
- No unresolved P0/P1, and all reported P2 issues triaged. For small samples report actual numerator/denominator, not just percentages.
- Review load-time bands and responsiveness with actual phones; investigate repeat slow launches or lag without reducing artwork quality.

## Issue triage and incident response

| Priority | Examples | Action |
|---|---|---|
| P0 | Save loss, cross-account exposure, unauthorized rewards, security incident | Stop invitations and releases immediately; preserve backups, follow recovery plan, contact owner privately |
| P1 | Cannot sign up, consistent battle lock, scanner unusable, core progression blocked | Pause expansion, reproduce in isolated account, fix and require fresh checks |
| P2 | Layout scroll, occasional lag, non-blocking UI glitches | Reproduce and schedule fix; if core controls inaccessible, escalate P1 |
| P3 | Suggestions or visual polish | Record and review after stability targets |

Every fix: reproduce on exact build, assign a severity, make minimum safe change, test affected flow and old saves, require all checks on integrated head, publish only after approved release process, verify live version using disposable accounts, then close report. If regression returns, reopen and pause expansion.

## Invitation draft — do not send yet

I'm preparing a small, free browser beta for Scanborn, my barcode-based monster collecting and battling game. I'm looking for a few adult testers to try it for around 20–30 minutes on their phones and give honest feedback. You can scan everyday retail barcodes, collect creatures and battle. It's still a beta, so bugs and changes are possible. Please tell me what works, what feels confusing and if anything stops you playing. Keep any account or save information private, and don't clear browser storage if progress disappears. I'll send the authorised beta link and testing instructions when the build is ready.

Owner to confirm: invitations, private contact channel, target audience, testers' availability and launch date. No invitation has been sent.
