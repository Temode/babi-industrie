import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ChangeEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { articleAdminQuery, listeAdminQuery, rafraichirArticles } from "@/lib/admin-articles";
import { destinations, erreursDe, formulaireDe, formulaireVide, ligneDe, nomsDestinations, rubriqueDe, rubriques, slugDe, slugDuLien, titreComplet, type Bloc, type Formulaire, type Ligne, type Statut } from "@/lib/articles";

const NOUVEAU = "nouveau";
export const Route = createFileRoute("/_authenticated/admin/articles/$id")({
  loader: async ({ context, params }) => {
    if (params.id === NOUVEAU) return;
    if (!/^[0-9a-f-]{36}$/.test(params.id)) throw notFound();
    const ligne = await context.queryClient.fetchQuery(articleAdminQuery(params.id));
    if (!ligne) throw notFound();
  },
  component: PageEditeur,
  errorComponent: () => <p role="alert" className="text-sm text-destructive">Cet article ne s’affiche pas. Rechargez la page dans un instant.</p>,
  notFoundComponent: () => <div><h1 className="text-2xl font-extrabold">Article introuvable</h1><Button asChild className="mt-4"><Link to="/admin">Retour aux articles</Link></Button></div>,
});

function PageEditeur() {
  const { id } = Route.useParams();
  return id === NOUVEAU ? <Editeur key={NOUVEAU} ligne={null} /> : <Existant id={id} />;
}
function Existant({ id }: { id: string }) {
  const { data } = useSuspenseQuery(articleAdminQuery(id));
  return data ? <Editeur key={data.id} ligne={data} /> : null;
}

function Champ({ id, label, aide, children }: { id: string; label: string; aide?: string; children: ReactNode }) {
  return <div className="space-y-2">
    <Label htmlFor={id}>{label}</Label>
    {children}
    {aide && <p className="text-sm text-muted-foreground">{aide}</p>}
  </div>;
}
function Section({ titre, children }: { titre: string; children: ReactNode }) {
  return <section className="space-y-4 rounded-xl border bg-card p-5"><h2 className="text-lg font-bold">{titre}</h2>{children}</section>;
}
const nomsBlocs: Record<Bloc["type"], string> = { p: "Paragraphe", intertitre: "Intertitre", citation: "Citation", liens: "Liens vers des pages ou des articles du site" };
const TYPES_PHOTO = ["image/jpeg", "image/png", "image/webp"];
const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

