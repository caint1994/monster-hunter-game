-- Seeker Clubs 2.0, Phase 1. Existing clubs remain private. Nothing in
-- player saves, scanner receipts, rewards or Arena state is changed.
begin;

create table hunter_clubs.hub_boards (
  club_id uuid primary key references hunter_clubs.clubs(id) on delete cascade,
  mode text not null default 'private' check (mode in ('private','open','request')),
  style text not null default 'social',
  language text not null default 'any',
  hours text not null default 'any',
  emblem text not null default 'sun',
  announcement text,
  poll_id uuid,
  topic text,
  check ((topic is null) = (poll_id is null))
);
create index hub_listing on hunter_clubs.hub_boards (mode, style, language, hours) where mode <> 'private';

-- The random id is tied to a single membership. Leaving discards that
-- membership's public profile, posts, votes and reactions, including on
-- older versions of the game. Never put auth IDs in a client projection.
create table hunter_clubs.hub_profiles (
  id uuid primary key default gen_random_uuid(),
  hunter_id uuid not null unique references hunter_clubs.members(hunter_id) on delete cascade,
  favourite text not null default '',
  style text not null default 'social',
  vote integer check (vote between 0 and 2),
  last_post timestamptz
);
create table hunter_clubs.hub_mutes (
  listener uuid references auth.users(id) on delete cascade,
  speaker uuid references auth.users(id) on delete cascade,
  primary key (listener,speaker),
  check (listener <> speaker)
);
create index hub_mutes_speaker on hunter_clubs.hub_mutes(speaker);
create table hunter_clubs.hub_applications (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references hunter_clubs.clubs(id) on delete cascade,
  applicant uuid not null references auth.users(id) on delete cascade,
  nickname text not null,
  created_at timestamptz not null default clock_timestamp(),
  state text not null default 'pending' check (state in ('pending','approved','declined')),
  unique (applicant,club_id)
);
create index hub_pending on hunter_clubs.hub_applications(club_id,created_at);
create table hunter_clubs.hub_posts (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references hunter_clubs.clubs(id) on delete cascade,
  author uuid not null references hunter_clubs.hub_profiles(id) on delete cascade,
  target uuid references hunter_clubs.hub_profiles(id) on delete set null,
  phrase text not null,
  starts_at timestamptz,
  created_at timestamptz not null default clock_timestamp()
);
create index hub_recent on hunter_clubs.hub_posts (club_id,created_at desc);
create index hub_author on hunter_clubs.hub_posts(author);
create index hub_target on hunter_clubs.hub_posts(target);
create table hunter_clubs.hub_reactions (
  post uuid references hunter_clubs.hub_posts(id) on delete cascade,
  author uuid references hunter_clubs.hub_profiles(id) on delete cascade,
  reaction text not null check (reaction in ('heart','fire','star','clap')),
  primary key (post,author)
);
create index hub_reaction_author on hunter_clubs.hub_reactions(author);

alter table hunter_clubs.hub_boards enable row level security;
alter table hunter_clubs.hub_profiles enable row level security;
alter table hunter_clubs.hub_mutes enable row level security;
alter table hunter_clubs.hub_applications enable row level security;
alter table hunter_clubs.hub_posts enable row level security;
alter table hunter_clubs.hub_reactions enable row level security;
revoke all on hunter_clubs.hub_boards, hunter_clubs.hub_profiles, hunter_clubs.hub_mutes,
 hunter_clubs.hub_applications, hunter_clubs.hub_posts, hunter_clubs.hub_reactions
 from public, anon, authenticated, service_role;

-- No user-written text, even a legacy club name, is used for discovery.
create function hunter_clubs.hub_title(c uuid, emblem text, style text)
returns text language sql immutable set search_path='' as $$
  select initcap(emblem)||' '||case style
    when 'competitive' then 'Champions' when 'collectors' then 'Collectors'
    when 'raids' then 'Raiders' when 'casual' then 'Explorers'
    when 'beginner' then 'Starters' else 'Seekers' end||' '||upper(left(c::text,4))
