drop policy "Tout le monde voit les photos des articles" on storage.objects;
drop policy "L'équipe voit les photos des articles" on storage.objects;
create policy "L'équipe voit les photos des articles" on storage.objects
  for select to authenticated using (bucket_id = 'articles' and (select public.est_membre((select auth.uid()))));

revoke all on public.user_roles from anon;
revoke all on public.equipe_membres from anon;
revoke insert, update, delete, truncate, references, trigger on public.articles from anon;

create or replace function public.equipe_verifier_dernier_admin(_email text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform 1 from public.equipe_membres where role = 'admin' for update;
  if exists (select 1 from public.equipe_membres where email = _email and role = 'admin' and user_id is not null)
     and (select count(*) from public.equipe_membres where role = 'admin' and user_id is not null) <= 1 then
    raise exception 'Il doit rester au moins un administrateur.';
  end if;
end $$;