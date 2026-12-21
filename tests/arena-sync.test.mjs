import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const h=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const start=h.indexOf('const ARENA_AUTH_WINDOW='),end=h.indexOf('const teamIds=',start);
assert.ok(start>0&&end>start);
function fixture(){
 let now=1000,auth=0,sessions=0,listener,identity='synthetic-a',sessionId='synthetic-a',error=false;
 const c={arenaUser:'synthetic-a',arenaInterrupted:false,currentArenaMatch:{phase:'active'},Date:{now:()=>now}};
 runInNewContext(h.slice(start,end)+';globalThis.verify=verifiedArenaUser;globalThis.settle=settleArenaPoll;globalThis.state=()=>({at:arenaVerifiedAt,version:arenaAuthVersion,due:arenaNextPoll,failures:arenaPollFailures});',c);
 const client={auth:{getUser:async()=>{auth++;return error?{error:Error('auth failure')}:{data:{user:{id:identity,email_confirmed_at:'synthetic'}}};},getSession:async()=>{sessions++;return {data:{session:sessionId?{user:{id:sessionId}}:null}};},onAuthStateChange:cb=>{listener=cb;}}};
 return {c,client,at:v=>now=v,counts:()=>({auth,sessions}),event:(e,id)=>listener(e,id?{user:{id}}:null),change:v=>{identity=v;sessionId=v;},fail:v=>error=v};
}
test('automatic polls avoid redundant network verification, but every manual action verifies',async()=>{
 const f=fixture();await f.c.verify(f.client,false);
 for(let i=1;i<=8;i++){f.at(1000+i*3000);assert.equal((await f.c.verify(f.client,true)).id,'synthetic-a');}
 assert.deepEqual(f.counts(),{auth:1,sessions:8});
 await f.c.verify(f.client,false);assert.equal(f.counts().auth,2);
 f.at(56000);await f.c.verify(f.client,true);assert.equal(f.counts().auth,3,'expiry forces server verification');
});
test('local session identity mismatch, signed out, token refresh and interruption cannot reuse verified account',async()=>{
 const f=fixture();await f.c.verify(f.client,false);
 f.change('synthetic-b');assert.equal((await f.c.verify(f.client,true)).id,'synthetic-b');assert.equal(f.counts().auth,2);
 f.c.arenaUser='synthetic-b';f.event('TOKEN_REFRESHED','synthetic-b');await f.c.verify(f.client,true);assert.equal(f.counts().auth,3);
 f.c.arenaInterrupted=true;await f.c.verify(f.client,true);assert.equal(f.counts().auth,4);f.c.arenaInterrupted=false;
 const version=f.c.state().version;f.event('SIGNED_OUT',null);assert.equal(f.c.state().version,version+1);
 f.fail(true);await assert.rejects(f.c.verify(f.client,true),/verified Seeker account/);assert.equal(f.counts().auth,5);
});
test('adaptive polling keeps active cadence, slows invitations and bounds retry backoff',()=>{
 const f=fixture();f.at(2000);f.c.settle(1000,false);assert.equal(f.c.state().due,4000);
 f.c.currentArenaMatch.phase='waiting';f.c.settle(1000,false);assert.equal(f.c.state().due,6000);
 f.c.currentArenaMatch.phase='active';f.at(8000);f.c.settle(1000,false);assert.equal(f.c.state().due,8500);
 for(const [i,delay] of [3000,6000,10000,10000].entries()){f.c.settle(1000,true);assert.equal(f.c.state().due,8000+delay);assert.equal(f.c.state().failures,Math.min(i+1,3));}
 f.c.settle(8000,false);assert.equal(f.c.state().failures,0);assert.equal(f.c.state().due,11000);
 assert.match(h,/navigator\?\.onLine===false/);assert.match(h,/setInterval\(pollArenaStatus,500,true\)/);
});
