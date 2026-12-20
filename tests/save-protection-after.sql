do $$
declare u uuid:='00000000-0000-0000-0000-000000000001'; other uuid:='00000000-0000-0000-0000-000000000002'; i int; bad jsonb; invalid jsonb[];
begin
 if exists ((select * from initial_saves) except (select * from public.player_saves)) then raise exception 'Migration changed current saves'; end if;
 if (select count(*) from private.scanborn_save_history) <> 2 then raise exception 'Baseline not retained'; end if;
 if exists(select 1 from initial_saves s left join private.scanborn_save_history h on h.user_id=s.user_id and h.revision=s.revision where h.payload is distinct from s.payload or h.saved_at is distinct from s.updated_at) then raise exception 'Baseline mismatch'; end if;
 invalid := array['{}'::jsonb, jsonb_set(public.fixture_save(1),'{version}','"45"'),
 jsonb_set(public.fixture_save(1),'{data,monsterCollection}','"{}"'),
 jsonb_set(public.fixture_save(1),'{data,monsterInventory}','"not-json"'),
 public.fixture_save(1) #- '{data,monsterBestiary}',
 jsonb_set(public.fixture_save(1),'{data,monsterInventory}','{}'),
 jsonb_set(public.fixture_save(1),'{data,extra}','null')];
 foreach bad in array invalid loop
   begin update public.player_saves set payload=bad,revision=revision+1 where user_id=u;
     raise exception 'Invalid payload accepted'; exception when check_violation then null; end;
 end loop;
 begin update public.player_saves set schema_version=46 where user_id=u; raise exception 'Invalid version accepted';
 exception when check_violation then null; end;
 if (select revision from public.player_saves where user_id=u) <> 1 then raise exception 'Failed write altered revision'; end if;
 for i in 2..8 loop update public.player_saves set payload=public.fixture_save(i),revision=i where user_id=u; end loop;
 if (select array_agg(revision order by revision) from private.scanborn_save_history where user_id=u) is distinct from array[3,4,5,6,7]::bigint[] then raise exception 'History retention incorrect'; end if;
 if (select payload from private.scanborn_save_history where user_id=u and revision=7) is distinct from public.fixture_save(7) then raise exception 'Prior snapshot incorrect'; end if;
 if (select payload from public.player_saves where user_id=other) is distinct from public.fixture_save(20) then raise exception 'Other player altered'; end if;
 if (select count(*) from private.scanborn_save_history where user_id=other)<>1 then raise exception 'Other history altered'; end if;
 if has_table_privilege('authenticated','private.scanborn_save_history','SELECT,INSERT,UPDATE,DELETE')
 or has_table_privilege('anon','private.scanborn_save_history','SELECT,INSERT,UPDATE,DELETE')
 or has_table_privilege('service_role','private.scanborn_save_history','SELECT,INSERT,UPDATE,DELETE')
 or has_function_privilege('authenticated','private.scanborn_archive_save()','EXECUTE')
 or has_function_privilege('anon','private.scanborn_guard_save()','EXECUTE')
 then raise exception 'History or trigger permission exposed'; end if;
 if not (select relrowsecurity from pg_class where oid='private.scanborn_save_history'::regclass) then raise exception 'History RLS absent'; end if;
 delete from auth.users where id=other;
 if exists(select 1 from private.scanborn_save_history where user_id=other) then raise exception 'Account deletion history retained'; end if;
end $$;
select 'Save validation, baseline preservation, rollback safety, retention, access and deletion tests passed' as result;
