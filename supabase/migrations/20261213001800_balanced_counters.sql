-- Change only Balanced combat. Do not switch rules during a queued or live duel.
lock table seeker_arena.duels in share row exclusive mode;
do $$
begin
 if exists(select from seeker_arena.duels where mode='balanced' and phase in ('active','waiting')) then
  raise exception 'Wait for Balanced matches to finish';
 end if;
end $$;

create or replace function seeker_arena.damage(move text, opposing text, family text, enemy text)
returns integer language sql immutable set search_path='' as $function$
 select case move when 'Guard' then case opposing when 'Quick Strike' then 18 else 5 end
 when 'Quick Strike' then case opposing when 'Guard' then 6 when 'Elemental Strike' then 28 else 18 end
 else (case opposing when 'Guard' then 21 when 'Quick Strike' then 12 else 23 end) +
  case when (seeker_arena.element(family)+1)%4=seeker_arena.element(enemy) then 4 else 0 end end;
$function$;

-- Abort the transaction if the counter cycle or affinity bonus drifts.
do $$
declare
 moves text[]:=array['Quick Strike','Guard','Elemental Strike'];
 damage integer[][]:=array[[18,6,28],[18,5,5],[12,21,23]];
begin
 for i in 1..3 loop
  for j in 1..3 loop
   if seeker_arena.damage(moves[i],moves[j],'fire','water') is distinct from damage[i][j]
    or seeker_arena.damage(moves[i],moves[j],'fire','nature') is distinct from
      (damage[i][j]+case when i=3 then 4 else 0 end) then
    raise exception 'Unexpected Balanced damage';
   end if;
  end loop;
 end loop;
end $$;