function Editeur({ ligne }: { ligne: Ligne | null }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [f, setF] = useState<Formulaire>(() => ligne ? formulaireDe(ligne) : formulaireVide(new Date().toISOString().slice(0, 10)));
  const [erreurs, setErreurs] = useState<string[]>([]);
  const [envoiPhoto, setEnvoiPhoto] = useState(false);
  const [apercu, setApercu] = useState<null | "ordinateur" | "telephone">(null);
  const [version, setVersion] = useState(0);
  const statutActuel: Statut = ligne?.statut ?? "brouillon";
  const recette = f.rubrique === "Recettes";

  const maj = <K extends keyof Formulaire>(cle: K, valeur: Formulaire[K]) => setF(p => ({ ...p, [cle]: valeur }));
  const majListe = <K extends "corps" | "ingredients" | "etapes">(cle: K, i: number, valeur: Formulaire[K][number]) =>
    setF(p => ({ ...p, [cle]: p[cle].map((x, n) => n === i ? valeur : x) }));
  const retirer = (cle: "corps" | "ingredients" | "etapes", i: number) => setF(p => ({ ...p, [cle]: p[cle].filter((_, n) => n !== i) }));
  const deplacer = (cle: "corps" | "ingredients" | "etapes", i: number, pas: -1 | 1) => setF(p => {
    const liste = [...p[cle]] as unknown[];
    const j = i + pas;
    if (j < 0 || j >= liste.length) return p;
    [liste[i], liste[j]] = [liste[j], liste[i]];
    return { ...p, [cle]: liste };
  });

  useEffect(() => {
    if (!apercu) return;
    const touche = (e: KeyboardEvent) => { if (e.key === "Escape") setApercu(null); };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [apercu]);

  const enregistrer = useMutation({
    mutationFn: async (statut: Statut): Promise<{ id: string; statut: Statut }> => {
      const manque = erreursDe(f, statut);
      setErreurs(manque);
      if (manque.length) throw new Error("Complétez les champs signalés avant d’enregistrer.");
      const valeurs = ligneDe(f, statut);
      if (ligne) {
        const { error } = await supabase.from("articles").update(valeurs).eq("id", ligne.id);
        if (error) throw new Error("L’enregistrement n’a pas abouti. Réessayez dans un instant.");
        return { id: ligne.id, statut };
      }
      /* Adresse de l’article tirée du titre ; si elle est déjà prise, on ajoute un numéro. */
      const base = slugDe(`${valeurs.titre} ${valeurs.titre_rouge}`);
      for (let n = 1; n <= 20; n++) {
        const { data, error } = await supabase.from("articles").insert({ ...valeurs, slug: n === 1 ? base : `${base}-${n}` }).select("id").single();
        if (!error) return { id: data.id, statut };
        if (error.code !== "23505") break;
      }
      throw new Error("L’enregistrement n’a pas abouti. Réessayez dans un instant.");
    },
    onSuccess: async ({ id, statut }) => {
      await rafraichirArticles(queryClient);
      setVersion(v => v + 1);
      toast.success(statut === "publie" ? "Article publié." : "Brouillon enregistré.");
      if (!ligne) void navigate({ to: "/admin/articles/$id", params: { id }, replace: true });
    },
    onError: (e: Error) => { toast.error(e.message); },
  });

  async function choisirPhoto(e: ChangeEvent<HTMLInputElement>) {
    const fichier = e.target.files?.[0];
    e.target.value = "";
    if (!fichier) return;
    const ext = extensions[fichier.type];
    if (!ext || !TYPES_PHOTO.includes(fichier.type)) { toast.error("Choisissez une photo au format JPG, PNG ou WebP."); return; }
    if (fichier.size > 8 * 1024 * 1024) { toast.error("Cette photo dépasse 8 Mo. Choisissez une photo plus légère."); return; }
    setEnvoiPhoto(true);
    const nom = `${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("articles").upload(nom, fichier, { contentType: fichier.type, cacheControl: "31536000" });
    setEnvoiPhoto(false);
    if (error) { toast.error("L’envoi de la photo n’a pas abouti. Réessayez dans un instant."); return; }
    maj("image", `/api/public/photos/${nom}`);
  }

  const cadrage = Number(/center (\d+)%/.exec(f.cadrage)?.[1] ?? 50);
  /* Un lien peut aussi mener à un autre article publié qui a sa page. */
  const { data: liste } = useQuery(listeAdminQuery);
  const articlesLies = (actuel: string) => {
    const dispo = (liste ?? []).filter(a => a.id !== ligne?.id && a.statut === "publie" && a.a_page === true)
      .map(a => ({ vers: `/actualite/${a.slug}`, nom: `Article\u00a0: ${titreComplet(a)}` }));
    return !slugDuLien(actuel) || dispo.some(a => a.vers === actuel) ? dispo : [...dispo, { vers: actuel, nom: "Article non publié ou sans texte" }];
  };
  const aCitation = f.corps.some(b => b.type === "citation");
  const ajouterBloc = (type: Bloc["type"]) => maj("corps", [...f.corps,
    type === "citation" ? { type, texte: "", auteur: f.auteur } : type === "liens" ? { type, liens: [{ libelle: "", vers: "/fabrication" }] } : { type, texte: "" }]);
  const Ordre = ({ cle, i, total }: { cle: "corps" | "ingredients" | "etapes"; i: number; total: number }) => <div className="flex shrink-0 gap-1">
    <Button type="button" variant="ghost" size="sm" disabled={i === 0} aria-label="Monter" onClick={() => deplacer(cle, i, -1)}>↑</Button>
    <Button type="button" variant="ghost" size="sm" disabled={i === total - 1} aria-label="Descendre" onClick={() => deplacer(cle, i, 1)}>↓</Button>
    <Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => retirer(cle, i)}>Retirer</Button>
  </div>;

  return <div className="pb-28">
    <Link to="/admin" className="text-sm font-medium text-muted-foreground hover:underline">← Tous les articles</Link>
    <div className="mt-2 flex flex-wrap items-center gap-3">
      <h1 className="text-3xl font-extrabold tracking-tight">{ligne ? "Modifier l’article" : "Nouvel article"}</h1>
      <Badge variant={statutActuel === "publie" ? "default" : "secondary"}>{statutActuel === "publie" ? "Publié" : "Brouillon"}</Badge>
    </div>

    <div className="mt-6 space-y-6">
      <Section titre="L’essentiel">
        <div className="grid gap-4 sm:grid-cols-2">
          <Champ id="rubrique" label="Rubrique" aide={recette ? "Une recette utilise la page « Recette » : ingrédients, étapes, astuce." : "Cette rubrique utilise la page « Article » : texte, intertitres, citation."}>
            <Select value={f.rubrique} onValueChange={v => maj("rubrique", rubriqueDe(v))}>
              <SelectTrigger id="rubrique"><SelectValue /></SelectTrigger>
              <SelectContent>{rubriques.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
            </Select>
          </Champ>
          <div className="grid grid-cols-2 gap-4">
            <Champ id="date" label="Date"><Input id="date" type="date" value={f.date} onChange={e => maj("date", e.target.value)} /></Champ>
            <Champ id="duree" label="Durée"><Input id="duree" value={f.duree} placeholder={recette ? "1 h 15" : "3 min de lecture"} onChange={e => maj("duree", e.target.value)} /></Champ>
          </div>
          <Champ id="titre" label="Début du titre"><Input id="titre" value={f.titre} onChange={e => maj("titre", e.target.value)} /></Champ>
          <Champ id="titre-rouge" label="Fin du titre (en rouge)" aide="Facultatif. Laissé vide, aucune partie du titre n’est en rouge."><Input id="titre-rouge" value={f.titreRouge} onChange={e => maj("titreRouge", e.target.value)} /></Champ>
        </div>
        <Champ id="chapo" label="Chapô" aide="La phrase d’introduction, sous le titre."><Textarea id="chapo" rows={3} value={f.chapo} onChange={e => maj("chapo", e.target.value)} /></Champ>
      </Section>

      <Section titre="Photo principale">
        <div className="grid gap-4 sm:grid-cols-[240px_minmax(0,1fr)]">
          <div className="aspect-[4/3] overflow-hidden rounded-lg bg-muted">
            {f.image && <img src={f.image} alt="" className="h-full w-full object-cover" style={{ objectPosition: f.cadrage || "center" }} data-testid="photo" />}
          </div>
          <div className="space-y-4">
            <Champ id="photo" label={f.image ? "Remplacer la photo" : "Choisir une photo"} aide={envoiPhoto ? "Envoi en cours…" : "JPG, PNG ou WebP, 8 Mo au plus."}>
              <Input id="photo" type="file" accept={TYPES_PHOTO.join(",")} disabled={envoiPhoto} onChange={e => void choisirPhoto(e)} />
            </Champ>
            <Champ id="alt" label="Description de la photo" aide="Une phrase courte qui décrit la photo, pour les personnes qui ne la voient pas."><Input id="alt" value={f.alt} onChange={e => maj("alt", e.target.value)} /></Champ>
            <Champ id="cadrage" label="Cadrage vertical" aide="Déplacez pour montrer plutôt le haut ou le bas de la photo.">
              <input id="cadrage" type="range" min={0} max={100} step={5} value={cadrage} className="w-full accent-primary" onChange={e => maj("cadrage", e.target.value === "50" ? "" : `center ${e.target.value}%`)} />
            </Champ>
            {!recette && <Champ id="legende" label="Légende"><Input id="legende" value={f.legende} onChange={e => maj("legende", e.target.value)} /></Champ>}
          </div>
        </div>
      </Section>

      {recette ? <>
        <Section titre="La recette">
          <div className="grid gap-4 sm:grid-cols-2">
            <Champ id="personnes" label="Personnes"><Input id="personnes" value={f.personnes} placeholder="6 personnes" onChange={e => maj("personnes", e.target.value)} /></Champ>
            <Champ id="difficulte" label="Difficulté"><Input id="difficulte" value={f.difficulte} placeholder="Facile" onChange={e => maj("difficulte", e.target.value)} /></Champ>
          </div>
        </Section>
        <Section titre="Ingrédients">
          {f.ingredients.map((x, i) => <div key={i} className="grid grid-cols-[minmax(0,1fr)] items-center gap-2 sm:grid-cols-[140px_minmax(0,1fr)_auto]">
            <Input aria-label={`Quantité ${i + 1}`} placeholder="500 g" value={x.quantite} onChange={e => majListe("ingredients", i, { ...x, quantite: e.target.value })} />
            <Input aria-label={`Ingrédient ${i + 1}`} placeholder="de riz parfumé" value={x.nom} onChange={e => majListe("ingredients", i, { ...x, nom: e.target.value })} />
            <Ordre cle="ingredients" i={i} total={f.ingredients.length} />
          </div>)}
          <Button type="button" variant="outline" onClick={() => maj("ingredients", [...f.ingredients, { quantite: "", nom: "" }])}>Ajouter un ingrédient</Button>
        </Section>
        <Section titre="Étapes">
          <div className="grid gap-4 sm:grid-cols-2">
            <Champ id="titre-etapes" label="Titre de la préparation"><Input id="titre-etapes" value={f.titreEtapes} placeholder="Cinq étapes," onChange={e => maj("titreEtapes", e.target.value)} /></Champ>
            <Champ id="titre-etapes-rouge" label="Suite du titre (en rouge)"><Input id="titre-etapes-rouge" value={f.titreEtapesRouge} placeholder="un plat de fête." onChange={e => maj("titreEtapesRouge", e.target.value)} /></Champ>
          </div>
          {f.etapes.map((x, i) => <div key={i} className="space-y-2 rounded-lg border p-3">
            <div className="flex items-center justify-between gap-2"><span className="text-sm font-bold">Étape {i + 1}</span><Ordre cle="etapes" i={i} total={f.etapes.length} /></div>
            <Input aria-label={`Titre de l’étape ${i + 1}`} placeholder="Préparer la viande" value={x.titre} onChange={e => majListe("etapes", i, { ...x, titre: e.target.value })} />
            <Textarea aria-label={`Texte de l’étape ${i + 1}`} rows={3} value={x.texte} onChange={e => majListe("etapes", i, { ...x, texte: e.target.value })} />
          </div>)}
          <Button type="button" variant="outline" onClick={() => maj("etapes", [...f.etapes, { titre: "", texte: "" }])}>Ajouter une étape</Button>
          <Champ id="astuce" label="L’astuce Babi" aide="Facultatif."><Textarea id="astuce" rows={2} value={f.astuce} onChange={e => maj("astuce", e.target.value)} /></Champ>
        </Section>
      </> : <>
        <Section titre="Signature">
          <div className="grid gap-4 sm:grid-cols-2">
            <Champ id="auteur" label="Auteur"><Input id="auteur" value={f.auteur} onChange={e => maj("auteur", e.target.value)} /></Champ>
            <Champ id="lieu" label="Lieu"><Input id="lieu" value={f.lieu} onChange={e => maj("lieu", e.target.value)} /></Champ>
          </div>
        </Section>
        <Section titre="Texte de l’article">
          {f.corps.length === 0 && <p className="text-sm text-muted-foreground">Sans texte, l’article reste une carte non cliquable sur la page Actualité.</p>}
          {f.corps.map((b, i) => <div key={i} className="space-y-2 rounded-lg border p-3">
            <div className="flex items-center justify-between gap-2"><span className="text-sm font-bold">{nomsBlocs[b.type]}</span><Ordre cle="corps" i={i} total={f.corps.length} /></div>
            {b.type === "p" && <Textarea aria-label={`Paragraphe ${i + 1}`} rows={4} value={b.texte} onChange={e => majListe("corps", i, { ...b, texte: e.target.value })} />}
            {b.type === "intertitre" && <Input aria-label={`Intertitre ${i + 1}`} value={b.texte} onChange={e => majListe("corps", i, { ...b, texte: e.target.value })} />}
            {b.type === "citation" && <>
              <Textarea aria-label="Texte de la citation" rows={2} value={b.texte} onChange={e => majListe("corps", i, { ...b, texte: e.target.value })} />
              <Input aria-label="Auteur de la citation" placeholder="Auteur de la citation" value={b.auteur} onChange={e => majListe("corps", i, { ...b, auteur: e.target.value })} />
            </>}
            {b.type === "liens" && <>
              {b.liens.map((l, n) => <div key={n} className="grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-[minmax(0,1fr)_200px_auto]">
                <Input aria-label={`Texte du lien ${n + 1}`} placeholder="Notre fabrication" value={l.libelle} onChange={e => majListe("corps", i, { ...b, liens: b.liens.map((x, k) => k === n ? { ...x, libelle: e.target.value } : x) })} />
                <Select value={l.vers} onValueChange={vers => majListe("corps", i, { ...b, liens: b.liens.map((x, k) => k === n ? { ...x, vers } : x) })}>
                  <SelectTrigger aria-label={`Page du lien ${n + 1}`}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {destinations.map(d => <SelectItem key={d} value={d}>{nomsDestinations[d]}</SelectItem>)}
                    {articlesLies(l.vers).map(a => <SelectItem key={a.vers} value={a.vers}>{a.nom}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => majListe("corps", i, { ...b, liens: b.liens.filter((_, k) => k !== n) })}>Retirer</Button>
              </div>)}
              <Button type="button" variant="outline" size="sm" onClick={() => majListe("corps", i, { ...b, liens: [...b.liens, { libelle: "", vers: "/qualite" }] })}>Ajouter un lien</Button>
            </>}
          </div>)}
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => ajouterBloc("p")}>Ajouter un paragraphe</Button>
            <Button type="button" variant="outline" onClick={() => ajouterBloc("intertitre")}>Ajouter un intertitre</Button>
            <Button type="button" variant="outline" disabled={aCitation} onClick={() => ajouterBloc("citation")}>Ajouter une citation</Button>
            <Button type="button" variant="outline" onClick={() => ajouterBloc("liens")}>Ajouter des liens</Button>
          </div>
        </Section>
      </>}
    </div>

    <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-card">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
        {erreurs.length > 0 && <ul role="alert" className="basis-full text-sm font-medium text-destructive">{erreurs.map(e => <li key={e}>{e}</li>)}</ul>}
        <Button type="button" variant="outline" disabled={!ligne} title={ligne ? undefined : "Enregistrez d’abord le brouillon"} onClick={() => setApercu("ordinateur")}>Aperçu</Button>
        <span className="text-sm text-muted-foreground">{ligne ? "L’aperçu montre la dernière version enregistrée." : "Enregistrez le brouillon pour voir l’aperçu."}</span>
        <div className="ml-auto flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={enregistrer.isPending} onClick={() => enregistrer.mutate("brouillon")}>{statutActuel === "publie" ? "Repasser en brouillon" : "Enregistrer le brouillon"}</Button>
          <Button type="button" disabled={enregistrer.isPending} onClick={() => enregistrer.mutate("publie")}>{statutActuel === "publie" ? "Enregistrer et garder publié" : "Publier"}</Button>
        </div>
      </div>
    </div>

    {apercu && ligne && <div role="dialog" aria-modal="true" aria-label="Aperçu de l’article" className="fixed inset-0 z-50 flex flex-col bg-foreground/80">
      <div className="flex flex-wrap items-center gap-2 bg-card px-4 py-3">
        <span className="text-sm font-bold">Aperçu</span>
        <Button type="button" size="sm" variant={apercu === "ordinateur" ? "default" : "outline"} aria-pressed={apercu === "ordinateur"} onClick={() => setApercu("ordinateur")}>Ordinateur</Button>
        <Button type="button" size="sm" variant={apercu === "telephone" ? "default" : "outline"} aria-pressed={apercu === "telephone"} onClick={() => setApercu("telephone")}>Téléphone</Button>
        <Button type="button" size="sm" variant="outline" className="ml-auto" onClick={() => setApercu(null)}>Fermer</Button>
      </div>
      <div className="flex min-h-0 flex-1 justify-center overflow-auto p-4">
        <iframe key={version} title="Aperçu de l’article" src={`/apercu/${ligne.id}`} className="h-full rounded-lg bg-white" style={{ width: apercu === "telephone" ? 390 : "100%", maxWidth: "100%" }} />
      </div>
    </div>}
  </div>;
}
