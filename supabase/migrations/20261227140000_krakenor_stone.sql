-- One non-purchasable Sky Vault award per account. Reuse the existing private
-- ledger and conversion transaction. A spent row remains the claim receipt.
begin;

-- Optional one-use reference when importing a guest's victory. Ordinary
-- account victories and any future purchase units leave this column null.
alter table private.radiant_stones add column krakenor_guest_ticket uuid unique;

create function private.scanborn_claim_krakenor_stone(p_expected_user uuid, p_story jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  hunter uuid := scanborn_gifting.require_user();
  unit text := 'story:krakenor:' || hunter::text;
  ticket uuid;
  monsters jsonb;
  available boolean;
  ineligible constant jsonb := '{"status":"ineligible","available":false}';
begin
  if hunter is distinct from p_expected_user then
    raise exception 'Account changed' using errcode = '42501';
  end if;

  -- The Lost Chart is a device-local game. Validate its milestone chain,
  -- including pre-expansion wins. This is a consistency check, not a
  -- server-authoritative simulation of an offline battle. Store no save copy.
  if p_story is null or pg_column_size(p_story) > 131072
     or p_story ?| array['preview','previewMode','finalePreview']
     or not (p_story @> '{
       "stage":4,"forged":true,"rang":true,"shell":true,"visited":true,
       "wins":["rivenReef","nella"],"advice":true,"crest":true,"message":true,
       "fire":{"won":true,"crown":true}, "wood":{"victory":true,"read":true},
       "storm":{"won":true}, "ice":{"won":true,"decoded":true},
       "wind":{"won":true,"read":true}, "iron":{"won":true,"home":true},
       "fen":{"won":true}, "dusk":{"won":true,"done":true}, "star":{"won":true},
       "deep":{"won":true,"done":true}, "kiln":{"won":true,"done":true},
       "origin":{"bridge":true,"won":true,"knocks":3,"answer":true,"done":true},
       "roads":{"won":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14]},
       "finale":{"arrived":true,"met":true,"seals":["reef","crater","hollow"],
                 "open":true,"won":true}
     }'::jsonb) then
    return ineligible;
  end if;
  if (p_story#>>'{storm,reply}' in ('lyra','terra')
      and p_story#>>'{fen,plant}' in ('wood','fen')
      and p_story#>>'{star,reply}' in ('map','warn')
      and jsonb_array_length(p_story#>'{roads,won}') = 15
      and jsonb_array_length(p_story#>'{finale,seals}') = 3
      and p_story#>'{origin,lit}' = case p_story#>>'{kiln,call}'
        when 'home' then '["west","east","north"]'::jsonb
        when 'below' then '["east","west","north"]'::jsonb
      end) is not true then
    return ineligible;
  end if;
  if (p_story->'finale') ?| array['knockVersion','echoes'] and
     (p_story#>'{finale,knockVersion}' is distinct from '1'::jsonb
      or p_story#>'{finale,echoes}' is distinct from '5'::jsonb) then
    return ineligible;
  end if;
  if p_story ? 'guest_ticket' then
    if (p_story->>'guest_ticket' ~* '^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$') is not true then
      return ineligible;
    end if;
    ticket := (p_story->>'guest_ticket')::uuid;
  end if;

  -- A local guest must have synced an actual collection to this account.
  -- This RPC never rewrites the cloud payload or advances its revision.
  begin
    select (payload#>>'{data,monsterCollection}')::jsonb into monsters
      from public.player_saves
     where user_id = hunter and schema_version = 45
       and payload @> '{"format":"monster-hunter","version":45}'::jsonb
       and jsonb_typeof(payload#>'{data,monsterCollection}') = 'string';
  exception when data_exception then
    return ineligible;
  end;
  if jsonb_typeof(monsters) is distinct from 'array' then return ineligible; end if;
  if not exists (
    select 1 from jsonb_array_elements(monsters) m
     where jsonb_typeof(m->'barcode') = 'string'
       and length(trim(m->>'barcode')) between 1 and 256
       and coalesce(m->>'donated','false') = 'false'
       and private.radiant_species(m->>'familyId',m->>'name')
  ) then
    return ineligible;
  end if;

  -- Both unique keys participate in the same atomic insert. A conflict can
  -- mean either a retry from this account or a ticket redeemed elsewhere.
  insert into private.radiant_stones(purchase_unit,user_id,krakenor_guest_ticket)
    values(unit,hunter,ticket) on conflict do nothing;
  if found then
    return jsonb_build_object('status','issued','available',true);
  end if;
  if ticket is not null and exists (
    select 1 from private.radiant_stones where krakenor_guest_ticket = ticket and user_id <> hunter
  ) then
    return ineligible;
  end if;
  select spent_at is null into available from private.radiant_stones
   where purchase_unit = unit and user_id = hunter;
  if not found then return ineligible; end if;
  return jsonb_build_object('status','already_claimed','available',available);
end
$$;

create function public.scanborn_claim_krakenor_stone(p_expected_user uuid, p_story jsonb)
returns jsonb language sql security invoker set search_path = '' as $$
  select private.scanborn_claim_krakenor_stone(p_expected_user,p_story)
$$;
revoke all on function private.scanborn_claim_krakenor_stone(uuid,jsonb),
  public.scanborn_claim_krakenor_stone(uuid,jsonb) from public, anon, authenticated, service_role;
grant execute on function private.scanborn_claim_krakenor_stone(uuid,jsonb),
  public.scanborn_claim_krakenor_stone(uuid,jsonb) to authenticated;
commit;
