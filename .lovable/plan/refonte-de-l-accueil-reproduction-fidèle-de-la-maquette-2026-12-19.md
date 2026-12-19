# Refonte de l'accueil : reproduction fidèle de la maquette

## Objectif
Remplacer entièrement la page d'accueil actuelle par la maquette du paquet reçu, au pixel près à 1440 px de large : mêmes sections, même ordre, mêmes textes mot pour mot, mêmes couleurs, tailles, espacements et arrondis. Rien d'ajouté, rien de retiré.

## Ce qui sera visible
1. **Navigation** (96 px de haut) : logo à gauche, 7 liens (Accueil en rouge, À propos, Nos produits, Fabrication, Qualité, Actualité, Contact), bouton rouge « Nous contacter ».
2. **Hero** : « L'excellence, du champ à la table. », panneau rouge avec la tomate qui déborde vers la gauche et vers le haut, puis les trois piliers.
3. **« Du champ à la table, sans détour. »** : trois étapes (vigne, convoyeur, labo), cartes chevauchant le bas des photos de 88 px.
4. **B! PACT** sur fond marine : trois engagements, photo, carte rouge « Ensemble, plus responsables. » chevauchant la photo de 56 px.
5. **Recrutement** : photo et carte rouge « Rejoignez une entreprise engagée. » chevauchant la photo de 96 px, deux boutons.
6. **Pied de page rouge** : marque, deux colonnes de liens, « Échangeons. », mentions.

## Vos choix appliqués
- **Liens** : visibles comme sur la maquette, mais inactifs tant que les pages n'existent pas. Seul « Retour en haut » fonctionne.
- **Couleurs** : celles du code de référence, y compris le blanc et les quatre teintes claires.
- **Menu sur téléphone et tablette** (sous 1280 px) : logo à gauche, bouton menu à droite ; à l'ouverture, panneau crème plein écran avec les 7 liens empilés dans le même ordre et le bouton rouge « Nous contacter » en bas. Fermeture par la croix ou la touche Échap.
- **Petits écrans** : colonnes empilées dans le même ordre, mêmes textes et couleurs, aucun corps de texte sous 16 px. Les grands titres sont réduits proportionnellement pour tenir dans l'écran ; les chevauchements sont conservés en plus petit.

## Étapes
1. Ajouter les six images du paquet (tomate, vigne, convoyeur, labo, atelier, ligne) au projet ; réutiliser le logo et la photo de production déjà présents.
2. Réécrire la page d'accueil section par section à partir du code de référence.
3. Remplacer les styles de l'ancienne page par ceux de la maquette.
4. Charger la police DM Sans en graisses 400, 500, 700 et 800.
5. Construire le menu pour téléphone et l'empilement des colonnes.
6. Comparer le rendu à 1440 px avec la capture complète, section par section, puis vérifier tablette et téléphone.
7. Vous remettre la liste des écarts restants.

## Détails techniques
- Images : `lovable-assets create` pour chaque `.webp`, pointeurs `.asset.json` dans `src/assets/` ; `babi-logo` et `babi-production` existent déjà. Les quatre anciens pointeurs inutilisés (`babi-atelier`, `babi-engagement`, `babi-equipe`, `babi-inspire`) sont supprimés.
- `src/routes/index.tsx` (75 lignes aujourd'hui) : réécriture complète ; l'ancien menu mobile et les accordéons carrières disparaissent.
- `src/styles.css` (279 lignes) : retrait des règles `babi-*` actuelles ; valeurs de la maquette reprises telles quelles via variables CSS (`--red`, `--red-d`, `--navy`, `--navy-d`, `--ink`, `--ink2`, `--cream`, `--paper`, `--max: 1248px`) et valeurs arbitraires Tailwind (`text-[104px]`, `rounded-[40px]`), sans arrondi vers l'échelle Tailwind.
- `src/routes/__root.tsx` : lien Google Fonts remplacé par `DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700;9..40,800` (le lien actuel ne charge pas 800).
- Liens inactifs : éléments sans `href`, `aria-disabled="true"`, curseur par défaut ; « Retour en haut » pointe vers `#top`.
- Points de rupture : maquette exacte à partir de 1280 px (conteneur `min(1248px, 100% - marges)`), empilement en dessous ; titres en `clamp()` avec la valeur maquette comme maximum.
- Menu mobile : bouton avec `aria-expanded`/`aria-controls`, panneau fixe, blocage du défilement à l'ouverture, fermeture sur Échap.
- Vérification : Playwright à 1440×4595, capture pleine page comparée à `00-page-complete.jpg` et aux gros plans 01–06 ; contrôles à 768 px et 390 px (pas de débordement horizontal, menu, tailles de texte) ; test Vitest existant mis à jour ; lecture du journal de build.
- Mise à jour de `roadmap.md`.
