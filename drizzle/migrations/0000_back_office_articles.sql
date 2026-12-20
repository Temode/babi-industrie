-- Rôles
create type public.app_role as enum ('admin', 'redacteur');
create type public.article_statut as enum ('brouillon', 'publie');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  role public.app_role not null
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
create or replace function public.est_membre(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;
revoke execute on function public.est_membre(uuid) from public, anon;
grant execute on function public.est_membre(uuid) to authenticated, service_role;

create policy "Chacun lit son rôle, un administrateur les lit tous" on public.user_roles
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

-- Équipe : adresses autorisées à créer un compte
create table public.equipe_membres (
  email text primary key check (email = lower(email)),
  role public.app_role not null default 'redacteur',
  user_id uuid unique,
  ajoute_le timestamptz not null default now()
);
grant select on public.equipe_membres to authenticated;
grant all on public.equipe_membres to service_role;
alter table public.equipe_membres enable row level security;
create policy "Un administrateur lit l'équipe, chacun lit sa ligne" on public.equipe_membres
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

insert into public.equipe_membres (email, role) values
  ('terriumplus1@gmail.com', 'admin'),
  ('bintouu50@gmail.com', 'admin');

-- Création de compte réservée aux adresses de l'équipe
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
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Il doit toujours rester un administrateur ayant un compte
create or replace function public.equipe_verifier_dernier_admin(_email text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.equipe_membres where email = _email and role = 'admin' and user_id is not null)
     and (select count(*) from public.equipe_membres where role = 'admin' and user_id is not null) <= 1 then
    raise exception 'Il doit rester au moins un administrateur.';
  end if;
end $$;
revoke execute on function public.equipe_verifier_dernier_admin(text) from public, anon, authenticated;

create or replace function public.equipe_ajouter(_email text, _role public.app_role)
returns void language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(_email)); uid uuid;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Réservé aux administrateurs.'; end if;
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Adresse e-mail invalide.'; end if;
  if exists (select 1 from public.equipe_membres where email = e) then raise exception 'Cette adresse fait déjà partie de l''équipe.'; end if;
  select id into uid from auth.users where lower(email) = e;
  insert into public.equipe_membres (email, role, user_id) values (e, _role, uid);
  if uid is not null then
    insert into public.user_roles (user_id, role) values (uid, _role)
      on conflict (user_id) do update set role = excluded.role;
  end if;
end $$;

create or replace function public.equipe_definir_role(_email text, _role public.app_role)
returns void language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(_email)); uid uuid;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Réservé aux administrateurs.'; end if;
  if _role <> 'admin' then perform public.equipe_verifier_dernier_admin(e); end if;
  update public.equipe_membres set role = _role where email = e returning user_id into uid;
  if not found then raise exception 'Membre introuvable.'; end if;
  if uid is not null then update public.user_roles set role = _role where user_id = uid; end if;
end $$;

create or replace function public.equipe_retirer(_email text)
returns void language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(_email)); uid uuid;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'Réservé aux administrateurs.'; end if;
  perform public.equipe_verifier_dernier_admin(e);
  delete from public.equipe_membres where email = e returning user_id into uid;
  if not found then raise exception 'Membre introuvable.'; end if;
  if uid is not null then delete from public.user_roles where user_id = uid; end if;
end $$;

revoke execute on function public.equipe_ajouter(text, public.app_role) from public, anon;
revoke execute on function public.equipe_definir_role(text, public.app_role) from public, anon;
revoke execute on function public.equipe_retirer(text) from public, anon;
grant execute on function public.equipe_ajouter(text, public.app_role) to authenticated;
grant execute on function public.equipe_definir_role(text, public.app_role) to authenticated;
grant execute on function public.equipe_retirer(text) to authenticated;

-- Articles
create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  rubrique text not null check (rubrique in ('Entreprise', 'Recettes', 'Conseils', 'Engagements', 'Recrutement')),
  titre text not null,
  titre_rouge text not null default '',
  date_parution date not null default current_date,
  duree text not null default '',
  image_url text not null default '',
  image_alt text not null default '',
  cadrage text not null default '',
  legende text not null default '',
  chapo text not null default '',
  auteur text not null default 'L’équipe Babi-Industrie',
  lieu text not null default 'Conakry, République de Guinée',
  corps jsonb not null default '[]'::jsonb,
  personnes text not null default '',
  difficulte text not null default '',
  ingredients jsonb not null default '[]'::jsonb,
  titre_etapes text not null default '',
  titre_etapes_rouge text not null default '',
  etapes jsonb not null default '[]'::jsonb,
  astuce text not null default '',
  statut public.article_statut not null default 'brouillon',
  a_la_une boolean not null default false,
  recette_semaine boolean not null default false,
  a_page boolean generated always as (jsonb_array_length(corps) > 0 or jsonb_array_length(etapes) > 0) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index articles_statut_date_idx on public.articles (statut, date_parution desc, id);
create unique index articles_une_seule_une on public.articles (a_la_une) where a_la_une;
create unique index articles_une_seule_recette on public.articles (recette_semaine) where recette_semaine;

