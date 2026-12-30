// Manual Stripe test-mode run only. Offline tests never import this file.

function take(name) {
  const value=process.env[name];
  delete process.env[name]; // Keep the keys out of the PostgreSQL subprocess.
  return value;
}

if (process.argv.length!==3 || process.argv[2]!=='--stripe-test' || !process.stdout.isTTY || process.env.CI) {
  console.error('Run locally in a private terminal with --stripe-test. See docs/verified-sandbox.md.');
  process.exitCode=1;
} else {
  try {
    const {startSandbox}=await import('./server.mjs');
    const app=await startSandbox({
      port:4243,request:fetch,
      issuerKey:take('SCANBORN_SANDBOX_ISSUER_KEY'),
      verifierKey:take('SCANBORN_SANDBOX_VERIFIER_KEY'),
      signingSecret:take('SCANBORN_SANDBOX_WEBHOOK_SECRET')
    });
    console.log('Stripe sandbox only. Test cards only. Keep this temporary local link private.');
    console.log(app.origin+'/#token='+app.token);
    console.log('Use Ctrl+C to discard the local test database.');
    const stop=()=>app.close().catch(()=>{process.exitCode=1;});
    process.once('SIGINT',stop);
    process.once('SIGTERM',stop);
  } catch {
    console.error('Sandbox unavailable. Check the two distinct restricted test keys, listener secret, port and test dependencies.');
    process.exit(1);
  }
}
