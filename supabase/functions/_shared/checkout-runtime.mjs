// Configuration is injected on the server only. Dedicated, restricted logins
// use the transaction pooler with TLS. No default database or service role.
import {reply} from './payment-http.mjs';
import {createStripeProvider} from './stripe-provider.mjs';

function requireValue(valid) {
  if (!valid) throw new Error('Missing checkout configuration');
}

function payload(token) {
  const part=token.split('.')[1].replaceAll('-','+').replaceAll('_','/');
  return JSON.parse(atob(part));
}

export function playerAuth({supabase,anon,request=fetch}) {
  requireValue(typeof supabase==='string' && /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(supabase) &&
    typeof anon==='string' && anon.length<=8192);
  // Reject accidentally configured privileged keys before sending a request.
  // This is a configuration check only. Supabase Auth verifies credentials.
  if (!/^sb_publishable_[\w-]{16,256}$/.test(anon)) {
    requireValue(/^[\w-]+\.[\w-]+\.[\w-]+$/.test(anon));
    const claims=payload(anon);
    requireValue(claims?.role==='anon' &&
      (claims.ref===undefined || supabase==='https://'+claims.ref+'.supabase.co'));
  }
  return async authorization=>{
    requireValue(typeof authorization==='string' && authorization.length<=8192 &&
      /^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(authorization));
    const response=await request(supabase+'/auth/v1/user',{
      headers:{Authorization:authorization,apikey:anon},redirect:'error',cache:'no-store',
      signal:AbortSignal.timeout(6000)
    });
    requireValue(response.ok && !response.redirected);
    const user=await response.json();
    requireValue(user?.id && user.email_confirmed_at && !user.is_anonymous && user.role==='authenticated');
    // Read the session reference ONLY after Auth has verified this exact JWT.
    // checkout_view separately checks the session still belongs to the buyer.
    const claims=payload(authorization);
    requireValue(claims.sub===user.id && claims.role==='authenticated' && claims.session_id &&
      Number.isFinite(claims.exp) && claims.exp>Date.now()/1000);
    return {id:user.id,sessionId:claims.session_id};
  };
}

export function paymentDatabase(Pool,dsn,role,supabase) {
  const url=new URL(dsn);
  const login=role==='issuer'?'scanborn_checkout':role==='age'?'scanborn_age':'scanborn_verifier';
  requireValue(['issuer','verifier','age'].includes(role) &&
    ['postgresql:','postgres:'].includes(url.protocol) && url.pathname==='/postgres' &&
    !url.search && !url.hash && url.password && (
      (url.hostname.endsWith('.pooler.supabase.com') && url.port==='6543' &&
       url.username.startsWith(login+'.') && /^[a-z0-9]+$/.test(url.username.slice(login.length+1))) ||
      (/^db\.[a-z0-9]+\.supabase\.co$/.test(url.hostname) && url.username===login && url.port==='5432')));
  // The verifier also writes to the wallet. Pin every role to the same project.
  const ref=url.port==='6543' ? url.username.slice(login.length+1) : url.hostname.split('.')[1];
  requireValue(supabase==='https://'+ref+'.supabase.co');
  const pool=new Pool({host:url.hostname,port:Number(url.port),user:url.username,
    password:decodeURIComponent(url.password),database:'postgres',ssl:{rejectUnauthorized:true},
    max:2,connectionTimeoutMillis:5000,idleTimeoutMillis:5000,query_timeout:8000});
  pool.on('error',()=>console.warn('Payment connection interrupted'));
  return {query:(sql,args)=>pool.query(sql,args)};
}

// Keep both entry points closed on missing, malformed or sandbox credentials.
// A paused issuer can still check the status of an existing order.
export function paymentRuntime({role,env,Pool,handler,request=fetch}) {
  try {
    requireValue(role==='issuer' || role==='verifier');
    const issuer=role==='issuer';
    const prefix=issuer?'SCANBORN_ISSUER_':'SCANBORN_VERIFIER_';
    const stripe=createStripeProvider({key:env(prefix+'STRIPE_KEY'),role,request});
    const supabase=env('SUPABASE_URL');
    const db=paymentDatabase(Pool,env(prefix+'DATABASE_URL'),role,supabase);
    if (issuer) return handler({db,stripe,enabled:env('SCANBORN_ORDERS')==='enabled',
      authenticate:playerAuth({supabase,anon:env('SUPABASE_ANON_KEY'),request})});
    return handler({db,stripe,signingSecret:env('SCANBORN_VERIFIER_WEBHOOK_SECRET')});
  } catch {
    return ()=>reply({error:'disabled'},503);
  }
}