grant select on public.articles to anon;
grant select, insert, update, delete on public.articles to authenticated;
grant all on public.articles to service_role;
alter table public.articles enable row level security;

create policy "Tout le monde lit les articles publiés" on public.articles
  for select to anon using (statut = 'publie');
create policy "L'équipe lit tous les articles" on public.articles
  for select to authenticated using (statut = 'publie' or (select public.est_membre((select auth.uid()))));
create policy "L'équipe crée des articles" on public.articles
  for insert to authenticated with check ((select public.est_membre((select auth.uid()))));
create policy "L'équipe modifie les articles" on public.articles
  for update to authenticated using ((select public.est_membre((select auth.uid())))) with check ((select public.est_membre((select auth.uid()))));
create policy "L'équipe supprime les articles" on public.articles
  for delete to authenticated using ((select public.est_membre((select auth.uid()))));

-- Un brouillon n'est jamais mis en avant ; seule une recette peut être « Recette de la semaine »
create or replace function public.articles_avant_ecriture()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  if new.statut <> 'publie' then new.a_la_une := false; new.recette_semaine := false; end if;
  if new.rubrique <> 'Recettes' then new.recette_semaine := false; end if;
  if new.recette_semaine then new.a_la_une := false; end if;
  return new;
end $$;
create trigger articles_avant_ecriture before insert or update on public.articles
  for each row execute function public.articles_avant_ecriture();

create or replace function public.article_mettre_a_la_une(_id uuid)
returns void language plpgsql set search_path = public as $$
begin
  update public.articles set a_la_une = false where a_la_une and id <> _id;
  update public.articles set a_la_une = true, recette_semaine = false where id = _id and statut = 'publie';
  if not found then raise exception 'Seul un article publié peut être mis à la une.'; end if;
end $$;
create or replace function public.article_recette_semaine(_id uuid)
returns void language plpgsql set search_path = public as $$
begin
  update public.articles set recette_semaine = false where recette_semaine and id <> _id;
  update public.articles set recette_semaine = true, a_la_une = false where id = _id and statut = 'publie' and rubrique = 'Recettes';
  if not found then raise exception 'Seule une recette publiée peut être la recette de la semaine.'; end if;
end $$;
revoke execute on function public.article_mettre_a_la_une(uuid) from public, anon;
revoke execute on function public.article_recette_semaine(uuid) from public, anon;
grant execute on function public.article_mettre_a_la_une(uuid) to authenticated;
grant execute on function public.article_recette_semaine(uuid) to authenticated;

-- Reprise des articles existants
insert into public.articles (slug, rubrique, titre, titre_rouge, date_parution, duree, image_url, image_alt, cadrage, statut, a_la_une, legende, chapo, corps) values
  ('nouveau-site', 'Entreprise', 'Babi-Industrie lance', 'son nouveau site.', '2026-12-19', '3 min de lecture', '/__l5e/assets-v1/62a60ece-46e8-4ea9-8250-2e7040717657/babi-machine.webp', 'Opérateur devant l’écran d’une ligne de conditionnement', 'center 35%', 'publie', true,
   'Sur la ligne de conditionnement des sachets de double concentré Babi.',
   'Nos produits, notre fabrication et nos engagements qualité sont désormais réunis en un seul endroit, pour nos clients, nos partenaires et nos futurs collaborateurs.',
   $j$[
    {"type":"p","texte":"Depuis nos débuts, nous avons une conviction : un bon produit se juge aussi à la confiance qu’il inspire. Ce nouveau site est né de cette idée. Il montre, simplement et sans détour, ce que nous faisons chaque jour dans notre usine."},
    {"type":"p","texte":"Vous y trouverez nos produits et leurs formats, les étapes de notre fabrication, les contrôles que nous menons sur chaque lot, et nos engagements B! PACT pour le bien-être de tous."},
    {"type":"intertitre","texte":"Un site pensé pour chacun."},
    {"type":"p","texte":"Commerçants, grossistes et restaurateurs peuvent désormais nous écrire directement pour une commande ou un partenariat. Les familles y trouveront chaque semaine une recette au double concentré Babi. Et ceux qui veulent nous rejoindre peuvent présenter leur candidature depuis la page Contact."},
    {"type":"citation","texte":"Nous voulons que chacun puisse voir comment nous travaillons, du champ à la table.","auteur":"L’équipe Babi-Industrie"},
    {"type":"intertitre","texte":"Ce qui vous attend."},
    {"type":"p","texte":"Le journal Babi sera notre rendez-vous régulier : nouvelles de l’entreprise, recettes, conseils de conservation et coulisses de l’usine. Pour commencer, deux pages à découvrir :"},
    {"type":"liens","liens":[{"libelle":"Notre fabrication","vers":"/fabrication"},{"libelle":"Qualité et certification","vers":"/qualite"}]}
   ]$j$::jsonb);

