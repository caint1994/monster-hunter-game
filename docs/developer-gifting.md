# Developer gifts

The Gifts link appears when playing with a verified Seeker account. `gifts.html`
contains the player's inbox and history. The Developer dashboard tab is shown
only after `scanborn_gift_access()` confirms membership of the database-owned
`scanborn_gifting.developers` allowlist.

## Using it

1. Sign in through `account.html`, then choose **Play with my account**. This
   retains the existing guest-progress transfer and cloud-save checks.
2. Open **Gifts**. A banner in the game announces pending gifts when the game
   loads, returns to the foreground, and once a minute while visible.
3. As the developer, open **Developer dashboard**, enter a verified player's
   email, and choose the Epic & Legendary trio or specific monsters and items.
4. Review the recipient and rewards, then explicitly choose **Send this gift**.
5. The recipient chooses **Claim gift**. Rewards are added to the cloud save,
   and the account's local save is refreshed before returning to gameplay.

The trio is generated on the server: two Epic monsters and one Legendary,
level 1, from three different ordinary families. Retrying delivery uses the
original request ID and preserves the original random draw. Individual monster
gifts support selecting any of the 52 canonical standalone species directly, at levels 1–100. The server validates the species against its family, preserves the selected name on claim regardless of level, and adds only that species to the bestiary. The four Mythicals require Mythical rarity. Existing family-only gifts and interrupted requests keep their original semantics. Item
entries accept quantities 1–999. A gift supports up to 50 entries, and a player
can have up to 100 pending gifts. A claim exceeding the existing 9,999-item
inventory limit fails in full and leaves the gift waiting.

## Authorization and data

The migration extends the existing `scanborn_gifting` schema, including any
already-enrolled developers or gift history. It never enrolls an account or
sends a gift. On a fresh installation, a database owner must enroll the intended
verified Auth user by UUID. There is no public enrollment or developer-role
editing endpoint.

All seven public RPCs are `SECURITY INVOKER` wrappers with EXECUTE granted only
to `authenticated`. The privileged implementations live in `scanborn_gifting`
with empty search paths, current Auth-user checks and explicit permissions.
The private tables have row-level security enabled and no client table grants.
Internal catalogue and validation helpers are not callable by clients.

Every operation requires the current user to be verified, nonanonymous,
not deleted and not currently banned. Sending additionally requires a current
allowlist row. Browser controls, email comparisons and user-editable metadata
are never authorization decisions. The browser uses the existing publishable
key; no service-role key or database credential is shipped.

| RPC | Purpose |
| --- | --- |
| `scanborn_gift_access()` | Check current developer access |
| `scanborn_gift_catalog()` | Retrieve allowed families, rarities and items |
| `scanborn_send_gift(email, rewards, message, request_id)` | Validate and create one immutable gift; retry idempotently |
| `scanborn_pending_gifts()` | Read the signed-in recipient's waiting gifts |
| `scanborn_gift_history(before, before_id, limit)` | Read recipient history, or developer delivery history, with stable pagination |
| `scanborn_mark_gift_seen(gift_id)` | Mark an owned notification seen |
| `scanborn_claim_gift(gift_id, expected_revision)` | Claim into the signed-in recipient's existing cloud save |

Gift history includes the assigned rewards, sent time, claimed time, gift UUID
and resulting save revision. A normal player cannot view another player's
records or email address. The developer can see recipients in delivery history.

## Claims and save preservation

`claim_gift` accepts a gift UUID and an expected save revision. It does not
accept a recipient, monster object or replacement save from the claimant.
It locks the caller's existing `player_saves` row, then the owned gift row.
Rewards are merged from the server ledger into the saved collection, inventory
and species guide. All other save fields remain unchanged. The save update,
revision increment and claim record commit in a single PostgreSQL transaction.

Any inventory limit, invalid JSON, save-size limit, permission failure or stale
revision aborts the transaction. Concurrent duplicate claims add rewards once.
An already-claimed retry returns the current cloud save, including later
gameplay, rather than replaying an old claim snapshot.

The separate Gifts page holds the same Web Lock as account gameplay. Before a
claim it finishes unsynced account progress with revision checks, or stops on a
conflict. It never creates the first cloud save, modifies guest progress or
silently chooses between divergent saves. Local snapshots and account identity
are checked across requests. A local replacement retains a backup. If storage
fails after the server commits, the gift remains in the cloud; reopening the
account after freeing storage recovers it without granting it twice.

The existing client-controlled gameplay snapshot format remains in use. These
changes protect developer authorization and transactional gift claims; they do
not turn every offline gameplay value into an authoritative anti-cheat record.

## Validation and deployment

Run the repeatable isolated checks described in
[`../tests/gifting/README.md`](../tests/gifting/README.md). PostgreSQL and browser
tests use synthetic identities and block access to the live project. The
database tests create and remove their own local PostgreSQL process, and test
both fresh installation and upgrade of the earlier gifting schema.

The security workflow runs the client, transport, database and Chromium checks
on pushes and pull requests. Existing account, cloud-save, arena and battle
regression workflows remain enabled.

Deployment order is the SQL migration, then the static site at version
`137.8.36`. Existing developer enrollment is preserved. Verify function grants,
RLS and the developer allowlist after applying the migration. Notification
failures remain optional to gameplay and never prevent saves. Applying the
migration and publishing the site do not deliver any gifts.

Reference: [Supabase database functions](https://supabase.com/docs/guides/database/functions)
and [row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security).

