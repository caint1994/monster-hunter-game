create table private.daily_barcode_scans (
  user_id uuid not null references auth.users(id) on delete cascade,
  barcode text not null,
  scan_day date not null,
  request_id uuid not null,
  primary key (user_id, barcode)
);

alter table private.daily_barcode_scans enable row level security;
revoke all on private.daily_barcode_scans from public, anon, authenticated;

create function private.register_daily_barcode_scan(code text, request uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  hunter uuid := auth.uid();
  today date := (statement_timestamp() at time zone 'UTC')::date;
  checksum integer := 0;
begin
  if hunter is null or not exists (
    select 1 from auth.users where id = hunter and email_confirmed_at is not null
  ) then
    raise exception 'Verified account required' using errcode = '42501';
  end if;
  if request is null or code is null or code !~ '^[0-9]{13}$' then
    raise exception 'Invalid barcode or scan request' using errcode = '22023';
  end if;
  for digit in 1..13 loop
    checksum := checksum + substr(code, digit, 1)::integer *
      case when digit % 2 = 0 then 3 else 1 end;
  end loop;
  if checksum % 10 <> 0 then
    raise exception 'Invalid barcode checksum' using errcode = '22023';
  end if;

  -- Reuse the same row on a new day. A retry with the original request ID
  -- can recover a response that was lost after the scan was recorded.
  insert into private.daily_barcode_scans as scans (user_id, barcode, scan_day, request_id)
  values (hunter, code, today, request)
  on conflict (user_id, barcode) do update
    set scan_day = excluded.scan_day, request_id = excluded.request_id
    where scans.scan_day < excluded.scan_day
       or (scans.scan_day = excluded.scan_day and scans.request_id = excluded.request_id);
  return found;
end;
$$;

revoke all on function private.register_daily_barcode_scan(text, uuid) from public, anon, authenticated;
grant execute on function private.register_daily_barcode_scan(text, uuid) to authenticated;

create function public.register_daily_barcode_scan(p_barcode text, p_request_id uuid)
returns boolean language sql security invoker set search_path = '' as $$
  select private.register_daily_barcode_scan(p_barcode, p_request_id);
$$;

revoke all on function public.register_daily_barcode_scan(text, uuid) from public, anon, authenticated;
grant execute on function public.register_daily_barcode_scan(text, uuid) to authenticated;
