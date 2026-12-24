# Seeker Club and developer gifting safety — staged beta review

Do not deploy this patch, enable family enforcement, open the public beta, or
change production account permissions without explicit operator approval. These
changes depend on the existing reporting patch and the separate name safety,
player blocking and family Arena reviews (PRs #179, #180 and #181).
The dedicated CI test installs pinned versions when the dependency files are
not yet on the branch. Once combined, re-run all tests on the exact integrated
source; a successful isolated draft is not a deployment approval.

## Proposed policy

- A verified account can block an eligible current club member using an opaque
  membership reference, without knowing their email, account ID or Arena match.
  The reference rotates on joining/leaving. A block persists after leaving.
  Arena and club sources share one private directed block relation and per-player
  200-block limit. Manage the block from the page where it was created; removing
  your own block never removes another person's.
- Either direction of a block prevents future Arena pairing, joining the
  same club and new developer gifts between the blocked pair. When a pair is
  already in a club, their shared features are restricted; either may leave.
  No one is automatically removed, and no existing membership or points are
  deleted. A third eligible member's access depends on their own relationships.
- With family enforcement on, club create/join and shared features require
  current reviewed accounts and approved known relationships to every other
  current member. An unreviewed member can leave. Existing personal scanning,
  story, monster collection, guest play and previously earned rewards remain.
  Club activity displays a generic actor because historical club events do not
  reliably identify the actor's account.
- Gifting remains developer-only. During family enforcement, pause all new
  developer gifts pending a separate gifting review. Retry of an already-issued
  identical request returns the same receipt. Prior gifts and invite rewards
  remain claimable; gift notes are suppressed when family enforcement is active
  or either party has blocked the other. The original stored reward, note,
  history and revision-controlled claim mechanism are retained.
- Restrictions are checked server-side. UI clears current invite codes, roster
  and activity on a restricted or failed read. A stale client can have already
  displayed/cached old data; it cannot be made to forget past information.
  There is no automatic moderation or complete verification of identity/age.

## Review and rollout order

1. The combined review reconciles the source drafts and policy documents, including
   name safety changes touching the same club UI and index page. Arena blocking
   and family help text now explain intended club/gifting coverage. Verify the
   exact integrated checks and confirm the activity and gifting decisions with the operator.
2. Confirm backups and recovery; independent encrypted export remains a separate
   task if not yet completed. Exercise all checks in the disposable database,
   including previously issued rewards and snapshots of pre-existing saves.
3. With explicit approval and successful integrated checks, deploy the compatible
   website UI before activating SQL that can return the restricted sentinel.
   Until the new RPC is installed the new block page reports unavailable.
   Ensure cache versions are consistent. Confirm existing production function
   definitions, owners, grants, and schema before a transactional migration.
4. Apply the review patches in dependency order only after authorization and
   updated checks. Leave family enforcement unchanged until the reviewed
   admission policy and real-device tests are ready. Never alter or delete real
   player saves to test these features. Use isolated synthetic test accounts.
5. Recheck existing player login/save, family review, new and existing invite
   rewards, club leaving, blocking both directions, and gift claims. Do not
   introduce public or competitive ranked play by this rollout.

The migration adds opaque per-membership safety metadata and per-block source
metadata. Existing player saves, authentication settings, economic rewards and
competitive rating settings are not modified by the patch.