$$;

-- Club names and player aliases are shared with members after joining.
-- Apply conservative contact, impersonation and profanity screening even
-- where the staged shared-name policy has not yet rolled out.
create function hunter_clubs.hub_label_ok(v text, kind text)
returns boolean language plpgsql stable set search_path='' as $$
declare folded text;
begin
  if v is null or char_length(v) not between (case when kind='club' then 3 else 2 end)
    and (case when kind='club' then 32 else 24 end)
    or v collate "C" !~ '^[A-Za-z0-9]+([ ''-][A-Za-z0-9]+)*$'
    or v collate "C" !~ '[A-Za-z]' or length(regexp_replace(v,'[^0-9]','','g'))>4 then
    return false;
  end if;
  folded:=translate(regexp_replace(lower(v collate "C"),'[^a-z0-9]','','g'),'013457','oieast');
  if folded ~ '(discord|snapchat|whatsapp|telegram|instagram|tiktok|onlyfans|gmail|http|www|admin|moderator|supportteam|scanbornsupport|officialscanborn|nudes?|fuck|shit|bitch|bastard|whore|slut|cunt|dickhead|asshole|porn|rape|rapist|nigger|faggot)'
    or folded in ('staff','kys') then return false; end if;
  if to_regprocedure('scanborn_safety.name_allowed(text,text)') is not null then
    return scanborn_safety.name_allowed(v,kind) is true;
  end if;
  return true;
end $$;

create function hunter_clubs.hub_active(u uuid)
returns boolean language sql stable set search_path='' as $$
  select exists(select 1 from auth.users a where a.id=u and a.email_confirmed_at is not null
    and not coalesce(a.is_anonymous,false) and a.deleted_at is null
    and (a.banned_until is null or a.banned_until<=now()))
$$;

-- Recheck the same access decisions on every read, post, admission and
-- review. A public listing also requires eligibility for online contact.
-- Each optional dependency is checked at runtime so a later policy rollout
-- takes effect immediately and partially installed protections are honoured.
create function hunter_clubs.hub_allowed(u uuid,c uuid,discovery boolean)
returns boolean language plpgsql stable set search_path='' as $$
begin
  if not hunter_clubs.hub_active(u) then return false; end if;
  if to_regprocedure('scanborn_safety.club_access(uuid,uuid)') is not null then
    if scanborn_safety.club_access(u,c) is not true then return false; end if;
  elsif to_regprocedure('scanborn_safety.pair_blocked(uuid,uuid)') is not null then
    if exists(select 1 from hunter_clubs.members m where m.club_id=c and m.hunter_id<>u
      and scanborn_safety.pair_blocked(u,m.hunter_id)) then return false; end if;
  end if;
  if to_regprocedure('scanborn_family.enforced()') is not null then
    if scanborn_family.enforced() then
      if scanborn_family.review_valid(u,discovery) is not true then return false; end if;
      if exists(select 1 from hunter_clubs.members m where m.club_id=c and m.hunter_id<>u
        and (scanborn_family.pair_allowed(u,m.hunter_id,'friend') is not true
          or (discovery and scanborn_family.pair_allowed(u,m.hunter_id,'online') is not true)))
      then return false; end if;
    end if;
  end if;
  return true;
end $$;

