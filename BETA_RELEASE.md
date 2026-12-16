# Phase 7F — Public beta readiness

The existing game remains at the root URL. Share the lightweight `beta.html` landing page, which includes an optional silent trailer and direct game entry. No account or save migration, gameplay/economy changes, automatic tracking, paid service or new database are introduced. Feedback is generated locally, optionally with coarse browser/screen categories and a manually selected load-time estimate. Only the player can choose to copy and post it publicly on GitHub. Never request private account details in GitHub issues.

## Release gate

- [ ] Run all expected GitHub checks on the same release commit and resolve failures.
- [ ] Confirm landing layout, poster, trailer playback, guide links, small-screen report preview, and no automatic feedback data transmission.
- [ ] Test a real iPhone Safari guest first hunt, camera permission/photo scan, first battle and persistent verified-account session. Verify an existing save using an authorised test account (do not use real player records).
- [ ] Confirm the private support/privacy contact, operator identity, processing purposes/legal bases, recipients/international transfers, retention/deletion process, and player rights information for the complete privacy notice. Review the current service configuration and age/audience policies before broad promotion.
- [ ] Confirm beta status and expected limitations, then obtain release approval. Check the deployed pages and existing game entry before sharing promotional links.
- [ ] Monitor voluntary public issues for non-sensitive reports and remove or escalate accidentally posted private content. Prioritise save-loss, account/security and scanner blockers.

The current website notice is intentionally provisional where operator details are not yet confirmed. It is not a completed legal compliance review. No public announcement is performed by this change.

Regenerate the optional promotional media with `python tools/generate_beta_media.py` (Pillow, DejaVu fonts, ffmpeg). Source art is reused unchanged.
