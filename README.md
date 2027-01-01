# Place en Santé

Site statique : facs de médecine ville par ville, options, prépas, tutorats, études en Europe, actualités.
Aucune dépendance à installer. Chaque envoi sur `main` publie le site avec GitHub Pages (`.github/workflows/publier.yml`).

## Ajouter un article
Créer `articles/AAAA-MM-JJ-adresse-de-l-article.html` en copiant un article existant :

    titre: …
    date: 2027-01-18
    photo: lyon            (une ville de static/img)
    resume: …
    source: Nom | https://…   (une ligne par source)
    ---
    <p>Texte de l'article…</p><h2>…</h2>

L'article le plus récent passe en premier, tout seul.

## Fabriquer et contrôler
    node build.js && node verifier.js     # le site est dans dist/

- `src/site.js` : données (facs, LAS, loyers, prépas, tutorats, pays) et gabarits.
- `build.js` : une page HTML par ville, campus, pays et article, plan du site, balises pour Google.
- `static/` : styles, script, polices, photos. Le site marche aussi sans JavaScript.
- `src/carte-des.svg`, `src/carte-mob.svg` : carte déjà dessinée (ordinateur, mobile). À refaire si les pourcentages changent.

## Avant de l'ouvrir au public
1. Compléter `src/mentions-legales.html` : société en cours d'immatriculation. Ajouter forme juridique, capital, adresse, numéro, e-mail, téléphone et directeur de la publication.
2. Mettre la vraie adresse dans `config.json`.
3. Passer `visible_sur_google` à `true` : tant que c'est `false`, toutes les pages demandent à Google de ne pas les référencer.

## Licence portail santé (LPS)
- `node outils/lps.js` refait `src/lps-2027.json` depuis les données ouvertes de Parcoursup (environ une minute : une lecture par fiche). À relancer vers le 18 janvier 2027, puis de temps en temps jusqu'au 11 mars.
- `src/lps.js` : page `/licence-portail-sante/` et onglet « LPS 2027 » des villes. Un nouvel établissement ou une nouvelle matière arrête la fabrication avec un message : le ranger dans `G`, `UNI` ou `FAM`.
- `src/matieres.js` : une page par matière, `/licence-portail-sante/<matière>/` (11 pages). Listes, poids des notes, kiné et critères « essentiels » viennent de `lps-2027.json`, les chances d'entrer sont celles du PASS 2025. Pas de page pour les familles trop petites ou trop mélangées (informatique, ingénieur, Terre, sanitaire et social).
- `lps-2027.json`, chaque matière : `[nom, numéro de fiche, poids des notes en %, kiné, sciences essentielles, français essentiel]` (1 ou 0).
- `ATT` : universités qui annoncent une LPS sans fiche Parcoursup (Strasbourg, Brest, Rennes au 1er janvier 2027). Quand leurs fiches sortent, ajouter leur numéro de groupe dans `G` et retirer le bloc de `ATT`.
- Les pourcentages du site restent ceux du PASS 2025 : il n'existe pas encore de taux pour la LPS.

## Règles
- Pas de chiffre sans source. Le taux d'accès parle de l'entrée en PASS, pas de la réussite, et pas de la qualité d'une fac.
- Prix des prépas : classement de prix, jamais de qualité. Les taux de réussite annoncés ne sont pas comparables.
- Europe : la liste `OKP` contient les prix retrouvés sur le site officiel de la fac ; les autres s'affichent « à confirmer ».
- Si une agence liée à l'éditeur est citée un jour, le lien doit être écrit clairement sur la page.
- Photos Wikimedia : garder auteur, licence et lien (page Méthode).
- Textes simples, tutoiement, une idée par page. Ne pas changer le style de la barre du haut.
- Style (refait le 1er janvier 2027) : deux couleurs, indigo `#2b2270` et rose `#c22f6d` (pastilles `#ff86b3`), sur fond très clair `#f8f7fc`. Cartes blanches très arrondies sans ombre, boutons pilule, titres fins en Newsreader (graisse 200 à 400), textes en Inter. Couleurs en haut de `static/style.css`. Ne pas revenir aux bruns, à la pêche, ni au crème avec bleu vif. Changer `apercu-N.jpg` de numéro quand l'image de partage change.
- À refaire chaque année : données Parcoursup, prix des prépas, frais en Europe. PASS et LAS sont remplacés par la licence portail santé à la rentrée 2027.
