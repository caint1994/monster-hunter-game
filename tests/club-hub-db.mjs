import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

// Called only from the local, disposable club safety suite. All actions below
// run as ordinary authenticated players unless a case explicitly tests anon.
export async function checkClubHub({c,as,club,migrate,save,client}) {
  const users = async count => {
    const ids = Array.from({length:count},randomUUID);
    await c.query(`insert into auth.users(id,email,email_confirmed_at)
      select id,id::text||'@scanborn.invalid',now() from unnest($1::uuid[]) id`, [ids]);
    return ids;
  };
  const [leader,scout,other,guest,applicant,rival,oldLeader,oldMember] = await users(8);
  const sql = 'select public.scanborn_club_hub($1,$2,$3) value';
  const hub = (user,action='read',payload={}) => as(user,sql,[user,action,payload]);
  const denied = {code:'42501'};
  const invalid = {code:'22023'};
  const settings = {mode:'open',style:'raids',language:'en',hours:'18',emblem:'moon'};
  const old = await club(oldLeader,'create','Snow Club','Snow Hawk');
  const legacy = await club(oldMember,'join',old.inviteCode,'Pine Hawk');
  await c.query('insert into public.player_saves(user_id,payload,schema_version) values ($1,$2,45)',[scout,save]);
  const saveRow = async () => (await c.query('select * from public.player_saves where user_id=$1',[scout])).rows[0];
  const before = await saveRow();
  const tables = (await c.query("select oid from pg_class where relkind in ('r','p')")).rows.map(r=>r.oid);
  await migrate('20261227174500_seeker_club_hub');
  assert.deepEqual(await club(oldMember,'read'),legacy);
  const added = (await c.query(`select oid::regclass::text as name,relrowsecurity as rls,
    has_table_privilege('authenticated',oid,'select,insert,update,delete') or
    has_table_privilege('anon',oid,'select,insert,update,delete') as exposed
    from pg_class where relkind in ('r','p') and not oid=any($1::oid[])`,[tables])).rows;
  assert.ok(added.length);
  for(const table of added) {
    assert.equal(table.exposed,false,table.name);
    assert.equal(table.rls,true,table.name);
  }
  await assert.rejects(as(null,sql,[guest,'read',{}],'anon'),denied);
  await assert.rejects(as(guest,sql,[leader,'read',{}]),denied);
  await assert.rejects(hub(randomUUID()),denied);
  await assert.rejects(hub(guest,'read',{page:-1}),invalid);
  await assert.rejects(hub(guest,'read',{query:'x'.repeat(65)}),invalid);
  await assert.rejects(hub(guest,'read',{query:null}),invalid);
  await assert.rejects(hub(guest,'read',{leader:true}),invalid);
  for(const flag of ['email_confirmed_at=null','is_anonymous=true','deleted_at=now()', "banned_until=now()+interval '1 day'"]) {
    await c.query('update auth.users set '+flag+' where id=$1',[guest]);
    await assert.rejects(hub(guest),denied);
    await c.query('update auth.users set email_confirmed_at=now(),is_anonymous=false,deleted_at=null,banned_until=null where id=$1',[guest]);
  }

  // Never publish an existing private group, its aliases, or an invitation.
  const privateHub = await hub(oldLeader);
  assert.equal(privateHub.club.mode,'private');
  assert.equal(privateHub.club.canList,false);
  await assert.rejects(as(guest,'select hunter_clubs.hub_state($1,$2) value',[oldLeader,privateHub.club.id]),denied);
  assert.deepEqual((await hub(guest)).directory,[]);
  await assert.rejects(hub(oldLeader,'settings',{club:privateHub.club.id,...settings}),denied);
  await assert.rejects(hub(guest,'join',{id:privateHub.club.id,name:'Rain Bird'}),denied);
  const made = await club(leader,'create','Hidden Club','Sun Hawk');
  assert.equal((await hub(leader)).club.canList,true);
  const id = (await hub(leader)).club.id;
  const act = (user,action,payload) => hub(user,action,{club:id,...payload});
  await assert.rejects(hub(leader,'settings',settings),denied);
  await assert.rejects(act(leader,'settings',{...settings,language:'custom'}),invalid);
  await act(leader,'settings',settings);
  const listing = (await hub(guest)).directory;
  assert.equal(listing.length,1);
  assert.equal(listing[0].id,id);
  assert.equal(listing[0].count,1);
  assert.equal(listing[0].capacity,30);
  for(const secret of [leader,oldLeader,made.inviteCode,old.inviteCode,made.name,'Sun Hawk','Snow Club','@scanborn.invalid'])
    assert.ok(!JSON.stringify(listing).includes(secret));
  for(const filters of [{style:'social'},{language:'fr'},{hours:'06'},{mode:'request'},{query:'missing'}])
    assert.deepEqual((await hub(guest,'read',filters)).directory,[]);
  assert.equal((await hub(guest,'read',{style:'raids',language:'en',hours:'18',query:listing[0].name})).directory.length,1);
  await assert.rejects(hub(guest,'join',{id,name:'contact@example.com'}),invalid);
  const joined = await hub(scout,'join',{id,name:'Grey Owl'});
  const me = joined.members.find(m=>m.you);
  assert.equal(me.name,'Grey Owl');
  assert.equal(joined.members.filter(m=>m.leader).length,1);
  assert.equal((await club(scout,'read')).inviteCode,made.inviteCode);
  assert.equal(await as(scout,"select public.club_invite_reward('read') value"),null);
  assert.equal(await club(scout,'discover','5901234123020'),'counted');
  await assert.rejects(hub(scout,'join',{id,name:'Grey Owl'}),denied);
  await assert.rejects(act(scout,'settings',settings),denied);
  await assert.rejects(act(guest,'post',{phrase:'hello'}),denied);

  // Profiles use safe catalogue values and opaque membership references.
  const profile = {favourite:'Tideclaw',style:'collectors'};
  await assert.rejects(act(scout,'profile',{...profile,favourite:'Custom nickname'}),invalid);
  await act(scout,'profile',profile);
  const viewed = await hub(leader);
  const card = viewed.members.find(m=>m.id===me.id);
  assert.equal(card.favourite,profile.favourite);
  assert.equal(card.style,profile.style);
  assert.equal(card.you,false);
  assert.equal(card.count,1);
  for(const secret of [scout,leader,made.inviteCode,'@scanborn.invalid','monsterCollection','5901234123020'])
    assert.ok(!JSON.stringify(viewed).includes(secret));

  // No free text. Reactions have one choice per member, and mutes are personal.
  await assert.rejects(act(leader,'post',{phrase:'Custom message'}),invalid);
  await assert.rejects(act(leader,'post',{phrase:'hunt',text:'Custom message'}),invalid);
  await assert.rejects(act(leader,'post',{phrase:'hunt',startsAt:'2000-01-01T00:00:00Z'}),invalid);
  await assert.rejects(act(leader,'post',{phrase:'hello',target:scout}),denied);
  const startsAt = new Date(Date.now()+3600000).toISOString();
  await assert.rejects(act(leader,'post',{phrase:'hello',startsAt}),invalid);
  const msg = (await act(leader,'post',{phrase:'hunt',startsAt,target:me.id})).messages[0];
  assert.equal(msg.phrase,'hunt');
  assert.equal(msg.target,me.id);
  assert.equal(Date.parse(msg.startsAt),Date.parse(startsAt));
  await assert.rejects(act(leader,'post',{phrase:'hello'}),{code:'P0001'});
  const react = reaction => act(scout,'react',{id:msg.id,reaction});
  await assert.rejects(react('text'),invalid);
  await react('heart');
  assert.equal((await react('heart')).messages[0].reactions.heart,1);
  assert.equal((await react('fire')).messages[0].mine,'fire');
  assert.equal((await hub(leader)).messages[0].reactions.heart??0,0);
  assert.equal((await react('')).messages[0].mine,null);
  assert.equal((await act(scout,'mute',{id:msg.author})).messages.length,0);
  await assert.rejects(react('clap'),denied);
  assert.equal((await hub(leader)).messages.length,1);
  assert.equal((await act(scout,'unmute',{id:msg.author})).messages.length,1);
  await assert.rejects(act(scout,'announce',{phrase:'goal'}),denied);
  await assert.rejects(act(scout,'poll',{topic:'focus'}),denied);
  await assert.rejects(act(leader,'announce',{phrase:'Custom text'}),invalid);
  await act(leader,'announce',{phrase:'goal'});
  assert.equal((await hub(scout)).announcement,'goal');
  const poll = (await act(leader,'poll',{topic:'focus'})).poll;
  const vote = choice => act(scout,'vote',{id:poll.id,choice});
  await assert.rejects(vote(3),invalid);
  await vote(0);
  assert.deepEqual((await vote(2)).poll.counts,[0,0,1]);
  assert.equal((await hub(leader)).poll.mine,null);

  // Actions must be scoped to the submitting member's current club.
  await club(other,'create','Sky Club','Night Owl');
  const second = (await hub(other)).club.id;
  assert.deepEqual((await hub(other)).messages,[]);
  await assert.rejects(act(other,'profile',profile),denied);
  await assert.rejects(hub(other,'react',{club:second,id:msg.id,reaction:'heart'}),denied);
  await assert.rejects(hub(other,'vote',{club:second,id:poll.id,choice:1}),invalid);
  await assert.rejects(hub(other,'mute',{club:second,id:me.id}),denied);
  await act(leader,'poll',{topic:''});
  await assert.rejects(vote(1),invalid);

  // Approval never moves a player without their own confirmed join.
  const apply = user => hub(user,'apply',{id:second,name:'Wind Hawk'});
  await hub(other,'settings',{club:second,...settings,mode:'request'});
  // A member may look around without exposing a second roster or switching clubs.
  const filters = {mode:'open',style:'raids',language:'en',hours:'18',page:0};
  const browse = await hub(oldMember,'browse',{club:privateHub.club.id,...filters});
  assert.deepEqual(browse,await hub(guest,'read',filters));
  assert.deepEqual(browse.directory.map(row=>row.id),[id]);
  await assert.rejects(hub(oldMember,'browse',filters),denied);
  await assert.rejects(hub(oldMember,'browse',{club:id,...filters}),denied);
  await assert.rejects(hub(oldMember,'join',{id,name:'Pine Hawk'}),denied);
  await assert.rejects(apply(oldMember),denied);
  assert.equal((await hub(oldMember)).club.id,privateHub.club.id);
  await assert.rejects(hub(applicant,'join',{id:second,name:'Wind Hawk'}),denied);
  const status = result => result.directory.find(row=>row.id===second).request;
  assert.equal(status(await apply(applicant)),'pending');
  await assert.rejects(apply(applicant),{code:'P0001'});
  assert.equal(status(await hub(applicant,'cancel',{id:second})),'none');
  await apply(applicant);
  const request = (await hub(other)).requests[0];
  assert.ok(request.id && request.id!==applicant);
  assert.equal(status(await hub(guest)),'none');
  await assert.rejects(act(leader,'approve',{id:request.id}),denied);
  await hub(other,'approve',{club:second,id:request.id});
  assert.equal(status(await hub(applicant)),'approved');
  assert.equal(await club(applicant,'read'),null);
  await assert.rejects(hub(applicant,'join',{id:second,name:'New Hawk'}),denied);
  assert.equal((await hub(applicant,'join',{id:second,name:'Wind Hawk'})).club.id,second);
  await apply(rival);
  const pending = (await hub(other)).requests[0];
  assert.deepEqual((await hub(applicant)).requests,[]);
  await assert.rejects(hub(applicant,'approve',{club:second,id:pending.id}),denied);
  await hub(other,'decline',{club:second,id:pending.id});
  assert.equal(status(await hub(rival)),'none');

  // Race two clients for one remaining seat. The existing invite route
  // must respect capacity too. Old private groups keep their invite flow.
  for(const [n,user] of (await users(27)).entries())
    await club(user,'join',made.inviteCode,'Hawk '+n);
  const race = async user => {
    const conn = client();
    await conn.connect();
    try {
      return await as(user,sql,[user,'join',{id,name:user===guest?'Sunrise':'Sunset'}],'authenticated',conn);
    } finally { await conn.end(); }
  };
  const results = await Promise.allSettled([race(guest),race(rival)]);
  assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
  assert.equal(results.find(r=>r.status==='rejected').reason.code,'22023');
  const loser = results[0].status==='rejected'?guest:rival;
  assert.equal((await hub(leader)).members.length,30);
  await assert.rejects(club(loser,'join',made.inviteCode,'Sunset'),invalid);
  await club(scout,'leave');
  await assert.rejects(act(scout,'post',{phrase:'hello'}),denied);
  const fresh = (await hub(scout,'join',{id,name:'Grey Owl'})).members.find(m=>m.you);
  assert.notEqual(fresh.id,me.id);
  assert.equal(fresh.favourite,'');
  await assert.rejects(act(leader,'mute',{id:me.id}),denied);

  // Simulate a busy board. Older upcoming events must survive the 40-post
  // window. Set up past activity as the fixture owner, then test real RPCs.
  await c.query(`insert into hunter_clubs.hub_posts(club_id,author,phrase)
    select $1,$2,'cheer' from generate_series(1,45)`,[id,msg.author]);
  const busy = (await hub(scout)).messages;
  assert.equal(busy.length,40);
  assert.ok(busy.some(m=>m.id===msg.id));
  await c.query(`insert into hunter_clubs.hub_posts(club_id,author,phrase,starts_at)
    select $1,$2,'hunt',now()+n*interval '1 hour' from generate_series(1,3) n`,[id,fresh.id]);
  await assert.rejects(act(scout,'post',{phrase:'hunt',startsAt}),/Meetup limit/);
  await c.query(`insert into hunter_clubs.hub_posts(club_id,author,phrase,starts_at)
    select $1,p.id,'hunt',now()+interval '1 day'
    from hunter_clubs.members m join hunter_clubs.hub_profiles p using(hunter_id)
    where m.club_id=$1 and p.id not in ($2,$3) limit 8`,[id,msg.author,fresh.id]);
  await assert.rejects(act(leader,'post',{phrase:'battle',startsAt}),/Meetup limit/);
  assert.equal((await hub(leader)).messages.filter(m=>m.startsAt).length,12);

  // Directory page boundaries stay distinct even with many similar listings.
  for(const [n,user] of (await users(13)).entries()) {
    await club(user,'create','Explorer Club '+n,'Ice Bird');
    await hub(user,'settings',{club:(await hub(user)).club.id,...settings,style:'beginner'});
  }
  const page = n => hub(loser,'read',{style:'beginner',page:n});
  const first = await page(0), next = await page(1);
  assert.equal(first.directory.length,12);
  assert.equal(first.more,true);
  assert.equal(next.directory.length,1);
  assert.equal(next.more,false);
  assert.equal(new Set([...first.directory,...next.directory].map(g=>g.id)).size,13);
  assert.deepEqual(await saveRow(),before);
  console.log('Club Hub membership, profiles, board and discovery passed with synthetic accounts.');
  return hub;
}
