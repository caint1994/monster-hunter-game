// Manual Stripe test-mode run only. Offline tests never import this file.
import {createInterface} from 'node:readline';
import {Writable} from 'node:stream';

function take(name) {
  const value=process.env[name];
  delete process.env[name]; // Keep the keys out of the PostgreSQL subprocess.
  return value;
}

async function credentials() {
  const values={
    issuerKey:take('SCANBORN_SANDBOX_ISSUER_KEY'),
    verifierKey:take('SCANBORN_SANDBOX_VERIFIER_KEY'),
    signingSecret:take('SCANBORN_SANDBOX_WEBHOOK_SECRET')
  };
  // Use one source for the entire set. Never silently mix different runs.
  if (Object.values(values).some(v=>v!==undefined)) return values;
  const hidden=createInterface({input:process.stdin,terminal:true,historySize:0,
    output:new Writable({write(chunk,encoding,done){ done(); }})});
  const ask=label=>new Promise((resolve,reject)=>{
    hidden.once('close',reject);
    console.log(label+' (input hidden)');
    hidden.question('',value=>{
      hidden.removeListener('close',reject);
      resolve(value.trim());
    });
  });
  hidden.once('SIGINT',()=>hidden.close());
  try {
    console.log('Private local Stripe sandbox. Only use restricted test credentials.');
    values.issuerKey=await ask('Issuer key');
    values.verifierKey=await ask('Verifier key');
    values.signingSecret=await ask('Stripe CLI listener signing secret');
    return values;
  } finally { hidden.close(); }
}

if (process.argv.length!==3 || process.argv[2]!=='--stripe-test' || !process.stdout.isTTY ||
    !process.stdin.isTTY || process.env.CI) {
  console.error('Run locally in a private terminal with --stripe-test. See docs/verified-sandbox.md.');
  process.exitCode=1;
} else {
  try {
    const test=await credentials();
    const {startSandbox}=await import('./server.mjs');
    const app=await startSandbox({port:4243,request:fetch,...test});
    console.log('Stripe sandbox only. Test cards only. Keep this temporary local link private.');
    console.log(app.origin+'/#token='+app.token);
    const help='Type review ORDER-ID or close ORDER-ID for a test case. Ctrl+C discards this wallet.';
    console.log(help);
    const terminal=createInterface({input:process.stdin,output:process.stdout,historySize:0});
    // No command can issue a refund, authorise a payment or set a balance.
    terminal.on('line',async line=>{
      const command=/^(review|close) ([a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})$/.exec(line.trim());
      if (!command) return console.log(help);
      try {
        const accepted=await app.review(command[2],command[1]==='review'?'reviewing':'closed');
        console.log(accepted?'Case updated. Refresh the receipt.':'Case unchanged. Check request and verified refund status.');
      } catch { console.error('Case unavailable. Refresh the receipt.'); }
    });
    terminal.once('close',()=>app.close().catch(()=>{process.exitCode=1;}));
    const stop=()=>terminal.close();
    terminal.once('SIGINT',stop);
    process.once('SIGINT',stop);
    process.once('SIGTERM',stop);
  } catch {
    console.error('Sandbox unavailable. Check the two distinct restricted test keys, listener secret, port and test dependencies.');
    process.exit(1);
  }
}
