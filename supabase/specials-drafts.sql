-- Run once after specials-multiple.sql. Private drafts never go in the public row.
begin;
create table public.specials_drafts (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  version uuid not null default gen_random_uuid(),
  saved_at timestamptz not null default now(),
  base_revision integer not null check (base_revision >= 0),
  offers jsonb not null check (jsonb_typeof(offers) = 'array'
    and jsonb_array_length(offers) between 1 and 5
    and octet_length(offers::text) <= 98304)
);
alter table public.specials_drafts enable row level security;
revoke all on public.specials_drafts from public, anon, authenticated;
grant select, delete, insert (version,saved_at,base_revision,offers),
  update (version,saved_at,base_revision,offers) on public.specials_drafts to authenticated;
create policy "Editors manage their own draft" on public.specials_drafts
  for all to authenticated using (user_id = (select auth.uid())
    and exists (select 1 from public.specials_editors));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('specials-drafts','specials-drafts',false,6291456,
  array['image/jpeg','image/png','image/webp']);
create policy "Editors add private draft photos" on storage.objects
  for insert to authenticated with check (bucket_id = 'specials-drafts'
    and name ~ '^[0-9a-f-]{36}\.(jpg|png|webp)$'
    and exists (select 1 from public.specials_editors));
create policy "Editors read their draft photos" on storage.objects
  for select to authenticated using (bucket_id = 'specials-drafts'
    and owner_id = (select auth.uid()::text)
    and exists (select 1 from public.specials_editors));
create policy "Editors remove their draft photos" on storage.objects
  for delete to authenticated using (bucket_id = 'specials-drafts'
    and owner_id = (select auth.uid()::text)
    and exists (select 1 from public.specials_editors));
commit;