insert into public.articles (slug, rubrique, titre, date_parution, duree, image_url, image_alt, statut, recette_semaine, chapo, personnes, difficulte, ingredients, titre_etapes, titre_etapes_rouge, etapes, astuce) values
  ('riz-gras', 'Recettes', 'Riz gras au double concentré Babi.', '2026-12-18', '1 h 15', '/__l5e/assets-v1/49002034-2142-4976-a547-16f59489c16f/babi-rizgras.webp', 'Riz gras garni de brochettes de viande', 'publie', true,
   'Le grand classique des repas de fête et du dimanche, bien rouge et parfumé, prêt en un peu plus d’une heure.',
   '6 personnes', 'Facile',
   $j$[
    {"quantite":"500 g","nom":"de riz parfumé"},{"quantite":"500 g","nom":"de viande de bœuf"},{"quantite":"2 sachets","nom":"de double concentré Babi"},
    {"quantite":"3","nom":"tomates fraîches"},{"quantite":"2","nom":"oignons"},{"quantite":"10 cl","nom":"d’huile"},{"quantite":"2","nom":"carottes"},
    {"quantite":"¼","nom":"de chou"},{"quantite":"2 gousses","nom":"d’ail"},{"quantite":"1","nom":"piment, sel et poivre"}
   ]$j$::jsonb,
   'Cinq étapes,', 'un plat de fête.',
   $j$[
    {"titre":"Préparer la viande","texte":"Coupez la viande en morceaux, salez-la et faites-la dorer 10 minutes dans l’huile chaude. Réservez-la."},
    {"titre":"Faire la base de sauce","texte":"Dans la même marmite, faites revenir les oignons émincés et l’ail. Ajoutez les tomates fraîches coupées, puis les 2 sachets de double concentré Babi. Laissez cuire 10 minutes en remuant, jusqu’à ce que l’huile remonte."},
    {"titre":"Ajouter les légumes","texte":"Remettez la viande, ajoutez les carottes et le chou en morceaux, le piment, puis 1,2 litre d’eau. Laissez mijoter 20 minutes."},
    {"titre":"Cuire le riz","texte":"Retirez les légumes, versez le riz lavé dans la sauce, couvrez et laissez cuire à feu doux 25 minutes, sans remuer."},
    {"titre":"Servir","texte":"Servez le riz bien rouge avec la viande et les légumes par-dessus."}
   ]$j$::jsonb,
   'Faites bien revenir le concentré dans l’huile avant d’ajouter l’eau : sa couleur fonce et son goût se développe.');

insert into public.articles (slug, rubrique, titre, date_parution, duree, image_url, image_alt, cadrage, statut) values
  ('sauce-arachide', 'Recettes', 'Sauce arachide : la recette de tous les jours', '2026-12-16', '35 min', '/__l5e/assets-v1/ab466c3e-764c-42eb-bc23-c467dce97184/babi-arachide.webp', 'Bol de sauce arachide', '', 'publie'),
  ('b-pact', 'Engagements', 'B! PACT : notre engagement pour le bien-être de tous', '2026-12-12', '4 min', '/__l5e/assets-v1/24a86c0d-efec-4103-9a90-f5caad2a6ddc/babi-vigne.webp', 'Tomates mûres sur la vigne', '', 'publie'),
  ('poisson-braise', 'Recettes', 'Poisson braisé et riz à la tomate', '2026-12-09', '50 min', '/__l5e/assets-v1/c72d938d-18ef-4a43-8769-ea8dcbf840ae/babi-poisson.webp', 'Poisson braisé servi avec du riz à la tomate', '', 'publie'),
  ('sauce-express', 'Recettes', 'Une sauce tomate express en 15 minutes', '2026-12-06', '15 min', '/__l5e/assets-v1/68aa09e7-a555-4b3f-b750-841820525aa6/babi-sauce.webp', 'Sauce tomate remuée à la cuillère en bois', '', 'publie'),
  ('conserver', 'Conseils', 'Bien conserver le double concentré après ouverture', '2026-12-04', '3 min de lecture', '/__l5e/assets-v1/e0c30504-aa0c-423c-b943-9f483d949a6c/babi-ragout.webp', 'Bol de ragoût à la tomate', 'center 60%', 'publie'),
  ('doser', 'Conseils', 'Double concentré : comment bien le doser ?', '2026-12-01', '4 min de lecture', '/__l5e/assets-v1/440a0cfe-e22f-4003-9567-7b2fc41c66e6/babi-roma.webp', 'Tomates fraîches', '', 'publie'),
  ('postes-ouverts', 'Recrutement', 'Rejoignez nos équipes : nos postes ouverts', '2026-11-28', '2 min de lecture', '/__l5e/assets-v1/907433b0-af51-4f6d-b443-de51b51d6067/babi-ligne.webp', 'Équipes sur la ligne de production Babi-Industrie', '', 'publie'),
  ('controles', 'Entreprise', 'La qualité, lot après lot : nos contrôles en usine', '2026-11-20', '5 min de lecture', '/__l5e/assets-v1/f115ebe2-362d-408d-8b7a-28eee6bcf775/babi-gouttes.webp', 'Tomates perlées d’eau', 'center 40%', 'publie');
