create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare r public.app_role;
begin
  select role into r from public.equipe_membres where email = lower(new.email);
  if not found then
    raise exception 'Adresse non autorisée';
  end if;
  update public.equipe_membres set user_id = new.id where email = lower(new.email);
  insert into public.user_roles (user_id, role) values (new.id, r)
    on conflict (user_id) do update set role = excluded.role;
  return new;
end $$;