-- The source club RPC locks the club row for membership changes. This
-- trigger also runs for legacy clients, before their transaction commits.
create function hunter_clubs.hub_membership()
returns trigger language plpgsql set search_path='' as $$
begin
  if tg_op='UPDATE' and old.club_id is not distinct from new.club_id then return null; end if;
  if tg_op='UPDATE' then
    delete from hunter_clubs.hub_profiles where hunter_id=new.hunter_id;
  end if;
  if new.club_id is not null then
    if (select count(*) from hunter_clubs.members m where m.club_id=new.club_id)>30 then
      raise exception 'This club is full.' using errcode='22023';
    end if;
    if exists(select 1 from hunter_clubs.hub_boards b where b.club_id=new.club_id and b.mode<>'private') then
      if not hunter_clubs.hub_label_ok(new.display_name,'player') then
        raise exception 'Choose a safe Seeker name.' using errcode='22023';
      end if;
      if not hunter_clubs.hub_allowed(new.hunter_id,new.club_id,true) then
        raise exception 'Club unavailable.' using errcode='42501';
      end if;
    end if;
    delete from hunter_clubs.hub_applications where applicant=new.hunter_id;
    insert into hunter_clubs.hub_profiles(hunter_id) values(new.hunter_id);
    insert into hunter_clubs.hub_boards(club_id) values(new.club_id) on conflict do nothing;
  end if;
  return null;
end $$;
create trigger hub_membership after insert or update of club_id on hunter_clubs.members
 for each row execute function hunter_clubs.hub_membership();

insert into hunter_clubs.hub_boards(club_id) select id from hunter_clubs.clubs;
insert into hunter_clubs.hub_profiles(hunter_id)
  select hunter_id from hunter_clubs.members where club_id is not null;

-- On first publication protect existing private rosters, historical names
-- in legacy activity and clubs whose profile labels need review.
create function hunter_clubs.hub_listable(c uuid)
returns boolean language sql stable set search_path='' as $$
  select exists(select 1 from hunter_clubs.clubs k
    join hunter_clubs.hub_boards b on b.club_id=k.id
    where k.id=c and hunter_clubs.hub_label_ok(k.name,'club') and (
      b.mode<>'private' or (
        (select count(*) from hunter_clubs.members m where m.club_id=c)=1 and
        (select count(*) from hunter_clubs.activity a where a.club_id=c and a.kind='member_joined')=1 and
        exists(select 1 from hunter_clubs.members m where m.club_id=c
          and hunter_clubs.hub_label_ok(m.display_name,'player'))
      )
    ))
$$;

create function hunter_clubs.hub_directory(u uuid, filters jsonb)
returns jsonb language sql stable set search_path='' as $$
 with listings as (
   select b.club_id, b.mode,b.style,b.language,b.hours,b.emblem,
     hunter_clubs.hub_title(b.club_id,b.emblem,b.style) label,
     (select count(*) from hunter_clubs.members m where m.club_id=b.club_id) total,
     a.state, a.nickname
   from hunter_clubs.hub_boards b
   left join hunter_clubs.hub_applications a on a.club_id=b.club_id and a.applicant=u
     and a.state in ('approved','pending') and a.created_at>now()-interval '7 days'
   where b.mode<>'private'
     and coalesce(filters->>'mode','') in ('','any',b.mode)
     and coalesce(filters->>'style','') in ('','any',b.style)
     and coalesce(filters->>'hours','') in ('','any',b.hours)
     and coalesce(filters->>'language','') in ('','any',b.language)
 ), page as (
   select * from listings where total>0
     and strpos(lower(label),lower(btrim(coalesce(filters->>'query',''))))>0
     and hunter_clubs.hub_allowed(u,club_id,true)
   order by state nulls last, label, club_id
   limit 13 offset (coalesce(nullif(filters->>'page','')::integer,0)*12)
 )
 select jsonb_build_object('club',null,'more',(select count(*) from page)>12,
   'directory',coalesce(jsonb_agg(jsonb_build_object(
      'id',club_id,'name',label,'mode',mode,'style',style,'language',language,
      'hours',hours,'emblem',emblem,'count',total,'capacity',30,
      'request',coalesce(state,'none'),'requestName',nickname)
      order by state nulls last,label,club_id),'[]'))
 from (select * from page order by state nulls last,label,club_id limit 12) shown
$$;

