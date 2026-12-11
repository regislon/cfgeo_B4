# Mon géoportail communal : vecteur ou raster ?

Chapitre : [3. Données vectorielles](../../03-vecteur/README.md#vecteur-vs-raster) (avec des rappels du chapitre [2. Données raster](../../02-raster/README.md))

**Objectif** : Construire et publier sur le web le géoportail d'une commune suisse **de votre choix**. En chemin, vous allez manipuler **des données vectorielles** et **des données raster**, les voir côte à côte sur la même carte, et constater concrètement **ce que chacune permet de faire, ou pas**.

L'exercice compte **10 parties**. Chaque partie se termine par un résultat visible : avancez à votre rythme.

[▶ Voir le géoportail d'exemple (Cossonay)](exemple/index.html){target=_blank}

![Le géoportail d'exemple en 3D : bâtiments (vecteur) colorés selon leur hauteur, sur l'orthophoto (raster)](img/resultat-3d.jpg)

---

## Le fil rouge : vecteur ou raster ?

Tout au long de l'exercice, vous allez manipuler les deux grandes familles de données géographiques :

| | **Vecteur** | **Raster** |
|---|---|---|
| Principe | des **objets** (points, lignes, polygones) décrits par leurs **coordonnées** | une **grille de pixels**, chaque pixel porte **une valeur** |
| Dans votre géoportail | limite communale, bâtiments, vos points | carte nationale, orthophotos, modèles lidar |
| Formats utilisés | GeoJSON | GeoTIFF, tuiles d'image WMTS |

À la fin de chaque partie, un encadré **🔍 Vecteur ou raster ?** vous propose une petite expérience. **Notez vos réponses** : elles vous serviront à remplir le tableau de synthèse de la [partie 10](#partie-10-synthese-vecteur-ou-raster).

!!! tip "Le géoportail vous aide à faire la différence"
    - Cliquez sur un **objet vecteur** (bâtiment, point) : une fiche bleue **VECTEUR** s'ouvre avec tous ses **attributs**.
    - Cliquez sur la **carte nationale** (raster) : une fiche orange **RASTER** s'ouvre avec… la valeur d'**un pixel**, et rien d'autre.

---

## Avant de commencer

### Ce que vous allez faire

| Partie | Ce que vous faites | Outil | Donnée produite |
|---|---|---|---|
| 1 | Créer un compte GitHub | navigateur | – |
| 2 | Installer QGIS | – | – |
| 3 | Choisir votre commune | map.geo.admin.ch | – |
| 4 | Créer votre site à partir du modèle | GitHub | – |
| 5 | Récupérer la limite communale et les bâtiments | overpass turbo | **vecteur** (GeoJSON) |
| 6 | Dessiner vos lieux préférés | geojson.io | **vecteur** (GeoJSON) |
| 7 | Découper la carte nationale selon la commune | QGIS | **raster** (GeoTIFF) |
| 8 | Ajouter les orthophotos de swisstopo | GitHub | **raster** (service WMTS) |
| 9 | Calculer la hauteur des bâtiments avec le lidar | QGIS | **raster → vecteur** |
| 10 | Synthèse : vecteur ou raster ? | – | – |

### Les règles du jeu

!!! info "À lire avant de commencer"
    - **Vous ne programmez rien.** L'application de carte vous est fournie. Elle va chercher vos fichiers **à un endroit précis**, sous **un nom précis**. Votre travail consiste à produire ces fichiers et à les déposer au bon endroit.
    - **Vous n'avez pas besoin de connaître Git.** Tout se fait dans le navigateur, sur le site de GitHub.
    - **Les noms de fichiers doivent être exacts** : en minuscules, sans espace, sans accent, avec la bonne extension. `Batiments.geojson`, `batiments.json` ou `bâtiments.geojson` ne fonctionneront **pas**.
    - Votre carte contient un panneau **« Fichiers du géoportail »** (à gauche, en bas) qui vérifie chaque fichier : ✅ trouvé et correct, ⚠️ trouvé mais à améliorer, ❌ absent ou illisible. **Lisez-le à chaque fois** : il vous dit ce qui ne va pas et comment corriger.

### Les fichiers attendus

Voici à quoi ressemblera votre dépôt à la fin. Gardez ce schéma sous les yeux :

```text
geoportail/                         ← votre dépôt GitHub
├── index.html                      ← la page web (fournie, ne pas toucher)
├── app/                            ← le programme de la carte (fourni, ne pas toucher)
├── geoportail.json                 ← VOS réglages : titre, auteur, couleurs, couches WMTS   (parties 4 et 8)
├── vecteur/
│   ├── limite_commune.geojson      ← limite de la commune (polygone)                      (partie 5)
│   ├── batiments.geojson           ← bâtiments, avec l'attribut « hauteur »                (parties 5 et 9)
│   └── points_interet.geojson      ← vos points dessinés à la main                        (partie 6)
└── raster/
    └── carte_nationale.tif         ← extrait de la carte nationale                        (partie 7)
```

---

## Partie 1 – Créer un compte GitHub

[GitHub](https://github.com) est un site qui héberge des fichiers (surtout du code). Avec son service **GitHub Pages**, il peut aussi les **publier comme un site web**, gratuitement. C'est là que vous publierez votre géoportail : il vous faut donc d'abord un compte. Si vous en avez déjà un, passez directement à la partie 2.

!!! info "GitHub est en anglais"
    Même si votre navigateur est en français, le site de GitHub reste **en anglais**. L'énoncé écrit donc les boutons **tels qu'ils apparaissent à l'écran**, en anglais, avec leur traduction entre parenthèses : **Save** (enregistrer).

    Si votre navigateur propose de **traduire la page** (Chrome, Edge…), refusez ou choisissez **Ne jamais traduire ce site** : sinon, les boutons ne porteront plus les noms indiqués ici.

1. Allez sur [github.com/signup](https://github.com/signup){target=_blank}.
2. GitHub vous demande, sur une ou plusieurs pages :
    - votre **adresse e-mail** ;
    - un **mot de passe** (au moins 15 caractères, ou au moins 8 avec un chiffre et une lettre minuscule) ;
    - un **nom d'utilisateur** (*username*).

    !!! warning "Choisissez bien votre nom d'utilisateur"
        Il fera partie de l'adresse de votre site : `https://NOM-UTILISATEUR.github.io/geoportail/`. Choisissez quelque chose de sobre, en minuscules, par exemple `jdupont-geo`.

3. **Suivez les étapes affichées** : selon les cas, GitHub vous demande de résoudre une petite vérification (un puzzle) avant de créer le compte (**Create account**, créer le compte). L'ordre des pages peut changer : lisez simplement ce qui est écrit.
4. **Vérifiez votre adresse e-mail** : GitHub vous envoie un **code** (ou un lien) par e-mail. Saisissez le code, ou cliquez sur le lien. (Pas reçu ? Regardez dans les courriers indésirables.)
5. Connectez-vous avec votre nom d'utilisateur et votre mot de passe : vous arrivez sur votre page d'accueil GitHub (*Dashboard*).
6. **Notez** votre nom d'utilisateur et votre mot de passe en lieu sûr : vous en aurez besoin pendant tout l'exercice.
7. Si GitHub vous pose des questions de bienvenue, cliquez sur **Skip personalization** (passer la personnalisation, en bas). Si on vous propose une offre, choisissez **Free** (gratuit).

!!! tip "Double authentification (2FA)"
    GitHub peut vous demander d'activer la **double authentification** (un code supplémentaire, par exemple avec une application sur votre téléphone), tout de suite ou plus tard. **Si GitHub la demande, suivez les étapes affichées** : sinon, l'accès à votre compte sera limité. Si elle n'est pas demandée, vous pouvez faire l'exercice sans.

---

## Partie 2 – Installer QGIS

[QGIS](https://qgis.org) est un logiciel SIG libre et gratuit.

1. Allez sur [qgis.org/download](https://qgis.org/download/){target=_blank}.
2. Choisissez la version **LTR** (*Long Term Release*, la version stable) pour votre système (Windows ou macOS) et téléchargez-la.
3. Lancez l'installation et acceptez les options proposées.
    - **Mac** : si le Mac refuse d'ouvrir QGIS au premier lancement, cliquez sur **OK** (ou **Terminé**) pour fermer l'alerte. Ouvrez ensuite **Réglages Système** › **Confidentialité et sécurité**, descendez jusqu'à la rubrique **Sécurité** et cliquez sur **Ouvrir quand même** à côté du message concernant QGIS. Confirmez avec votre mot de passe du Mac. (Détails : [procédure d'Apple](https://support.apple.com/fr-ch/102445){target=_blank}.) Ne le faites que pour QGIS téléchargé depuis **qgis.org**.
4. Lancez QGIS une première fois. S'il est en anglais : menu **Settings › Options › General** (sur Mac : **QGIS › Settings…**), **cochez** **Override System Locale**, choisissez **Français** dans **User interface translation**, cliquez sur **OK** et redémarrez QGIS.

---

## Les modes d’emploi

Ces manipulations reviennent tout le temps. L'énoncé vous renverra à ces modes d'emploi : revenez ici quand vous ne savez plus comment faire.

### Mode d'emploi A – Déposer un fichier dans un dossier de GitHub

1. Allez sur votre dépôt : `https://github.com/VOTRE-NOM/geoportail`.
2. **Cliquez sur le nom du dossier** (`vecteur` ou `raster`) dans la liste des fichiers. Vérifiez qu'en haut de la page, le chemin affiche bien `geoportail / vecteur /` (ou `raster /`).
3. En haut à droite, cliquez sur le bouton **Add file** (ajouter un fichier), puis sur **Upload files** (téléverser des fichiers).
4. **Glissez-déposez** votre fichier depuis l'explorateur de fichiers dans le grand cadre, ou cliquez sur **choose your files** pour le chercher.
5. Attendez que le nom du fichier apparaisse sous le cadre (avec une barre de progression).
6. En bas de la page, cliquez sur le bouton vert **Commit changes**.

!!! note "Que veut dire *Commit* ?"
    *Commit changes* signifie simplement **« Enregistrer »**. GitHub garde une copie de **chaque** version : vous ne pouvez rien casser. Si vous déposez un fichier qui porte le même nom qu'un fichier existant, le nouveau **remplace** l'ancien.

### Mode d'emploi B – Modifier un fichier texte sur GitHub

1. Dans votre dépôt, **cliquez sur le fichier** (par exemple `geoportail.json`).
2. En haut à droite du contenu du fichier, cliquez sur l'icône **crayon** ✏️ (*Edit this file*, modifier ce fichier).
3. Modifiez le texte.
4. Cliquez sur le bouton vert **Commit changes…** (en haut à droite), puis à nouveau sur **Commit changes** dans la petite fenêtre qui s'ouvre.

### Mode d'emploi C – Renommer ou déplacer un fichier sur GitHub

1. Ouvrez le fichier, puis cliquez sur le crayon ✏️ (mode d'emploi B).
2. En haut, le **nom du fichier** est modifiable dans un champ : corrigez-le.
3. Pour **déplacer** le fichier dans un dossier, tapez le nom du dossier suivi d'une barre oblique **devant** le nom : `vecteur/batiments.geojson`. Pour le **remonter** d'un dossier, placez le curseur au début du nom et appuyez sur la touche `Retour arrière` (⌫).
4. **Commit changes**.

!!! warning "Fichiers binaires"
    Un fichier `.tif` ne s'ouvre pas dans l'éditeur (c'est un fichier **binaire**, pas du texte). Pour le renommer ou le déplacer : supprimez-le (menu **⋯** › **Delete file**, supprimer le fichier) et déposez-le à nouveau au bon endroit (mode d'emploi A).

### Mode d'emploi D – Voir le résultat sur votre site

1. Après chaque **Commit changes**, GitHub reconstruit votre site. Ouvrez l'onglet **Actions** du dépôt et attendez que la ligne du haut passe de 🟠 (en cours) à ✅ (terminé). C'est souvent l'affaire d'une ou deux minutes, mais cela peut prendre **jusqu'à 10 minutes**.
2. Allez sur votre site : `https://VOTRE-NOM.github.io/geoportail/`.
3. Rechargez la page **en vidant le cache** du navigateur, sinon il vous montre l'ancienne version :
    - **Windows** : `Ctrl` + `F5` ;
    - **Mac** : `Cmd` + `Maj` + `R`.
4. Regardez le panneau **« Fichiers du géoportail »**.

!!! tip "Gardez deux onglets ouverts en permanence"
    - **Onglet « dépôt »** : `https://github.com/VOTRE-NOM/geoportail`, pour déposer les fichiers ;
    - **Onglet « site »** : `https://VOTRE-NOM.github.io/geoportail/`, pour voir le résultat.

### Mode d'emploi E – Afficher les extensions des fichiers (Windows)

Par défaut, Windows **cache la fin des noms de fichiers** (`.geojson`, `.tif`…). Si vous renommez `export` en `limite_commune.geojson` sans voir l'extension, le fichier s'appellera en réalité `limite_commune.geojson.geojson`, et le géoportail ne le trouvera pas.

1. Ouvrez l'**Explorateur de fichiers** (icône de dossier jaune dans la barre des tâches).
2. **Windows 11** : menu **Afficher** (en haut) › **Afficher** › cochez **Extensions de noms de fichiers**.
   **Windows 10** : onglet **Affichage** (en haut) › cochez la case **Extensions de noms de fichiers**.
3. Les fichiers affichent maintenant leur extension : `export.geojson`.

Sur Mac, les extensions sont en général visibles. Sinon : **Finder** › **Réglages** › **Avancés** › cochez **Afficher toutes les extensions de fichier**.

### Mode d'emploi F – Lancer un outil de QGIS (la boîte à outils de traitements)

Presque toutes les opérations QGIS de l'exercice se font de la même manière :

1. Ouvrez la **Boîte à outils de traitements** : menu **Traitement** (en haut) › **Boîte à outils**. Elle s'ouvre dans un panneau à **droite** de la carte. (Raccourci : `Ctrl` + `Alt` + `T` sur Windows, `Cmd` + `Alt` + `T` sur Mac.)
2. En haut de ce panneau se trouve un **champ de recherche** (avec une loupe 🔍). Tapez un mot du nom de l'outil (par ex. `zones`).
3. La liste se filtre. **Double-cliquez** sur le nom exact de l'outil. Une fenêtre s'ouvre, avec les **paramètres** à gauche et une aide à droite.
4. Réglez les paramètres comme indiqué dans l'énoncé. Les listes déroulantes proposent les couches déjà ouvertes dans QGIS.
5. Le dernier paramètre est le **résultat** (en sortie). Par défaut, il est écrit `[Créer une couche temporaire]` : le résultat est gardé en mémoire, ce qui suffit pour les étapes intermédiaires. Quand l'énoncé demande un **fichier**, cliquez sur le bouton **…** à droite de ce champ › **Enregistrer vers un fichier…**, choisissez le dossier et le nom.
6. Cliquez sur **Exécuter** (en bas à droite). Une barre de progression avance, puis l'onglet **Journal** affiche les messages. Quand c'est terminé, cliquez sur **Fermer**.
7. La nouvelle couche apparaît en **haut** du panneau **Couches** (en bas à gauche).

!!! warning "Les couches temporaires disparaissent à la fermeture de QGIS"
    Une couche temporaire porte une petite icône de puce 🗔 à droite de son nom. Elle est perdue si vous fermez QGIS. Faites donc la partie 9 **d'une traite**, ou enregistrez les résultats intermédiaires dans des fichiers.

---

## Partie 3 – Choisir votre commune

Vous êtes **totalement libre** : choisissez **n'importe quelle commune de Suisse**. Prenez de préférence une commune que vous connaissez (votre lieu de domicile, de travail, de vacances…) : vous saurez mieux juger si vos données sont justes.

Pour récupérer les données de **votre** commune sans erreur, il vous faut son **numéro OFS** : un numéro unique attribué à chaque commune par l'Office fédéral de la statistique. Le **nom** ne suffit pas : plusieurs lieux portent le même nom (il y a par exemple plusieurs « Buchs » en Suisse), et une recherche par nom renvoie souvent une **localité** ou une **gare**, pas la **commune**. Par exemple, pour Bienne, la recherche propose « Bienne (BE) » et « Biel/Bienne (BE) », mais aucune des deux n'affiche la limite de la commune.

On affiche donc la couche officielle **« Limites de commune »** de swisstopo, puis on clique sur la commune.

1. Ouvrez la carte avec la couche des communes déjà chargée : [▶ map.geo.admin.ch – Limites de commune](https://map.geo.admin.ch/#/map?lang=fr&topic=ech&layers=ch.swisstopo.swissboundaries3d-gemeinde-flaeche.fill&bgLayer=ch.swisstopo.pixelkarte-grau){target=_blank}.
2. Dans le menu de gauche, sous **Cartes affichées**, vous voyez la couche **Limites de commune** avec l'année **2026** (les limites actuelles). Cliquez sur **Fermer menu** pour libérer la carte.
3. Dans la **barre de recherche** en haut, tapez le nom de votre commune et choisissez une proposition : la carte se déplace à cet endroit. (Peu importe la proposition choisie : elle sert seulement à vous amener au bon endroit.)
4. Les limites des communes sont dessinées en **violet**. **Cliquez à l'intérieur** de votre commune. La commune se colore en jaune et une fenêtre **Information objet** s'ouvre à droite.
5. Dans la rubrique **Limites de commune**, vérifiez que la commune colorée est bien la vôtre, puis **notez** sur une feuille ou dans un fichier :
    - le **Nom officiel de la commune** (par ex. `Biel/Bienne`) ;
    - le **Numéro OFS de commune** (par ex. `371` pour Biel/Bienne, `5477` pour Cossonay).

    ![La fenêtre « Information objet » après un clic dans la commune de Biel/Bienne : nom officiel et numéro OFS 371](img/limites-commune-bienne.jpg)

!!! info "Deux sources pour une même commune"
    La limite que vous voyez ici est celle de **swisstopo**, la limite officielle. Le polygone que vous téléchargerez à la partie 5 viendra d'**OpenStreetMap**, une autre source. Le **numéro OFS** est le même dans les deux : c'est lui qui permet de retrouver **la même commune** d'une source à l'autre.

!!! warning "Plusieurs communes dans la fenêtre ?"
    Si vous avez cliqué près d'une limite, la fenêtre peut lister **deux communes** (le chiffre à droite de « Limites de commune » indique combien). Cliquez sur chaque nom pour le déplier, et gardez celle qui vous intéresse. En cas de doute, fermez la fenêtre et cliquez **au milieu** de votre commune.

!!! example "🔍 Vecteur ou raster ? – Déjà un premier indice"
    Vous avez cliqué sur une commune et obtenu son **nom**, son **numéro**, sa **surface**… Ce sont des **attributs**. Selon vous, la couche « Limites de commune » est-elle une donnée vecteur ou raster ? Et le fond de plan gris en dessous ?

!!! tip "Petite commune ou grande ville ?"
    Tout fonctionne avec n'importe quelle commune. Mais une **grande ville** (Lausanne, Genève, Berne…) compte des dizaines de milliers de bâtiments : les fichiers sont plus lourds et les outils plus lents. Les encadrés **« Grande commune »** vous diront quoi faire. Pour une première fois, une commune de **moins de 20 000 habitants** est plus confortable.

---

## Partie 4 – Créer votre site à partir du modèle

Un **modèle** (*template*) contient déjà l'application de carte et les dossiers vides. Vous allez en faire une copie à votre nom.

### 4.1 Copier le modèle

1. Connectez-vous à GitHub, puis ouvrez le modèle : [github.com/regislon/geoportail-modele](https://github.com/regislon/geoportail-modele){target=_blank}.
2. En haut à droite, cliquez sur le bouton vert **Use this template** (utiliser ce modèle), puis sur **Create a new repository** (créer un nouveau dépôt).
3. Remplissez le formulaire :
    - **Owner** (propriétaire) : votre nom d'utilisateur (déjà sélectionné) ;
    - **Repository name** (nom du dépôt) : tapez `geoportail` (en minuscules) ;
    - **Description** : facultatif, par exemple « Géoportail de Cossonay » ;
    - choisissez **Public** (obligatoire pour que GitHub Pages soit gratuit).
4. Cliquez sur **Create repository** (créer le dépôt).
5. Vous êtes maintenant dans **votre** dépôt : en haut à gauche s'affiche `VOTRE-NOM / geoportail`. Vous voyez la liste des fichiers : `app`, `raster`, `vecteur`, `README.md`, `geoportail.json`, `index.html`.

### 4.2 Publier le site avec GitHub Pages

1. Dans votre dépôt, cliquez sur l'onglet **Settings** (paramètres, avec une roue dentée ⚙️, dans la rangée d'onglets en haut).
2. Dans le menu de gauche, rubrique **Code and automation** (code et automatisation), cliquez sur **Pages**.
3. Sous **Build and deployment** (génération et déploiement) :
    - **Source** : laissez **Deploy from a branch** (déployer à partir d'une branche) ;
    - **Branch** (branche) : cliquez sur **None** (aucune) et choisissez **main** (la branche principale). Laissez **/ (root)** (la racine du dépôt) à côté.
    - Cliquez sur **Save** (enregistrer).
4. Ouvrez l'onglet **Actions** du dépôt et attendez que le déploiement soit terminé (✅ vert à la place du 🟠 ; souvent 1 à 2 minutes, parfois jusqu'à 10). Revenez dans **Settings › Pages** et rechargez la page (touche `F5`). Un encadré apparaît en haut : *Your site is live at `https://VOTRE-NOM.github.io/geoportail/`* (votre site est en ligne à cette adresse).
5. Cliquez sur **Visit site** (voir le site). Un nouvel onglet s'ouvre : c'est votre **onglet « site »**.
6. Vous voyez une carte de la Suisse et, à gauche, le panneau **« Fichiers du géoportail »**. La ligne `geoportail.json` est ✅ (les réglages sont lus), les fichiers de données sont ❌ : **c'est normal**, vous n'avez encore déposé aucune donnée.

### 4.3 Mettre votre titre et votre nom

Le fichier `geoportail.json` contient les réglages de votre carte. Il est écrit en **JSON**, un format texte que vous reverrez au chapitre 5.

1. Dans l'onglet « dépôt », ouvrez `geoportail.json` en mode modification ([**mode d'emploi B**](#mode-demploi-b-modifier-un-fichier-texte-sur-github)). Vous voyez :

    ```json
    {
      "titre": "Géoportail de ma commune",
      "auteur": "Prénom Nom",
      "couleur_limite": "#d81b60",
      "couleur_points": "#1565c0",
      "couches_wmts": []
    }
    ```

2. Modifiez **uniquement le texte entre guillemets** des deux premières lignes, par exemple :

    ```json
      "titre": "Géoportail de Cossonay",
      "auteur": "Jeanne Dupont",
    ```

3. **Commit changes**, puis vérifiez sur votre site ([**mode d'emploi D**](#mode-demploi-d-voir-le-resultat-sur-votre-site)) : le titre et votre nom apparaissent en haut à gauche.

!!! warning "Les trois règles du JSON"
    1. Le texte est **toujours entre guillemets droits** `"…"`, jamais `« »` ni `“ ”`.
    2. Les éléments sont **séparés par une virgule**…
    3. …mais il n'y a **pas de virgule après le dernier élément**.

    En cas d'erreur, la carte affiche un **cadre rouge** qui indique la ligne fautive.

---

## Partie 5 – Limite communale et bâtiments : vos premières données vectorielles

[OpenStreetMap](https://www.openstreetmap.org) (OSM) est une base de données géographique **mondiale, libre et collaborative**, une sorte de Wikipédia des cartes. Le site **overpass turbo** permet d'en extraire des objets avec une **requête** et de les télécharger en **GeoJSON**.

### 5.1 La limite communale

1. Ouvrez [overpass-turbo.eu](https://overpass-turbo.eu){target=_blank}. L'écran est coupé en deux : à **gauche**, un éditeur de texte (la requête) ; à **droite**, une carte.
2. Cliquez dans l'éditeur de gauche, sélectionnez tout son contenu (`Ctrl` + `A`, ou `Cmd` + `A` sur Mac) et effacez-le (touche `Suppr`).
3. Copiez la requête ci-dessous (bouton 📋 en haut à droite du cadre) et collez-la dans l'éditeur (`Ctrl` + `V`) :

    ```text
    [out:json][timeout:60];
    area["ISO3166-1"="CH"][admin_level=2]->.suisse;
    relation(area.suisse)["boundary"="administrative"]["admin_level"="8"]["swisstopo:BFS_NUMMER"="5477"];
    out body;
    way(r);
    out skel;
    node(w);
    out skel qt;
    ```

    (Les quatre dernières lignes demandent **uniquement le contour** de la commune. Une requête plus courte ajouterait aussi un **point** pour le chef-lieu, et ce point empêcherait QGIS de découper la carte à la partie 7.)

4. À la **ligne 3**, remplacez `5477` (le numéro de Cossonay) par **le numéro OFS de votre commune**, noté à la partie 3. Gardez les guillemets : par exemple `"371"` pour Biel/Bienne.
5. Cliquez sur **Exécuter** (bouton ▶ en haut à gauche). Après quelques secondes, votre commune apparaît sur la carte de droite, entourée et remplie.
6. Vérifiez qu'il n'y a **qu'une seule** commune, et que c'est **la bonne** (dans le bon canton). Il ne doit y avoir **aucun rond** (point) sur la carte, seulement la surface de la commune.
7. Cliquez sur **Exporter** (en haut). Dans la fenêtre, sur la ligne **GeoJSON**, cliquez sur **télécharger**. Un fichier `export.geojson` arrive dans votre dossier **Téléchargements**.
8. Dans l'explorateur de fichiers ([**mode d'emploi E**](#mode-demploi-e-afficher-les-extensions-des-fichiers-windows) si vous êtes sur Windows), **renommez** ce fichier en `limite_commune.geojson`.

!!! failure "Ça ne marche pas ?"
    - **Rien n'apparaît** : vérifiez le numéro (il doit être entre guillemets droits `"…"`, sans espace) et revérifiez-le sur map.geo.admin.ch (partie 3). La ligne 3 doit se terminer par `;`.
    - **Une autre commune apparaît** : vous avez recopié le numéro d'une commune voisine. Revenez à la partie 3.

    - **Message « server is at capacity », « timeout » ou « 504 »** : le serveur est surchargé. Attendez une minute et cliquez de nouveau sur **Exécuter**. Si cela persiste, changez de serveur : **Paramètres** (en haut) › **Paramètres généraux** › **Serveur** : choisissez une autre adresse dans la liste, fermez, puis **Exécuter**.
    - **En dernier recours**, utilisez les [données de secours](#donnees-de-secours) de Cossonay.

### 5.2 Les bâtiments

1. Dans overpass turbo, effacez à nouveau la requête et collez celle-ci :

    ```text
    [out:json][timeout:120];
    area["ISO3166-1"="CH"][admin_level=2]->.suisse;
    relation(area.suisse)["boundary"="administrative"]["admin_level"="8"]["swisstopo:BFS_NUMMER"="5477"];
    map_to_area->.commune;
    (
      way["building"](area.commune);
      relation["building"](area.commune);
    );
    out geom;
    ```

2. À la **ligne 3**, remplacez `5477` par **le numéro OFS de votre commune**, exactement comme pour la limite.
3. Cliquez sur **Exécuter**. Si un message vous prévient que la requête renvoie **beaucoup de données**, cliquez sur **poursuivre quand même**.
4. Les bâtiments apparaissent sur la carte de droite. Zoomez avec la molette pour les voir.
5. **Exporter** › ligne **GeoJSON** › **télécharger**, puis renommez `export.geojson` en `batiments.geojson`.

!!! warning "Grande commune"
    Si `batiments.geojson` pèse **plus de 25 Mo** (taille maximale d'un dépôt par le navigateur sur GitHub), ne le déposez pas tout de suite : gardez-le sur votre ordinateur. À la partie 9, vous n'en garderez que les bâtiments d'un kilomètre carré, et le fichier sera beaucoup plus léger.

### 5.3 Déposer les deux fichiers sur GitHub

!!! warning "Grande commune : `batiments.geojson` de plus de 25 Mo ?"
    Faites seulement les étapes 1, 3, 4 et 5 ci-dessous, en déposant **uniquement** `limite_commune.geojson`. Gardez `batiments.geojson` sur votre ordinateur : vous le publierez, allégé, à la partie 9. Pour l'encadré 🔍 qui suit, cliquez sur les bâtiments de la [démo de Cossonay](exemple/index.html){target=_blank} au lieu de votre site.

1. Déposez `limite_commune.geojson` et `batiments.geojson` dans le dossier **`vecteur`** de votre dépôt ([**mode d'emploi A**](#mode-demploi-a-deposer-un-fichier-dans-un-dossier-de-github)). Vous pouvez glisser les deux fichiers en même temps.
2. Dans la liste des fichiers du dossier `vecteur`, **cliquez sur `batiments.geojson`** : GitHub **affiche directement vos bâtiments sur une carte** ! GitHub sait donc lire votre fichier.
3. **Patientez un peu.** Après le **Commit changes**, GitHub doit d'abord republier votre site : ouvrez l'onglet **Actions** du dépôt et attendez que la ligne du haut passe de 🟠 à ✅ (souvent une ou deux minutes).
4. **Allez voir votre premier résultat !** Ouvrez votre onglet « site » et rechargez-le en vidant le cache ([**mode d'emploi D**](#mode-demploi-d-voir-le-resultat-sur-votre-site)). La carte se centre sur votre commune : vous voyez sa **limite** en pointillés et ses **bâtiments** en couleur.
5. **Vérifiez que les données se chargent correctement** dans le panneau **« Fichiers du géoportail »**, à gauche :
    - `limite_commune.geojson` : ✅, avec **1 polygone** et le **nom de votre commune** : vérifiez que c'est bien la bonne ;
    - `batiments.geojson` : ⚠️, avec le **nombre de bâtiments** lus. Le ⚠️ est normal à ce stade : il signale seulement que les bâtiments n'ont pas encore de hauteur ;
    - `points_interet.geojson` et `carte_nationale.tif` : encore ❌, puisque vous ne les avez pas encore déposés.

    ![Le géoportail de Cossonay après la partie 5 : limite communale et bâtiments sur la carte, panneau « Fichiers du géoportail » à gauche](img/resultat-partie5.jpg)

    Une ligne reste ❌ alors que vous avez déposé le fichier ? Lisez le message sous la ligne et vérifiez le **dossier** et le **nom exact** du fichier (voir [En cas de problème](#en-cas-de-probleme)). Rien n'a changé du tout ? Attendez encore une minute et rechargez.

!!! success "Votre géoportail est en ligne"
    Votre commune, ses limites et ses bâtiments sont maintenant **publiés sur le web** : envoyez l'adresse `https://VOTRE-NOM.github.io/geoportail/` à quelqu'un, ou ouvrez-la sur votre téléphone. Les parties suivantes vont l'enrichir couche par couche.

!!! example "🔍 Vecteur ou raster ? – Les attributs"
    1. Sur votre site, **cliquez sur un bâtiment**. Une fiche bleue **VECTEUR** s'ouvre. Combien d'**attributs** porte ce bâtiment ? Lesquels sont intéressants (type, adresse, nom…) ?
    2. Cliquez sur un autre bâtiment : les attributs sont-ils les mêmes ?
    3. Dans le panneau « Fichiers du géoportail », relevez le **nombre de bâtiments** et la **taille du fichier** `batiments.geojson`.
    4. La ligne `batiments.geojson` porte un ⚠️ : les bâtiments d'OpenStreetMap n'ont presque jamais d'attribut de **hauteur**. Le géoportail leur donne une hauteur **inventée**. À la partie 9, vous la remplacerez par une hauteur **estimée à partir du lidar**.

---

## Partie 6 – Dessiner vos lieux préférés : créer soi-même des données vectorielles

Jusqu'ici, vous avez **téléchargé** des données. Maintenant, vous allez **en créer** : quelques points, avec leurs attributs.

1. Ouvrez [geojson.io](https://geojson.io){target=_blank} (le site est en anglais). L'écran comporte une **barre d'outils** en haut, la **carte** au centre et, à droite, le **code GeoJSON** (onglet **JSON**).
2. Cliquez dans le champ **Search** (rechercher, en haut de la carte), tapez le nom de votre commune et appuyez sur `Entrée` : la carte zoome sur la commune.
3. Pour mieux voir où vous êtes, cliquez sur l'icône des **couches** (des feuilles empilées, en haut à droite) et choisissez un fond **satellite**.
4. Dans la barre d'outils, cliquez sur l'outil **point** (le petit rond **●**, deuxième icône depuis la gauche).
5. Cliquez sur la carte à l'endroit d'un lieu **public** que vous aimez (l'école, une boulangerie, un point de vue, une place de jeux…). Un point apparaît.

    !!! warning "Votre site est public"
        Tout le monde peut voir votre dépôt et votre site. Ne placez **pas** votre domicile ni celui de quelqu'un d'autre.

6. Recommencez pour avoir **3 à 5 lieux** (recliquez sur l'outil point avant chaque nouveau point si nécessaire). Appuyez sur `Échap` quand vous avez fini.
7. Regardez le panneau **JSON** à droite : votre **GeoJSON** s'est construit tout seul. Chaque point ressemble à ceci :

    ```json
    {
      "type": "Feature",
      "properties": {},
      "geometry": {
        "coordinates": [6.5081, 46.6224],
        "type": "Point"
      }
    }
    ```

8. Pour chaque point, **cliquez dans le texte** juste entre les accolades de `"properties": {}` et tapez ses attributs. Le point devient par exemple :

    ```json
      "properties": {
        "nom": "Centre Venoge",
        "description": "Salle du cours CFGéo"
      },
    ```

    - `nom` : le nom du lieu, **affiché sur la carte** (obligatoire) ;
    - `description` : une phrase (facultatif) ;
    - `photo` : l'adresse web d'une image (facultatif), par exemple trouvée sur Wikipédia : clic droit sur l'image › **Copier l'adresse de l'image**.

9. Cliquez en dehors du texte. Si le JSON est valide, les points restent sur la carte ; sinon, une erreur rouge s'affiche (vérifiez les **virgules** et les **guillemets**).
10. En haut à droite, cliquez sur **Export** (exporter), choisissez **GeoJSON** et téléchargez le fichier.
11. Renommez-le en `points_interet.geojson` et déposez-le dans le dossier **`vecteur`** de votre dépôt ([**mode d'emploi A**](#mode-demploi-a-deposer-un-fichier-dans-un-dossier-de-github)).
12. Regardez votre site ([**mode d'emploi D**](#mode-demploi-d-voir-le-resultat-sur-votre-site)) : vos points apparaissent avec leur nom. Cliquez dessus.

!!! example "🔍 Vecteur ou raster ? – Les coordonnées"
    1. Dans le GeoJSON de geojson.io, les coordonnées d'un point sont-elles écrites **longitude puis latitude**, ou l'inverse ? Dans quel **système de coordonnées** sont-elles (degrés ou mètres) ?
    2. Combien de nombres faut-il pour décrire **un point** ? Combien pour un bâtiment rectangulaire ? (Ouvrez `batiments.geojson` sur GitHub et cliquez sur le bouton **Code** pour voir le texte. Indice : comparez le **premier** et le **dernier** couple de coordonnées d'un polygone.)
    3. Quelle est la **taille** de `points_interet.geojson` (affichée dans le panneau « Fichiers du géoportail ») ?

---

## Partie 7 – Découper la carte nationale : vos premières données raster

Vous allez télécharger une feuille de la **carte nationale au 1:25 000** de swisstopo, une **image** GeoTIFF, et la **découper selon la limite de votre commune** dans QGIS.

### 7.1 Télécharger la feuille de carte

La carte nationale est vendue en **feuilles** rectangulaires, numérotées. Une commune peut tomber sur **une seule feuille** (cas le plus fréquent) ou **à cheval sur deux feuilles, voire plus**. Commencez par le vérifier.

**Trouver le numéro de votre ou de vos feuilles**

1. Ouvrez la carte des communes et des feuilles : [▶ map.geo.admin.ch – Limites de commune et découpage de la carte nationale](https://map.geo.admin.ch/#/map?lang=fr&topic=ech&layers=ch.swisstopo.swissboundaries3d-gemeinde-flaeche.fill;ch.swisstopo.pixelkarte-pk25.metadata&bgLayer=ch.swisstopo.pixelkarte-grau){target=_blank}. Les feuilles apparaissent en grands rectangles colorés, séparés par des **traits noirs**.
2. Cliquez sur **Fermer menu**, cherchez votre commune dans la barre de recherche, puis **cliquez à l'intérieur** de votre commune.
3. La fenêtre **Information objet** affiche votre commune (rubrique *Limites de commune*) et, plus bas, la feuille à cet endroit (rubrique *Découpage carte nationale 25 Raster*) : **notez le Numéro de la feuille** (par ex. `1222` pour Cossonay).
4. Regardez si la limite de votre commune (surlignée en orange) **traverse un trait noir** entre deux feuilles. Si oui, cliquez aussi **dans la partie de la commune située de l'autre côté du trait** et notez le numéro de cette deuxième feuille.

![Daillens (VD) est coupée par le trait entre les feuilles 1222 et 1223 : il faudra télécharger les deux](img/feuilles-daillens.jpg)

**Télécharger la ou les feuilles**

1. Ouvrez la page [Swiss Map Raster 25](https://www.swisstopo.admin.ch/fr/carte-nationale-swiss-map-raster-25){target=_blank} de swisstopo.
2. Si un bandeau vous demande d'accepter un suivi statistique, cliquez sur **Poursuivre sans acquisition de données**.
3. Descendez jusqu'à la section **Swiss Map Raster 25 – Download** : une petite carte de la Suisse s'y trouve.
4. Laissez le **Mode de sélection** sur **Sélection par clic**.
5. Zoomez sur la petite carte (molette ou bouton **+**) jusqu'à voir apparaître le **découpage en feuilles** de la carte nationale, puis **cliquez sur la feuille** dont vous avez noté le numéro.
6. Dans les options qui apparaissent sous la carte, choisissez l'**année la plus récente** et la variante **Indexed** (le nom du fichier se termine par `_indexed_2056.tif`).
7. Cliquez sur le lien du fichier `.tif` pour le télécharger (environ 15 Mo). Il arrive dans vos **Téléchargements**, avec un nom comme `swiss-map-raster25_2023_1222_indexed_2056.tif`.
8. Votre commune est sur **plusieurs feuilles** ? Recommencez les étapes 5 à 7 pour **chaque** feuille notée, toujours en variante *Indexed* et **la même année** si possible.

!!! warning "Prenez bien la variante *Indexed*"
    swisstopo propose plusieurs variantes de la même feuille : *Colour*, *Grey*, *Winter* et *Indexed*. Seule **Indexed** stocke **un numéro de couleur par pixel** avec une **palette** : c'est elle que décrit la suite de l'exercice. La variante *Colour* contient trois bandes (rouge, vert, bleu) et pèse environ **300 Mo** par feuille au lieu d'une quinzaine : trop lourd pour la suite.

!!! question "Que veut dire ce nom de fichier ?"
    `swiss-map-raster25` = carte nationale 1:25 000 en raster · `2023` = année · `1222` = numéro de la feuille · `indexed` = couleurs **indexées** (une palette) · `2056` = **système de coordonnées** MN95. La taille d'un pixel (**1,25 m**) n'est pas dans le nom : vous la trouverez dans QGIS.

### 7.2 Ouvrir les données dans QGIS

1. Lancez **QGIS**. Sur l'écran d'accueil, double-cliquez sur **Nouveau projet vide** (ou menu **Projet › Nouveau**).
2. Repérez les zones de l'écran :
    - en haut : les **menus** (Projet, Éditer, Vue, Couche…) et des **barres d'outils** pleines d'icônes ;
    - à gauche, en haut : l'**Explorateur** (vos dossiers) ; à gauche, en bas : le panneau **Couches** (les données ouvertes) ;
    - au centre : la **carte** ;
    - tout en bas : la **barre d'état**, qui affiche les coordonnées de la souris et, tout à droite, le **système de coordonnées du projet** (par ex. `EPSG:2056`).
3. Ouvrez votre dossier **Téléchargements** dans l'explorateur de fichiers de votre ordinateur, puis **glissez-déposez** dans la carte de QGIS :
    - le ou les fichiers `.tif` de la carte nationale ;
    - votre fichier `limite_commune.geojson`.
4. Les couches apparaissent dans le panneau **Couches**. Si la carte nationale cache la limite, **faites glisser** `limite_commune` **au-dessus** de la carte nationale dans ce panneau (la couche du haut est dessinée par-dessus les autres).
5. Faites un **clic droit** sur `limite_commune` › **Zoomer sur la couche**.

!!! example "🔍 Vecteur ou raster ? – Ce qu'il y a dans un raster"
    1. Faites un **clic droit** sur la couche de la carte nationale › **Propriétés…** › onglet **Information** (à gauche). Relevez :
        - les **dimensions** (largeur × hauteur, en pixels) ;
        - la **taille des pixels** (ligne *Résolution* ou *Taille de pixel*) ;
        - le **nombre de bandes** ;
        - le **système de coordonnées** (SCR).
    2. Toujours dans les propriétés, onglet **Symbologie** : le **type de rendu** est **Palette/Valeurs uniques**. Chaque pixel ne stocke **qu'un numéro** de couleur (de 0 à 255), et une **palette** dit quelle couleur correspond à chaque numéro. Faites le lien avec le chapitre 2. Fermez la fenêtre avec **Annuler**.
    3. Dans la barre d'outils, cliquez sur l'outil **Identifier les entités** (une flèche avec un « i » bleu ⓘ), puis cliquez sur une **maison noire** de la carte nationale. Que vous apprend QGIS sur cette « maison » ? Comparez avec ce que vous avez obtenu en cliquant sur un bâtiment vecteur à la partie 5.
    4. Zoomez très fort (molette) sur la carte nationale, jusqu'à voir des **carrés**. Que sont ces carrés ? Faites la même chose sur la limite communale : voit-on aussi des carrés ?

### 7.3 Seulement si votre commune est sur plusieurs feuilles : assembler les feuilles

Votre commune tient sur **une seule feuille** ? Passez directement à la partie 7.4.

Sinon, vous avez dans QGIS **deux feuilles (ou plus), posées côte à côte** : ce sont deux fichiers séparés. Or l'outil de découpage n'accepte **qu'un seul raster** en entrée. Il faut donc d'abord les **assembler en une seule image**, une **mosaïque**. QGIS le fait avec un **raster virtuel** : un petit fichier qui ne recopie pas les pixels, mais **indique où trouver chaque feuille** et comment les juxtaposer.

1. Ouvrez la boîte à outils et cherchez `virtuel` ([**mode d'emploi F**](#mode-demploi-f-lancer-un-outil-de-qgis-la-boite-a-outils-de-traitements)). Double-cliquez sur **Construire un raster virtuel** (dans le groupe *GDAL › Divers raster*).
2. **Couches en entrée** : cliquez sur le bouton **…** à droite. Une liste des couches ouvertes s'affiche : **cochez toutes les feuilles** de la carte nationale (pas `limite_commune`), puis cliquez sur **OK** (ou sur la flèche ◀ en haut pour revenir). Le champ indique « 2 éléments sélectionnés » (ou plus).
3. **Résolution** : laissez **Moyenne**. Toutes les feuilles ont les mêmes pixels de 1,25 m, le choix ne change rien.
4. ⚠️ **Décochez** la case **Placer chaque fichier en entrée dans une bande séparée**. Elle est **cochée par défaut** : si vous la laissez, QGIS **empile** les feuilles comme les bandes d'une image (bande 1 = feuille 1, bande 2 = feuille 2) au lieu de les mettre **côte à côte**, et la palette de couleurs est perdue.
5. Laissez les autres paramètres tels quels. Tout en bas, **Virtuel** : laissez `[Enregistrer dans un fichier temporaire]`.
6. **Exécuter**, puis **Fermer**. Une couche **Virtuel** apparaît : les feuilles sont réunies **sans couture**.
7. **Vérifiez** : clic droit sur **Virtuel** › **Propriétés…** › **Information**. Il doit y avoir **une seule bande**, et dans l'onglet **Symbologie**, le rendu doit être **Palette/Valeurs uniques**. Si vous voyez **2 bandes**, supprimez la couche **Virtuel** (clic droit › **Supprimer la couche…**) et recommencez en décochant bien la case de l'étape 4.
8. Dans le panneau **Couches**, **décochez** les feuilles séparées pour ne garder visible que **Virtuel**.

À l'étape suivante (7.4), choisissez **Virtuel** comme **Couche source** à la place d'une feuille.

![Daillens, à cheval sur les feuilles 1222 et 1223 : après assemblage et découpage, la carte est continue](img/mosaique-daillens.jpg)

!!! example "🔍 Vecteur ou raster ? – Un raster en morceaux"
    1. Les données **raster** de swisstopo sont livrées en **feuilles** ou en **tuiles** (vous le reverrez à la partie 9 avec le lidar, en carrés d'un kilomètre). Pourquoi ne livre-t-on pas la carte de toute la Suisse en un seul fichier ? (Pensez à sa taille.)
    2. Et votre `limite_commune.geojson` : a-t-il fallu l'**assembler** à partir de plusieurs morceaux ?

### 7.4 Découper selon la commune

1. Ouvrez la boîte à outils et cherchez `masque` ([**mode d'emploi F**](#mode-demploi-f-lancer-un-outil-de-qgis-la-boite-a-outils-de-traitements)). Double-cliquez sur **Découper un raster selon une couche de masque** (dans le groupe *GDAL › Extraction raster*).
2. Réglez les paramètres, dans l'ordre de la fenêtre :
    - **Couche source** : la carte nationale (ou la couche **Virtuel** si vous avez assemblé plusieurs feuilles en 7.3) ;
    - **Couche de masque** : `limite_commune` ;
    - laissez vides les champs de SCR source et cible ;
    - cochez **Créer une bande alpha en sortie** (selon la version : *bande de transparence*). Ainsi, tout ce qui est **hors de la commune** deviendra **transparent** ;
    - vérifiez que **Faire coïncider l'emprise du raster découpé avec l'emprise de la couche de masque** est **cochée** ;
    - cochez **Conserver la résolution du raster d'entrée**.
3. Cliquez sur **Paramètres avancés** pour les déplier. Dans **Profil**, choisissez **Compression élevée** : le fichier sera **compressé sans perte** (algorithme DEFLATE, comme dans un `.zip`).
4. Tout en bas, champ **Découpé (masque)** : cliquez sur **…** › **Enregistrer vers un fichier…**, choisissez votre dossier **Téléchargements**, tapez le nom `carte_nationale` et cliquez sur **Enregistrer**. QGIS ajoute lui-même l'extension `.tif`.
5. Cliquez sur **Exécuter**, attendez la fin, puis **Fermer**.
6. Dans le panneau **Couches**, **décochez** la feuille complète (case à gauche de son nom) : seule la carte découpée selon votre commune reste visible.

!!! warning "Grande commune : fichier de plus de 25 Mo ?"
    Supprimez la couche `carte_nationale` du projet (clic droit › **Supprimer la couche…**) et refaites l'étape 2 en **décochant** *Conserver la résolution du raster d'entrée*, en **cochant** *Définir la résolution du fichier en sortie*, et en tapant `2.5` dans les deux champs de résolution (X et Y). Les pixels mesureront 2,5 m au lieu de 1,25 m : la carte aura **4 fois moins de pixels**, et le fichier sera nettement plus léger.

### 7.5 Déposer le raster sur GitHub

1. Vérifiez la **taille** de `carte_nationale.tif` dans votre explorateur de fichiers : elle doit être **inférieure à 25 Mo**.
2. Déposez-le dans le dossier **`raster`** de votre dépôt ([**mode d'emploi A**](#mode-demploi-a-deposer-un-fichier-dans-un-dossier-de-github)).
3. Regardez votre site ([**mode d'emploi D**](#mode-demploi-d-voir-le-resultat-sur-votre-site)) : la carte nationale apparaît, découpée selon votre commune. Jouez avec le **curseur d'opacité** sous « Carte nationale (extrait) » pour faire apparaître le fond en dessous.

!!! example "🔍 Vecteur ou raster ? – Zoomer et cliquer"
    1. **Cliquez sur la carte nationale**, à un endroit sans bâtiment vecteur (dans un champ, sur une route…). Une fiche orange **RASTER** s'ouvre. Que contient-elle ? Y a-t-il un nom, une adresse, une catégorie ?
    2. Cliquez sur une **maison noire** dessinée sur la carte nationale, à côté de laquelle il n'y a pas de bâtiment vecteur (ou décochez « Bâtiments » dans le panneau). Le géoportail sait-il que c'est une maison ?
    3. **Zoomez au maximum** sur la carte nationale : que voyez-vous apparaître ? Zoomez de la même manière sur un bâtiment vecteur : ses bords deviennent-ils aussi des escaliers ?
    4. Relevez la **taille** de `carte_nationale.tif` (panneau « Fichiers du géoportail ») et comparez avec celle de la feuille complète téléchargée. Pourquoi l'extrait est-il **si léger** ? (Deux raisons : la surface, et…)

---

## Partie 8 – Ajouter les orthophotos par WMTS : un raster qu'on ne télécharge pas

Les orthophotos **SWISSIMAGE** de toute la Suisse pèsent **plusieurs téraoctets** : impossible de les déposer sur GitHub ! On les **consomme** plutôt depuis un **géoservice WMTS** de swisstopo. Ce serveur envoie à votre navigateur de **petites images carrées** (les **tuiles**), uniquement pour l'endroit et le niveau de zoom que vous regardez.

1. Ouvrez `geoportail.json` en mode modification ([**mode d'emploi B**](#mode-demploi-b-modifier-un-fichier-texte-sur-github)).
2. Repérez la ligne `"couches_wmts": []`. **Remplacez-la entièrement** par :

    ```json
      "couches_wmts": [
        {
          "nom": "Orthophoto SWISSIMAGE",
          "url": "https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/3857/{z}/{x}/{y}.jpeg"
        }
      ]
    ```

3. Vérifiez que la ligne **précédente** (`"couleur_points": …`) se termine bien par une **virgule**, et qu'il n'y a **rien après** le crochet fermant `]` sauf l'accolade finale `}`.
4. **Commit changes**, puis regardez votre site ([**mode d'emploi D**](#mode-demploi-d-voir-le-resultat-sur-votre-site)) : les orthophotos apparaissent sous vos données. Une ligne « Orthophoto SWISSIMAGE » s'est ajoutée dans le panneau **Couches**.
5. Dans votre commune, la carte nationale est dessinée **par-dessus** l'orthophoto. Pour bien voir l'orthophoto, **décochez** « Carte nationale (extrait) » dans le panneau **Couches**.

### Décortiquer l'adresse d'une tuile

L'adresse que vous avez collée est un **modèle** : le géoportail remplace `{z}`, `{x}` et `{y}` par le **niveau de zoom**, la **colonne** et la **ligne** de chaque tuile.

| Partie de l'adresse | Signification |
|---|---|
| `https://wmts.geo.admin.ch/1.0.0/` | le serveur WMTS de la Confédération |
| `ch.swisstopo.swissimage` | l'**identifiant de la couche** |
| `current` | la **date** (ici : la plus récente) |
| `3857` | la **grille de tuiles** : Web Mercator, celle de toutes les cartes web |
| `{z}/{x}/{y}` | **zoom / colonne / ligne** de la tuile |
| `.jpeg` | le **format d'image** des tuiles |

### À vous : une deuxième couche WMTS

Ajoutez une **deuxième couche** dans la liste. Attention : une **virgule** sépare les deux blocs `{…}`. Le résultat doit ressembler à ceci :

```json
  "couches_wmts": [
    {
      "nom": "Orthophoto SWISSIMAGE",
      "url": "https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/3857/{z}/{x}/{y}.jpeg"
    },
    {
      "nom": "Carte Siegfried 1900",
      "url": "https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.zeitreihen/default/19001231/3857/{z}/{x}/{y}.png",
      "visible": false
    }
  ]
```

(`"visible": false` : la couche est chargée, mais décochée au démarrage. Cochez-la dans le panneau **Couches**.)

Choisissez la couche qui vous plaît. Il suffit de changer l'**identifiant**, la **date** et le **format** dans l'adresse :

| Couche | Identifiant | Date | Format |
|---|---|---|---|
| Carte Siegfried vers 1900 (voyage dans le temps) | `ch.swisstopo.zeitreihen` | `19001231` | `png` |
| Carte nationale vers 1950 | `ch.swisstopo.zeitreihen` | `19501231` | `png` |
| Orthophoto en noir et blanc de 1998 | `ch.swisstopo.swissimage-product` | `1998` | `jpeg` |
| Plan cadastral (mensuration officielle) | `ch.kantone.cadastralwebmap-farbe` | `current` | `png` |

!!! example "🔍 Vecteur ou raster ? – Fichier ou service"
    1. Cliquez sur l'orthophoto, **hors de votre commune**. Que dit la fiche ? Pourquoi ne peut-on rien interroger ?
    2. Sur votre site, appuyez sur `F12` : les **outils de développement** du navigateur s'ouvrent. Cliquez sur l'onglet **Réseau** (*Network*) et tapez `wmts.geo.admin.ch` dans son champ **Filtre**, puis déplacez-vous et zoomez sur la carte. Chaque ligne qui apparaît est une **tuile** téléchargée. Combien en voyez-vous passer ? Quelle est la taille d'une tuile (colonne *Taille*) ?
    3. Pour la carte nationale, c'est **vous** qui avez fourni le fichier. Pour l'orthophoto, **qui stocke** les données ? Que se passe-t-il si le serveur de swisstopo tombe en panne ?

---

## Partie 9 – La hauteur des bâtiments avec le lidar : du raster au vecteur

Voici la partie la plus spectaculaire : vous allez **utiliser des rasters pour enrichir des vecteurs**.

Le **lidar** est un laser embarqué dans un avion qui mesure l'altitude de millions de points. swisstopo en tire deux **rasters** d'altitude, avec un pixel de 50 cm :

- **swissALTI3D**, le **modèle numérique de terrain** (**MNT**) : l'altitude du **sol nu**, comme si on avait enlevé les maisons et les arbres ;
- **swissSURFACE3D Raster**, le **modèle numérique de surface** (**MNS**) : l'altitude de **tout ce qu'on voit d'avion**, toits des bâtiments compris.

Sur un bâtiment : **hauteur ≈ altitude du toit (MNS) − altitude du sol (MNT)**. Ce sera une **estimation** : vous vérifierez les valeurs avant de les publier.

Pour garder des fichiers légers, on travaille sur **une seule tuile de 1 km × 1 km** : celle qui contient le **centre** de votre commune (ou son quartier le plus intéressant).

### 9.1 Télécharger les deux tuiles lidar

1. Ouvrez la page [swissSURFACE3D Raster](https://www.swisstopo.admin.ch/fr/modele-altimetrique-swisssurface3d-raster){target=_blank} et descendez jusqu'à **swissSURFACE3D Raster – Download**.
2. **Mode de sélection** : **Sélection par clic**. Zoomez sur votre commune jusqu'à voir apparaître un **quadrillage** de carrés d'un kilomètre, puis **cliquez sur le carré** du centre de votre commune.
3. Dans les options, choisissez le format **Cloud Optimized GeoTIFF**, la résolution **0.5** (m) et l'**année la plus récente**, puis cliquez sur le lien du fichier `.tif` (10 à 20 Mo).
4. Le nom du fichier contient les **coordonnées** de la tuile, par exemple `swisssurface3d-raster_2025_2528-1162_0.5_2056_5728.tif` → tuile `2528-1162`. **Notez-les.**
5. Faites de même sur la page [swissALTI3D](https://www.swisstopo.admin.ch/fr/modele-altimetrique-swissalti3d){target=_blank}, pour **la même tuile** (mêmes coordonnées dans le nom du fichier), en résolution **0.5** et au format **Cloud Optimized GeoTIFF**.

### 9.2 Ouvrir les données dans QGIS

1. Dans QGIS (vous pouvez continuer dans le même projet), glissez-déposez :
    - la tuile **swissSURFACE3D** (`swisssurface3d-raster_…tif`) ;
    - la tuile **swissALTI3D** (`swissalti3d_…tif`) ;
    - votre fichier **`batiments.geojson`** de la partie 5.
2. Clic droit sur la tuile swissALTI3D › **Zoomer sur la couche**. Les deux tuiles s'affichent en **niveaux de gris** : clair = haut, foncé = bas.

!!! example "🔍 Vecteur ou raster ? – Un raster qui n'est pas une image"
    1. Avec l'outil **Identifier les entités** (ⓘ), cliquez sur un toit, puis sur une route juste à côté. Quelle valeur vous donne chaque tuile ? Que représente cette valeur ? (Ce n'est plus une couleur, comme pour la carte nationale !)
    2. Dans les **Propriétés › Information** de la tuile swissSURFACE3D, relevez les **dimensions** en pixels et le **type de données** (*Float32* : un nombre à virgule par pixel, codé sur 4 octets). Faites le calcul : combien d'octets pour la tuile **sans compression** ?

### 9.3 Préparer les bâtiments

**Étape 1 – Mettre les bâtiments dans le même système de coordonnées que le lidar.**
Les bâtiments d'OSM sont en **WGS84** (des degrés), les tuiles lidar en **MN95** (des mètres).

1. Boîte à outils ([**mode d'emploi F**](#mode-demploi-f-lancer-un-outil-de-qgis-la-boite-a-outils-de-traitements)), cherchez `reprojeter`, double-cliquez sur **Reprojeter une couche**.
2. **Couche source** : `batiments`.
3. **SCR cible** : cliquez sur l'icône du **globe** à droite du champ, tapez `2056` dans le **Filtre**, cliquez sur **CH1903+ / LV95 – EPSG:2056** dans la liste, puis **OK**.
4. Laissez **Reprojeté** sur `[Créer une couche temporaire]`. **Exécuter**, puis **Fermer**. Une couche **Reprojeté** apparaît.

**Étape 2 – Dessiner le contour de la tuile lidar.**

1. Boîte à outils, cherchez `emprise`, double-cliquez sur **Extraire l'emprise de la couche**.
2. **Couche en entrée** : la tuile **swissALTI3D**.
3. **Exécuter**, puis **Fermer**. Un carré d'un kilomètre apparaît : la couche **Emprise**.

**Étape 3 – Ne garder que les bâtiments de la tuile.**

1. Boîte à outils, cherchez `localisation`, double-cliquez sur **Extraire par localisation**.
2. **Extraire les entités à partir de** : `Reprojeté`.
3. **Où les entités (prédicat géométrique)** : cochez **uniquement** la case **intersecte**.
4. **En comparant les entités de** : `Emprise`.
5. **Exécuter**, puis **Fermer**. La couche **Extrait (localisation)** ne contient plus que les bâtiments qui touchent la tuile.
6. Dans le panneau **Couches**, **décochez** `batiments` et `Reprojeté` pour ne voir que le résultat.

### 9.4 Mesurer le toit et le sol sous chaque bâtiment

L'outil **Statistiques de zones** regarde, pour **chaque polygone**, tous les **pixels du raster** qui tombent à l'intérieur, et calcule une statistique (moyenne, minimum, médiane…). Le résultat est écrit dans un **nouvel attribut** du polygone.

**Étape 4 – L'altitude du toit (MNS).**

1. Boîte à outils, cherchez `zones`, double-cliquez sur **Statistiques de zones** (attention : **pas** la version « (en place) »).
2. **Couche en entrée** : `Extrait (localisation)`.
3. **Couche raster** : la tuile **swissSURFACE3D**.
4. **Bande raster** : laissez **Bande 1**.
5. **Préfixe de la colonne en sortie** : effacez le texte et tapez `mns_`.
6. **Statistiques à calculer** : cliquez sur le bouton **…** à droite. Dans la liste, **décochez tout**, puis cochez **uniquement** **Médiane**. Cliquez sur **OK** (ou sur la flèche ◀ en haut pour revenir).
7. **Exécuter**, puis **Fermer**. Une couche **Statistiques de zones** apparaît.

**Étape 5 – L'altitude du sol (MNT).**

1. Relancez **Statistiques de zones** (double-clic, comme à l'étape 4).
2. **Couche en entrée** : la couche **Statistiques de zones** que vous venez de créer (la plus haute dans la liste).
3. **Couche raster** : la tuile **swissALTI3D**.
4. **Préfixe de la colonne en sortie** : `mnt_`.
5. **Statistiques à calculer** : **uniquement** **Minimum**.
6. **Exécuter**, puis **Fermer**. Une **deuxième** couche **Statistiques de zones** apparaît.

**Vérifier.** Faites un clic droit sur cette dernière couche › **Ouvrir la table attributaire**. Faites défiler vers la **droite** : les deux dernières colonnes s'appellent `mns_median` (altitude du toit) et `mnt_min` (altitude du sol), en mètres au-dessus de la mer. Les valeurs sont-elles plausibles pour votre commune ? Fermez la table.

!!! info "Pourquoi la médiane du MNS et le minimum du MNT ?"
    La **médiane** du MNS donne une altitude « typique » du toit, sans se laisser influencer par une cheminée ou par un arbre qui dépasse sur le bord. Le **minimum** du MNT donne le point le plus bas du terrain sous le bâtiment, là où sa façade est la plus haute.

### 9.5 Calculer la hauteur

**Étape 6 – Toit moins sol.**

1. Boîte à outils, cherchez `calculatrice`, double-cliquez sur **Calculatrice de champ** (dans le groupe *Table vecteur*).
2. **Couche en entrée** : la **dernière** couche **Statistiques de zones** (celle qui contient `mns_median` **et** `mnt_min`).
3. **Nom du champ** : `hauteur` (en minuscules, **exactement** ce mot : c'est lui que le géoportail cherche).
4. **Type de champ** : **Nombre décimal (réel)**.
5. **Longueur du champ** : `10` ; **Précision du champ** : `1` (un chiffre après la virgule).
6. **Formule** : copiez-collez exactement :

    ```text
    round("mns_median" - "mnt_min", 1)
    ```

7. **Exécuter**, puis **Fermer**. Une couche **Calculé** apparaît.
8. Ouvrez sa table attributaire : la dernière colonne `hauteur` contient la hauteur de chaque bâtiment, en mètres. 🎉
9. **Vérifiez avant de publier.** Cliquez sur l'en-tête de la colonne `hauteur` pour **trier** les valeurs, puis recliquez pour inverser l'ordre. Notez la **plus petite** et la **plus grande** hauteur, ainsi que le **nombre de bâtiments sous 2 m**. Y a-t-il des valeurs **négatives** ? Gardez ces notes pour l'encadré 🔍 plus bas.

### 9.6 Exporter en GeoJSON et publier

**Étape 7 – Enregistrer en GeoJSON, en WGS84.**

1. Clic droit sur la couche **Calculé** › **Exporter** › **Sauvegarder les entités sous…**
2. **Format** : choisissez **GeoJSON** dans la liste.
3. **Nom de fichier** : cliquez sur **…**, choisissez un dossier (par exemple un nouveau dossier `export` dans vos Téléchargements, pour ne pas écraser l'ancien fichier), tapez `batiments` et cliquez sur **Enregistrer**.
4. **SCR** : cliquez sur la liste et choisissez **EPSG:4326 - WGS 84**. **C'est important** : la norme GeoJSON impose le WGS84.
5. Laissez le reste tel quel et cliquez sur **OK**.
6. Déposez ce **nouveau** `batiments.geojson` dans le dossier **`vecteur`** de votre dépôt ([**mode d'emploi A**](#mode-demploi-a-deposer-un-fichier-dans-un-dossier-de-github)) : il **remplace** l'ancien.
7. Regardez votre site ([**mode d'emploi D**](#mode-demploi-d-voir-le-resultat-sur-votre-site)) : la ligne `batiments.geojson` est maintenant **✅**.
8. Cliquez sur **Passer en 3D**, puis sur **Survol**. 🚁

!!! tip "Naviguer en 3D"
    - **Clic droit maintenu** et déplacer la souris (ou `Ctrl` + clic gauche) : **incliner et tourner** la vue ;
    - **molette** : **zoomer** ;
    - bouton **Recentrer** : revenir à la vue de toute la commune ;
    - bouton **Revenir en 2D** : vue de dessus.

!!! example "🔍 Vecteur ou raster ? – Le meilleur des deux mondes"
    1. **Donnée calculée et donnée affichée.** Reprenez un bâtiment de moins de 2 m noté dans QGIS (étape 6, point 9) et cliquez dessus sur votre site. Si votre tuile n'en contient aucun, faites la comparaison sur la [démo de Cossonay](exemple/index.html){target=_blank}, qui en compte neuf. Dans la fiche, comparez deux valeurs :
        - la hauteur écrite dans le **titre** de la fiche (par ex. « Bâtiment – 2.0 m ») : c'est la hauteur **dessinée** en 3D ;
        - l'attribut **`hauteur`** dans le tableau de la fiche : c'est la valeur **calculée** dans QGIS.

        Lisez aussi la ligne `batiments.geojson` du panneau « Fichiers du géoportail ». Que fait le géoportail des hauteurs trop petites ? La donnée a-t-elle changé, ou seulement sa **représentation** ? Attention : le ✅ dit seulement que le fichier a été lu et que les hauteurs sont renseignées. Il ne dit **pas** qu'elles sont plausibles : c'est à vous de le vérifier.
    2. Proposez une explication pour ces hauteurs trop petites ou négatives : un toit très en pente ou dans un terrain en pente, un arbre ou un auvent, un bâtiment démoli ou construit entre les vols lidar (le MNS et le MNT ne datent pas forcément de la même année : regardez l'année dans le nom des fichiers), un bâtiment coupé par le bord de la tuile…
    3. Pourquoi les bâtiments **hors de la tuile** ont-ils disparu ? Et ceux qui sont **à cheval** sur le bord : sur quels pixels leur hauteur a-t-elle été calculée ?
    4. En 3D, deux choses sont en relief : les **bâtiments**, extrudés grâce à votre attribut `hauteur`, et le **terrain**, qui vient d'un **autre MNT** chargé depuis Internet (Mapzen / AWS, indiqué en bas à droite de la carte). La carte nationale et l'orthophoto ne font qu'**habiller** ce relief. Pourquoi ne pourrait-on pas extruder les maisons dessinées sur la carte nationale ?
    5. Le lidar « savait » l'altitude de chaque pixel, mais pas où étaient les bâtiments. OSM savait où étaient les bâtiments, mais pas leur hauteur. Qu'a apporté **chaque** type de donnée au résultat ?

---

## Partie 10 – Synthèse : vecteur ou raster ?

### 10.1 Le tableau de votre géoportail

Complétez le tableau pour chaque donnée de votre géoportail :

| Donnée | Vecteur ou raster ? | Format | Fichier ou service ? | Système de coordonnées | Taille |
|---|---|---|---|---|---|
| Limite communale | | | | | |
| Bâtiments | | | | | |
| Points d'intérêt | | | | | |
| Carte nationale (extrait) | | | | | |
| Orthophoto | | | | | – |
| *Utilisés dans QGIS seulement, non publiés :* | | | | | |
| MNS et MNT lidar (une tuile) | | | | | |

### 10.2 Ce que vous avez constaté

Répondez en vous appuyant sur **vos propres observations** (encadrés 🔍) :

1. **Cliquer** : que vous apprend un clic sur un objet vecteur ? Sur un pixel raster ?
2. **Zoomer** : que se passe-t-il quand on zoome très fort sur une donnée vecteur ? Sur une donnée raster ?
3. **Représenter** : la même maison existe dans vos données sous **trois** formes (polygone OSM, pixels noirs de la carte nationale, pixels de l'orthophoto). Laquelle peut porter son adresse (si les attributs OSM la renseignent) ? Sa hauteur ? Laquelle montre la couleur de son toit ?
4. **Mesurer** : quelle donnée vous a permis de mesurer une **altitude** en n'importe quel point (à l'intérieur de la tuile, là où un pixel a une valeur) ? Pourquoi un raster est-il bien adapté aux phénomènes **continus** comme le relief ?
5. **Peser** : comparez la taille de vos fichiers vecteur et raster. Qu'est-ce qui fait grossir un raster ? (Que se passerait-il avec des pixels de 0,625 m au lieu de 1,25 m ?)
6. **Combiner** : pourquoi dit-on que vecteur et raster sont **complémentaires** ? Citez l'exemple de la partie 9.
7. **Texte ou binaire** : dans votre dépôt GitHub, ouvrez `batiments.geojson`, puis `carte_nationale.tif`. Lequel peut-on lire ? Pourquoi ?

### 10.3 Rendre votre travail

Envoyez à votre enseignant l'adresse de votre géoportail, `https://VOTRE-NOM.github.io/geoportail/`, avec vos réponses aux questions 10.1 et 10.2.

---

## En cas de problème

| Problème | Solution |
|---|---|
| Mon site affiche toujours l'ancienne version | Attendez que l'onglet **Actions** du dépôt affiche ✅ (jusqu'à 10 minutes), puis rechargez avec `Ctrl` + `F5` (ou `Cmd` + `Maj` + `R`). |
| Un fichier a un ❌ « introuvable » | Vérifiez le **dossier** (`vecteur` ou `raster`) et le **nom exact**. Le panneau propose parfois le nom qu'il a trouvé à la place. Corrigez avec le [**mode d'emploi C**](#mode-demploi-c-renommer-ou-deplacer-un-fichier-sur-github). |
| Cadre rouge « Erreur dans geoportail.json » | Une virgule ou un guillemet. Le cadre indique la ligne : corrigez-la avec le [**mode d'emploi B**](#mode-demploi-b-modifier-un-fichier-texte-sur-github). |
| Les bâtiments ont un ⚠️ « reprojetées à la volée » | Votre GeoJSON n'est pas en WGS84. Refaites l'étape 7 en choisissant bien **EPSG:4326** dans le **SCR**. |
| GitHub refuse mon fichier (trop gros) | Plus de 25 Mo : voir les encadrés **« Grande commune »** (parties 5 et 7). |
| overpass turbo ne répond pas | Réessayez plus tard, changez de serveur (**Paramètres › Paramètres généraux › Serveur**), ou utilisez les données de secours. |
| QGIS : « Cutline not of polygon type » au découpage (partie 7) | Votre `limite_commune.geojson` contient un **point** en plus du polygone. Refaites la partie 5.1 avec la requête **telle qu'elle est donnée** (avec `out skel`), puis remplacez le fichier sur GitHub et dans QGIS. |
| QGIS : avertissement « Cannot find proj.db » ou « definition of projected CRS EPSG:2056 » dans le journal | Ce sont des **avertissements** (en rouge, mais sans « ERROR ») : ils ne bloquent pas l'outil. Seules les lignes **ERROR** comptent. |
| Un outil QGIS est introuvable dans la boîte à outils | Vérifiez l'orthographe dans le champ de recherche ; tapez un seul mot (`zones`, `masque`, `emprise`, `localisation`, `calculatrice`). |
| Les couches QGIS ont disparu | Les couches temporaires sont perdues à la fermeture de QGIS : refaites la partie 9 depuis l'étape 1. |

## Données de secours

Si overpass turbo est inaccessible, vous pouvez utiliser ces données de **Cossonay** (extraites d'OpenStreetMap en décembre 2026), puis faire les parties 7 à 9 sur Cossonay :

[⬇ Télécharger les données de secours (zip)](https://regislon.github.io/cfgeo_B4/formats-interfaces/exercices/ex13-geoportail-communal/donnees.zip)

- [`limite_commune.geojson`](donnees/limite_commune.geojson)
- [`batiments.geojson`](donnees/batiments.geojson) (sans hauteur, comme à la sortie d'overpass turbo)

---

## Pour aller plus loin

- **Plus de bâtiments en 3D** : téléchargez 4 tuiles lidar (2 × 2 km) de chaque modèle, assemblez-les avec **Construire un raster virtuel** (un fichier `.vrt`, qui est… du XML : ouvrez-le dans un éditeur de texte !), et utilisez ces rasters virtuels dans les statistiques de zones.
- **Couleurs** : changez `couleur_limite` et `couleur_points` dans `geoportail.json` (codes couleur hexadécimaux, par ex. sur [htmlcolorcodes.com](https://htmlcolorcodes.com/fr/)). Un raster, lui, se recolore-t-il aussi facilement ?
- **Bâtiments officiels** : à la place d'OpenStreetMap, utilisez les bâtiments de la **mensuration officielle**, que certains cantons diffusent en WFS sur [geodienste.ch](https://www.geodienste.ch). Comparez avec OSM.

*Sources des données : © swisstopo (carte nationale, orthophotos, swissALTI3D, swissSURFACE3D), © contributeurs OpenStreetMap (ODbL).*
