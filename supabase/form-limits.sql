-- Website review throttling. No request contents or raw contact information.
begin;
create table public.form_attempts (
  attempted_at timestamptz not null default now(),
  sender_hash text not null check (length(sender_hash) = 64)
);
alter table public.form_attempts enable row level security;
revoke all on public.form_attempts from public, anon, authenticated;
grant select, insert, delete on public.form_attempts to service_role;

create function public.allow_form_attempt(fingerprint text) returns boolean
language plpgsql security invoker set search_path = '' as $$
begin
  -- Serialize the count and insert across concurrent function instances.
  lock table public.form_attempts in share row exclusive mode;
  delete from public.form_attempts where attempted_at < now() - interval '24 hours';
  if (select count(*) >= 80
      or count(*) filter (where attempted_at > now() - interval '1 hour') >= 20
      or count(*) filter (where sender_hash = fingerprint
                          and attempted_at > now() - interval '10 minutes') >= 5
      from public.form_attempts) then
    return false;
  end if;
  insert into public.form_attempts(sender_hash) values (fingerprint);
  return true;
end;
$$;
revoke all on function public.allow_form_attempt(text) from public, anon, authenticated;
grant execute on function public.allow_form_attempt(text) to service_role;
commit;