create function hunter_clubs.hub_state(u uuid,c uuid)
returns jsonb language sql stable set search_path='' as $$
 with roster as materialized (
   select p.id,p.favourite,p.style,p.vote,m.joined_at,m.hunter_id,
     case when hunter_clubs.hub_label_ok(m.display_name,'player') then m.display_name else 'Seeker' end nickname,
     (row_number() over (order by m.joined_at,m.hunter_id))=1 as is_leader,
     exists(select 1 from hunter_clubs.hub_mutes x where x.listener=u and x.speaker=m.hunter_id) muted,
     (select count(*) from hunter_clubs.discoveries d where d.club_id=c
       and d.week_number=community_hunts.current_week() and d.hunter_id=m.hunter_id) weekly
   from hunter_clubs.members m join hunter_clubs.hub_profiles p on p.hunter_id=m.hunter_id where m.club_id=c
 ), posts as (
   select z.* from hunter_clubs.hub_posts z join roster sender on sender.id=z.author
   left join roster recipient on recipient.id=z.target
   where z.club_id=c and z.created_at>now()-interval '7 days'
      and not sender.muted and not coalesce(recipient.muted,false)
   -- Keep upcoming meetups in the response even on a busy board. The
   -- outer projection then returns the selected posts in feed order.
   order by coalesce(z.starts_at>now(),false) desc,z.created_at desc,z.id limit 40
 )
 select jsonb_build_object(
   'club',jsonb_build_object('id',c,'name',case when hunter_clubs.hub_label_ok(k.name,'club') then k.name else 'Seeker Club' end,
     'publicName',hunter_clubs.hub_title(c,b.emblem,b.style),'mode',b.mode,'style',b.style,
     'language',b.language,'hours',b.hours,'emblem',b.emblem,'count',(select count(*) from roster),
     'capacity',30,'canList',hunter_clubs.hub_listable(c) and hunter_clubs.hub_allowed(u,c,true)),
   'members',(select jsonb_agg(jsonb_build_object('id',r.id,'name',r.nickname,'leader',r.is_leader,
       'you',r.hunter_id=u,'joinedAt',r.joined_at,'count',r.weekly,'favourite',r.favourite,
       'style',r.style,'muted',r.muted) order by r.joined_at,r.hunter_id) from roster r),
   'requests',coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'name',a.nickname,'createdAt',a.created_at)
       order by a.created_at,a.id) from hunter_clubs.hub_applications a
     where me.is_leader and b.mode='request' and a.club_id=c and a.state='pending'
       and a.created_at>now()-interval '7 days' and hunter_clubs.hub_allowed(a.applicant,c,true)),'[]'),
   'announcement',b.announcement,
   'poll',case when b.poll_id is not null then jsonb_build_object('id',b.poll_id,'topic',b.topic,
      'mine',me.vote,'counts',(select jsonb_build_array(count(*) filter(where vote=0),
        count(*) filter(where vote=1),count(*) filter(where vote=2)) from roster)) end,
   'messages',coalesce((select jsonb_agg(jsonb_build_object('id',z.id,'author',z.author,
       'target',z.target,'phrase',z.phrase,'createdAt',z.created_at,'startsAt',z.starts_at,
       'mine',(select reaction from hunter_clubs.hub_reactions a where a.post=z.id and a.author=me.id),
       'reactions',coalesce((select jsonb_object_agg(h.reaction,h.n) from (
         select a.reaction,count(*) n from hunter_clubs.hub_reactions a join roster r on r.id=a.author
           where a.post=z.id and not r.muted group by a.reaction) h),'{}'))
       order by z.created_at desc,z.id) from posts z),'[]'))
 from hunter_clubs.hub_boards b join hunter_clubs.clubs k on k.id=b.club_id
 join roster me on me.hunter_id=u where b.club_id=c
$$;

