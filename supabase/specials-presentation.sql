-- Apply after specials.sql. Retain the existing editor policy and revision guard.
begin;
alter table public.salon_special add column if not exists presentation jsonb
  not null default '{}'::jsonb
  check (jsonb_typeof(presentation) = 'object' and octet_length(presentation::text) <= 2048);
grant update (presentation) on public.salon_special to authenticated;

-- Only replace the unchanged review site's original holiday introduction.
-- A newer publication or replacement image must win.
update public.salon_special
set heading = 'HOLIDAYS SPIRIT SPECIALS',
    message = $flyer$WINTER HERBS AROMATHERAPY MASSAGE 60 MIN $99
HEAD TO TOES CBD RELAXATION MASSAGE 75MIN $149
CHOCOLATE MINT GLOWING FACIAL 60 MIN $99
DERMA PLANNING 24 CARRAT GOLD FACIAL 75MIN $149
JUNIPER WRAP VICHY SHOWER 60MIN $99

Book your appointment
410-653-2769
nehathreading.com$flyer$,
    description = 'Holiday flyer with holly and snowflakes. All five offers are listed alongside.',
    revision = revision + 1
where id = 1 and revision = 5 and image is null
  and heading = 'Our current specials and offers'
  and message = 'Have a question? We’d love to hear from you.';
commit;
