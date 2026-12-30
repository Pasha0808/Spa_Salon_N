-- Apply after specials-presentation.sql. The first offer stays in its original
-- columns. All offers use the existing editor policy and one page revision.
begin;
alter table public.salon_special add column if not exists additional_specials jsonb
  not null default '[]'::jsonb
  check (jsonb_typeof(additional_specials) = 'array'
    and jsonb_array_length(additional_specials) <= 4
    and octet_length(additional_specials::text) <= 65536);
grant update (additional_specials) on public.salon_special to authenticated;
commit;