create function hunter_clubs.hub(p_expected uuid,p_action text,p_payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); c uuid; me uuid; leader uuid; ref uuid; person uuid; target_ref uuid;
 b hunter_clubs.hub_boards%rowtype; app hunter_clubs.hub_applications%rowtype;
 kind text:=p_payload->>'mode'; interest text:=p_payload->>'style';
 lang text:=p_payload->>'language'; hours_utc text:=p_payload->>'hours'; crest text:=p_payload->>'emblem';
 alias_name text:=btrim(p_payload->>'name'); favourite_name text:=p_payload->>'favourite';
 phrase_id text:=p_payload->>'phrase'; emoji text:=p_payload->>'reaction'; topic_id text:=p_payload->>'topic';
 start_time timestamptz; invitation text; allowed_keys text[];
begin
 if u is null or u is distinct from p_expected or not hunter_clubs.hub_active(u) then
   raise exception 'Verified active account required.' using errcode='42501';
 end if;
 allowed_keys:=case
   when p_action='read' then array['query','page','mode','style','language','hours']
   when p_action='browse' then array['club','query','page','mode','style','language','hours']
   when p_action='settings' then array['club','mode','style','language','hours','emblem']
   when p_action in ('apply','join') then array['id','name']
   when p_action='cancel' then array['id']
   when p_action in ('mute','unmute','approve','decline') then array['club','id']
   when p_action='profile' then array['club','style','favourite']
   when p_action='post' then array['club','phrase','target','startsAt']
   when p_action='react' then array['club','id','reaction']
   when p_action='announce' then array['club','phrase']
   when p_action='poll' then array['club','topic']
   when p_action='vote' then array['club','id','choice']
 end;
 if allowed_keys is null or jsonb_typeof(p_payload) is distinct from 'object'
    or pg_column_size(p_payload)>2048 or p_payload-allowed_keys<>'{}'::jsonb then
   raise exception 'Invalid club request.' using errcode='22023';
 end if;
 if exists(select 1 from jsonb_each(p_payload) j
     where case when j.key in ('page','choice') then jsonb_typeof(j.value)<>'number'
       when j.key in ('target','startsAt') then jsonb_typeof(j.value) not in ('string','null')
       else jsonb_typeof(j.value)<>'string' end)
    or coalesce(p_payload->>'page','0') !~ '^[0-9]{1,5}$'
    or length(coalesce(p_payload->>'query',''))>64 then
   raise exception 'Invalid club request.' using errcode='22023';
 end if;
 if p_action in ('join','apply','cancel','approve','decline','vote','mute','unmute','react') then
   if coalesce(p_payload->>'id','') !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then
     raise exception 'Invalid reference.' using errcode='22023';
   end if;
   ref:=(p_payload->>'id')::uuid;
 end if;

 -- Take policy locks before the account and club row, following the
 -- established order for membership changes, reports and family reviews.
 if p_action='join' then
   perform pg_advisory_xact_lock(271910,1);
   perform pg_advisory_xact_lock(271912,1);
 else
   perform pg_advisory_xact_lock_shared(271910,1);
   perform pg_advisory_xact_lock_shared(271912,1);
 end if;
 perform pg_advisory_xact_lock(hashtextextended(u::text,20261210));
 select m.club_id,p.id into c,me from hunter_clubs.members m
   join hunter_clubs.hub_profiles p using(hunter_id) where m.hunter_id=u;
 if c is null then
   if p_action='read' then
     if not hunter_clubs.hub_allowed(u,null,true) then
       raise exception 'Club discovery unavailable.' using errcode='42501';
     end if;
     return hunter_clubs.hub_directory(u,p_payload);
   end if;
   if p_action not in ('join','apply','cancel') then
     raise exception 'Club membership required.' using errcode='42501';
   end if;
   if p_action='cancel' then
     delete from hunter_clubs.hub_applications where applicant=u and club_id=ref and state<>'declined';
     if not hunter_clubs.hub_allowed(u,null,true) then
       raise exception 'Club discovery unavailable.' using errcode='42501';
     end if;
     return hunter_clubs.hub_directory(u,'{}');
   end if;
   if not hunter_clubs.hub_label_ok(alias_name,'player') then
     raise exception 'Choose a safe Seeker name.' using errcode='22023';
   end if;
   select invite_code into invitation from hunter_clubs.clubs where id=ref for no key update;
   select * into b from hunter_clubs.hub_boards where club_id=ref;
   if b.club_id is null or b.mode='private' or not hunter_clubs.hub_allowed(u,ref,true)
      or not exists(select 1 from hunter_clubs.members where club_id=ref) then
     raise exception 'Club unavailable.' using errcode='42501';
   end if;
   if (select count(*) from hunter_clubs.members where club_id=ref)>=30 then
     raise exception 'This club is full.' using errcode='22023';
   end if;
   select * into app from hunter_clubs.hub_applications
     where applicant=u and club_id=ref and created_at>now()-interval '7 days';
   if p_action='apply' then
     if b.mode<>'request' then raise exception 'Club unavailable.' using errcode='42501'; end if;
     delete from hunter_clubs.hub_applications where (applicant=u or club_id=ref)
       and created_at<=now()-interval '7 days';
     if app.id is not null or (select count(*) from hunter_clubs.hub_applications
       where applicant=u and state<>'declined')>=3 or (select count(*) from hunter_clubs.hub_applications
       where club_id=ref and state='pending')>=30 then
       raise exception 'Request limit reached.' using errcode='P0001';
     end if;
     insert into hunter_clubs.hub_applications(applicant,club_id,nickname) values(u,ref,alias_name);
     return hunter_clubs.hub_directory(u,'{}');
   end if;
   if b.mode='request' and (app.state is distinct from 'approved' or app.nickname is distinct from alias_name) then
     raise exception 'Approval required.' using errcode='42501';
   end if;
   -- Membership and all invite-mode checks run through the original join.
   -- Never return the internal invite or automatically award an invite bonus.
   perform hunter_clubs.manage('join',invitation,alias_name);
   return hunter_clubs.hub_state(u,ref);
 end if;

 if p_action='read' then
   if not hunter_clubs.hub_allowed(u,c,false) then
     raise exception 'Club unavailable.' using errcode='42501';
   end if;
   return hunter_clubs.hub_state(u,c);
 end if;
 if p_payload->>'club' is distinct from c::text then
   raise exception 'Club membership changed.' using errcode='42501';
 end if;
 -- Members may inspect public listings without leaving their current club.
 -- Recheck both permissions and return only the directory projection.
 if p_action='browse' then
   if not hunter_clubs.hub_allowed(u,c,false) or not hunter_clubs.hub_allowed(u,null,true) then
     raise exception 'Club discovery unavailable.' using errcode='42501';
   end if;
   return hunter_clubs.hub_directory(u,p_payload);
 end if;
 perform id from hunter_clubs.clubs where id=c for no key update;
 select * into b from hunter_clubs.hub_boards where club_id=c;
 if not hunter_clubs.hub_allowed(u,c,false) then
   raise exception 'Club unavailable.' using errcode='42501';
 end if;
 select hunter_id into leader from hunter_clubs.members where club_id=c order by joined_at,hunter_id limit 1;
 if p_action in ('settings','approve','decline','announce','poll') and leader is distinct from u then
   raise exception 'Leader required.' using errcode='42501';
 end if;
 if p_action in ('settings','profile') and coalesce(interest,'') not in
   ('social','competitive','collectors','raids','casual','beginner') then
   raise exception 'Invalid play style.' using errcode='22023';
 end if;
 if p_action in ('post','announce') and not (p_action='announce' and coalesce(phrase_id,'-')='')
    and coalesce(phrase_id,'') not in
    ('hello','welcome','gg','nice','thanks','battle','hunt','scan','help','ready','cheer','goal','team','rematch','wellplayed') then
   raise exception 'Choose a preset phrase.' using errcode='22023';
 end if;

 case p_action
 when 'settings' then
   if coalesce(kind,'') not in ('private','open','request')
     or coalesce(lang,'') not in ('any','en','es','fr','de','it','pt','ja','ko','zh')
     or coalesce(hours_utc,'') not in ('any','00','06','12','18')
     or coalesce(crest,'') not in ('sun','wave','bolt','leaf','moon','flame') then
     raise exception 'Invalid club settings.' using errcode='22023';
   end if;
   if kind<>'private' and (not hunter_clubs.hub_listable(c) or not hunter_clubs.hub_allowed(u,c,true)) then
     raise exception 'This club is invite-only.' using errcode='42501';
   end if;
   if b.mode<>kind then delete from hunter_clubs.hub_applications where club_id=c; end if;
   update hunter_clubs.hub_boards set mode=kind,style=interest,language=lang,hours=hours_utc,emblem=crest
     where club_id=c;
 when 'approve','decline' then
   select * into app from hunter_clubs.hub_applications
     where id=ref and club_id=c and state='pending' and created_at>now()-interval '7 days' for update;
   if b.mode<>'request' or app.id is null or not hunter_clubs.hub_allowed(app.applicant,c,true) then
     raise exception 'Request unavailable.' using errcode='42501';
   end if;
   update hunter_clubs.hub_applications set state=case when p_action='approve' then 'approved' else 'declined' end
     where id=ref;
 when 'profile' then
   -- A preference, never a claim of ownership or an editable nickname.
   if favourite_name is null or favourite_name not in ('',
     'Emberfang','Blazetail','Infernodrake','Tideclaw','Riptalon','Abyssalord',
     'Voltrix','Stormvex','Thundermaw','Mossback','Briarhorn','Elderbloom',
     'Terravex','Cragclaw','Tremormaw','Frosthorn','Glacierfang','Frosttitan',
     'Gravolith','Bouldrake','Monolithorn','Zephyris','Gustrel','Tempestalon',
     'Luminala','Prismwing','Solmystra','Ferravex','Gearmantis','Steelarchon',
     'Virofang','Venomcoil','Scorpionyx','Psionyx','Nebuloom','Astralume',
     'Cindercub','Lavabastion','Volcanox','Cindergeist','Mourveil','Smokewraith',
     'Razorfinn','Coralith','Reefrazor','Aquavelle','Pearlora','Tidalume',
     'Lavathan','Krakenor','Oaklord','Thundoraptor') then
     raise exception 'Choose a Scanborn.' using errcode='22023';
   end if;
   update hunter_clubs.hub_profiles set style=interest,favourite=favourite_name where id=me;
 when 'mute','unmute' then
   select m.hunter_id into person from hunter_clubs.members m join hunter_clubs.hub_profiles p using(hunter_id)
     where p.id=ref and m.club_id=c and m.hunter_id<>u;
   if person is null then raise exception 'Member unavailable.' using errcode='42501'; end if;
   if p_action='mute' then
     insert into hunter_clubs.hub_mutes values(u,person) on conflict do nothing;
   else
     delete from hunter_clubs.hub_mutes where listener=u and speaker=person;
   end if;
 when 'post' then
   if p_payload->>'target' is not null then
     select p.id into target_ref from hunter_clubs.members m join hunter_clubs.hub_profiles p using(hunter_id)
       where m.club_id=c and m.hunter_id<>u and p.id::text=p_payload->>'target';
     if target_ref is null then raise exception 'Member unavailable.' using errcode='42501'; end if;
   end if;
   if p_payload->>'startsAt' is not null then
     if phrase_id not in ('battle','hunt','scan') or p_payload->>'startsAt' !~
         '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}([.][0-9]{1,6})?Z$' then
       raise exception 'Invalid event time.' using errcode='22023';
     end if;
     begin
       start_time:=(p_payload->>'startsAt')::timestamptz;
     exception when data_exception then
       raise exception 'Invalid event time.' using errcode='22023';
     end;
     if start_time<=now() or start_time>now()+interval '7 days' then
       raise exception 'Invalid event time.' using errcode='22023';
     end if;
     if (select count(*) from hunter_clubs.hub_posts where club_id=c and starts_at>now())>=12
        or (select count(*) from hunter_clubs.hub_posts where author=me and starts_at>now())>=3 then
       raise exception 'Meetup limit reached.' using errcode='P0001';
     end if;
   end if;
   update hunter_clubs.hub_profiles set last_post=clock_timestamp() where id=me
     and (last_post is null or last_post<=clock_timestamp()-interval '5 seconds');
   if not found then raise exception 'Wait five seconds between posts.' using errcode='P0001'; end if;
   insert into hunter_clubs.hub_posts(club_id,author,target,phrase,starts_at)
     values(c,me,target_ref,phrase_id,start_time);
   -- Bound storage even for a busy club. Keep imminent events as well
   -- as the most recent feed while expiring stale content.
   delete from hunter_clubs.hub_posts where id in (
     select id from hunter_clubs.hub_posts where club_id=c and (starts_at is null or starts_at<=now())
     order by created_at desc,id offset 80
   ) or (club_id=c and created_at<=now()-interval '7 days');
 when 'react' then
   if coalesce(emoji,'-') not in ('','heart','star','fire','clap') then
     raise exception 'Choose a reaction.' using errcode='22023';
   end if;
   if not exists(select 1 from hunter_clubs.hub_posts z where z.id=ref and z.club_id=c
       and z.created_at>now()-interval '7 days' and not exists(
         select 1 from hunter_clubs.hub_mutes x join hunter_clubs.hub_profiles p on p.hunter_id=x.speaker
         where x.listener=u and p.id in (z.author,z.target))) then
     raise exception 'Post unavailable.' using errcode='42501';
   end if;
   if emoji='' then
     delete from hunter_clubs.hub_reactions where post=ref and author=me;
   else
     insert into hunter_clubs.hub_reactions(post,author,reaction) values(ref,me,emoji)
       on conflict(post,author) do update set reaction=excluded.reaction;
   end if;
 when 'announce' then
   update hunter_clubs.hub_boards set announcement=nullif(phrase_id,'') where club_id=c;
 when 'poll' then
   if coalesce(topic_id,'-') not in ('','focus','hour','event') then
     raise exception 'Choose a poll.' using errcode='22023';
   end if;
   update hunter_clubs.hub_boards set topic=nullif(topic_id,''),
     poll_id=case when topic_id<>'' then gen_random_uuid() end where club_id=c;
   update hunter_clubs.hub_profiles p set vote=null from hunter_clubs.members m
     where p.hunter_id=m.hunter_id and m.club_id=c and p.vote is not null;
 when 'vote' then
   if b.poll_id is distinct from ref or coalesce(p_payload->>'choice','') not in ('0','1','2') then
     raise exception 'Invalid vote.' using errcode='22023';
   end if;
   update hunter_clubs.hub_profiles set vote=(p_payload->>'choice')::integer where id=me;
 else
   raise exception 'Club membership changed.' using errcode='42501';
 end case;
 return hunter_clubs.hub_state(u,c);
end $$;

create function public.scanborn_club_hub(p_expected uuid, p_action text, p_payload jsonb default '{}')
returns jsonb language sql security invoker set search_path='' as $$
  select hunter_clubs.hub(p_expected,p_action,p_payload)
$$;

revoke all on function hunter_clubs.hub_title(uuid,text,text), hunter_clubs.hub_label_ok(text,text),
 hunter_clubs.hub_active(uuid), hunter_clubs.hub_allowed(uuid,uuid,boolean),
 hunter_clubs.hub_membership(), hunter_clubs.hub_listable(uuid),
 hunter_clubs.hub_directory(uuid,jsonb), hunter_clubs.hub_state(uuid,uuid),
 hunter_clubs.hub(uuid,text,jsonb), public.scanborn_club_hub(uuid,text,jsonb)
 from public, anon, authenticated, service_role;
grant execute on function hunter_clubs.hub(uuid,text,jsonb), public.scanborn_club_hub(uuid,text,jsonb) to authenticated;
commit;
