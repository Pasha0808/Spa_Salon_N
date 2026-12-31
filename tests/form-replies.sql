-- Local test database only, after form-limits.sql and form-replies.sql.
-- Test data is rolled back. The existing throttle is separate from this budget.
begin;
do $$
begin
  assert not exists(select from public.form_attempts);
  assert not exists(select from public.form_reply_slots);
  assert not has_function_privilege('anon', 'public.reserve_form_reply(uuid)', 'EXECUTE');
  assert not has_function_privilege('authenticated', 'public.reserve_form_reply(uuid)', 'EXECUTE');
end;
$$;
set local role service_role;
do $$
declare
  first_id uuid := gen_random_uuid();
begin
  -- Previous UTC day's sends must not use today's reply budget.
  insert into public.form_attempts(attempted_at, sender_hash)
    values (date_trunc('day', now(), 'UTC') - interval '1 minute', repeat('a',64));
  insert into public.form_reply_slots(staff_email_id, reserved_at)
    values (gen_random_uuid(), date_trunc('day', now(), 'UTC') - interval '1 minute');
  insert into public.form_attempts(sender_hash) values (repeat('b',64));
  assert public.reserve_form_reply(first_id);
  assert not public.reserve_form_reply(first_id);
  for i in 2..40 loop
    insert into public.form_attempts(sender_hash) values (repeat('b',64));
    assert public.reserve_form_reply(gen_random_uuid());
  end loop;
  assert not public.reserve_form_reply(gen_random_uuid());
  -- Simulate staff attempts spread over the day for the separate throttle.
  delete from public.form_attempts;
  insert into public.form_attempts(attempted_at, sender_hash)
    select now() - interval '2 hours', repeat('a',64) from generate_series(1,40);
  assert public.allow_form_attempt(repeat('c',64));
end;
$$;
rollback;
