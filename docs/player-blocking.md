# Player blocking (staged, not live)

## Scope

A verified Seeker can block the opponent of a current or recent (last 24 hours)
squad battle from Private safety reports → Manage blocked players. The newest 20
eligible battles are offered, identified by format, channel and recorded battle
deadline (not actual finish time). Blocked opponents are identified by the same
details plus the block time. No player ID, nickname, email, invitation code or
other player's block list is returned. The list is private and limited to 200
blocks per account; contact support if that limit is not suitable.

A new friendship-code join or online match between either direction of the
blocked pair is prevented by the existing legacy and squad admission queries.
Both Casual and Competitive flows are covered; the older Balanced and Unlimited
API is covered too, so old clients cannot bypass the block. Matchmaking skips
blocked candidates and may wait longer. An invitation returns the same generic
unavailable error as other invalid codes. Neither player receives an explicit
notification that the other has blocked them. Blocking does not erase an
existing room or alter battle rules, inventory, saves, rankings or rewards.
Unblocking removes only the caller's own block. A reciprocal block remains.

This SQL patch alone is **Arena-only**. In the combined review, the later
club/gift patch extends the same private block relation to current club members,
club membership, invitations and new developer gifts. Offline play and any
future chat are not addressed by this block. See docs/club-gift-safety.md.
A person could create another account. Blocking is not a substitute for
moderation or private reporting. The name-protection draft is independent,
but should be installed and tested before broader promotion. The new page
avoids showing names even without that patch installed.

## Review and release gates

- Explicit operator approval required for database application and publication.
- Confirm the existing private reporting patch, backups and recovery readiness.
  No restore against production or real-player test data edits.
- Compare current production function definitions, grants and owner to reviewed
  versions. The transactional patch checks both exact admission search anchors
  and the existing admission locks. Stop if there is unexpected schema drift.
- Verify scanborn_safety and seeker_arena are not exposed through Data API;
  validate that only the authenticated public RPC is accessible, the private
  helper and table have no end-user grants and RLS is enabled.
- All exact-head GitHub checks must pass, including isolated DB integration
  against the actual legacy and squad migrations and concurrent admissions.
- Test installation transactionally in a disposable clone/staging database with
  synthetic accounts only. Verify existing active match and save preservation,
  bidirectional joins, queue filtering, reciprocal unblock and report behavior.
- Apply the patch before deploying its page. Run read-only production checks
  (schemas, function signatures and definitions, role grants, ranking flag)
  and authorised synthetic smoke tests only after operator approval.
- If a rollback is needed, hide the new page and review a targeted, transactional
  rollback that retains the block records. Do not delete safety information or
  revert saves. Removing enforcement would weaken protection; prefer repair in
  place. Re-test and seek operator approval before applying a rollback.
- Public beta remains closed; privacy/terms, age-appropriate protections,
  club/social restrictions, password recovery, independent backup and
  moderation procedures require their own completion and review.
