# Scanborn beta performance watch
Read-only project metrics, never load-test production. No player identifiers, raw payloads, tokens or request URLs are needed.
- Database size: alert at 350 MB (70% of the 500 MB free allowance). Confirm actual plan/usage in the dashboard.
- Connections: alert at 80% of configured maximum on repeated observations; one snapshot is not capacity.
- API errors: investigate any repeated squad HTTP 5xx or a rate above 1% with at least 100 requests in 24 hours; investigate 429s.
- API origin latency: investigate p95 above 500 ms for save, scan or PvP, with at least 20 observations.
- Egress: review dashboard usage at 70% of free quota; if unavailable, report it as unverified, do not estimate as measured usage.
- Inspect health and performance advisors after any migration. Do not automatically remove indexes or upgrade plans.
- Run the disposable performance workflow (10–100 synthetic players) before changing online match or save paths.
- Keep art files and original resolution unchanged. All competitive ratings remain disabled until separate security sign-off.
- No real-player writes, API floods, plan upgrades or production changes from monitoring.
