# Scanborn releases

Open a pull request to start **Scanborn verification**. A new commit supersedes the old run on that PR. A push to a feature branch alone does not start a second copy. Use the verification workflow's manual run for a full diagnostic pass without opening a PR.

## What runs

The plan compares the entire proposed merge to the target branch and counts both sides of renames. Missing history, unknown paths and CI edits select every suite. Twenty checks always run, including cloud saves, recovery, accounts, rewards, browser journeys and database tests. Six more cover device compatibility, onboarding, BornDex, collection controls, squads and balance when affected. The focused dashboard and monster release workflows remain available as manual diagnostics. Their tests also run in the full suites.

Compatibility has 11 groups across Chromium, Firefox and WebKit. Account and quality-of-life scenarios each run in two complementary groups. Checkout retries once after a failure or three-minute timeout. A failing test still blocks publication. The final Verified job checks all required results against the plan.

Use a branch starting with `hotfix/` for urgent fixes in this repository. When an open, non-draft owner hotfix has been updated in the past 30 minutes, new routine runs limit simultaneous compatibility jobs to four, leaving capacity for the hotfix. Existing runs continue. GitHub controls runner availability.

## Approve one release

1. Review the PR and copy its full latest commit SHA. If the PR changes Supabase, first wait for all checks, deploy the backend and verify it.
2. In Actions, open **Publish approved Scanborn update** on main. The owner starts it with the PR number and that exact 40-character SHA. Check the server confirmation only after the backend is ready. The dispatch is approval for this version only.
3. The workflow waits for successful verification, checks external results, checks the revision again before merging, then requests a Pages build and waits for the merged commit. The release job reads trusted files from main. It never runs PR code.

If the PR or main changes, verify the latest merge and approve afresh. CI changes under `.github/` require a separately reviewed merge with all checks green. If verification fails, inspect the failed job before retrying. If a build fails after merge, inspect Pages for that commit and retry the deployment, without repeating the merge.

Local checks run with `node --test .github/ci/*.test.mjs tests/gifting-browser-shards.test.mjs`. The release tests use simulated GitHub responses and cannot merge or deploy.
