-- Run once after form-limits.sql, before enabling website replies.
-- No names, email addresses or messages. One slot per accepted staff email.
begin;
create table public.form_reply_slots (
  staff_email_id uuid primary key,
  reserved_at timestamptz not null default now()
);
alter table public.form_reply_slots enable row level security;
revoke all on public.form_reply_slots from public, anon, authenticated;
grant select, insert, delete on public.form_reply_slots to service_role;

create function public.reserve_form_reply(staff_id uuid) returns boolean
language plpgsql security invoker set search_path = '' as $$
declare
  midnight timestamptz := date_trunc('day', now(), 'UTC');
  used integer;
begin
  -- Serialize concurrent checks with both new attempts and other replies.
  lock table public.form_attempts, public.form_reply_slots in share row exclusive mode;
  delete from public.form_reply_slots where reserved_at < now() - interval '24 hours';

  -- Each allowed attempt already reserves one staff send. Failed attempts
  -- and failed replies count conservatively so staff keep priority.
  select (select count(*) from public.form_attempts where attempted_at >= midnight)
       + (select count(*) from public.form_reply_slots where reserved_at >= midnight)
    into used;
  if used >= 80 then return false; end if;

  insert into public.form_reply_slots(staff_email_id) values (staff_id)
    on conflict do nothing;
  return found;
end;
$$;
revoke all on function public.reserve_form_reply(uuid) from public, anon, authenticated;
grant execute on function public.reserve_form_reply(uuid) to service_role;
commit;
