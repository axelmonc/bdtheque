-- 1) Créez le compte admin (Authentication > Users) et désactivez les inscriptions.
-- 2) Remplacez ADMIN_UUID par l'identifiant de ce compte, puis exécutez.
create table comics (
  id uuid primary key default gen_random_uuid(),
  isbn text, series text not null default '', volume int, title text not null default '',
  writer text, artist text, publisher text, year int, cover_url text,
  location text not null default '',
  status text not null default 'En rayon' check (status in ('En rayon','Prêté','À vendre')),
  notes text, created_at timestamptz not null default now()
);
alter table comics enable row level security;
grant select on comics to anon, authenticated;
grant insert, update, delete on comics to authenticated;
create policy lecture on comics for select using (true);
create policy admin on comics for all to authenticated
  using (auth.uid() = '4bd57a69-6024-4228-9e42-f8d83a1c4156') with check (auth.uid() = '4bd57a69-6024-4228-9e42-f8d83a1c4156');
insert into storage.buckets (id, name, public) values ('covers','covers',true);
create policy covers_admin on storage.objects for all to authenticated
  using (bucket_id = 'covers' and auth.uid() = '4bd57a69-6024-4228-9e42-f8d83a1c4156')
  with check (bucket_id = 'covers' and auth.uid() = '4bd57a69-6024-4228-9e42-f8d83a1c4156');
