-- Run once in the salon's Supabase project. No user receives access by default.
begin;

create table public.specials_editors (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.specials_editors enable row level security;
revoke all on public.specials_editors from public, anon, authenticated;
grant select on public.specials_editors to authenticated;
create policy "Editors can check their own access" on public.specials_editors
  for select to authenticated using (user_id = (select auth.uid()));

-- A single revision covers the copy and the pointer to a completed upload.
create table public.salon_special (
  id integer primary key check (id = 1),
  revision integer not null default 0,
  heading text check (length(trim(heading)) between 1 and 120),
  message text check (length(trim(message)) between 1 and 500),
  description text check (length(trim(description)) between 1 and 1500),
  image text check (image ~ '^[0-9a-f-]{36}\.(jpg|png|webp)$'),
  check (revision = 0 or (heading is not null and message is not null and description is not null))
);
insert into public.salon_special (id) values (1);
alter table public.salon_special enable row level security;
revoke all on public.salon_special from public, anon, authenticated;
grant select on public.salon_special to anon, authenticated;
grant update (heading,message,description,image,revision) on public.salon_special to authenticated;
create policy "Anyone can read the published special" on public.salon_special
  for select to anon, authenticated using (true);
create policy "Only editors can publish" on public.salon_special
  for update to authenticated using (exists (select 1 from public.specials_editors));

-- The publishable key is served separately from source control. Only the
-- project owner manages site-config. Staff uploads always use unique names.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-config', 'site-config', true, 1024, array['text/plain']),
       ('specials', 'specials', true, 6291456, array['image/jpeg','image/png','image/webp']);
create policy "Editors can add flyers" on storage.objects for insert to authenticated
  with check (bucket_id = 'specials' and name ~ '^[0-9a-f-]{36}\.(jpg|png|webp)$'
              and exists (select 1 from public.specials_editors));
commit;
