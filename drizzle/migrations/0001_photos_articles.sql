create policy "Tout le monde voit les photos des articles" on storage.objects
  for select to anon using (bucket_id = 'articles');
create policy "L'équipe voit les photos des articles" on storage.objects
  for select to authenticated using (bucket_id = 'articles');
create policy "L'équipe ajoute des photos d'articles" on storage.objects
  for insert to authenticated with check (bucket_id = 'articles' and (select public.est_membre((select auth.uid()))));
create policy "L'équipe remplace des photos d'articles" on storage.objects
  for update to authenticated using (bucket_id = 'articles' and (select public.est_membre((select auth.uid()))))
  with check (bucket_id = 'articles' and (select public.est_membre((select auth.uid()))));
create policy "L'équipe supprime des photos d'articles" on storage.objects
  for delete to authenticated using (bucket_id = 'articles' and (select public.est_membre((select auth.uid()))));