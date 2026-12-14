# Shapefile, GeoPackage et raster

Chapitre : [3. Données vectorielles](../../03-vecteur/README.md)

**Objectif** : Comparer un shapefile et un GeoPackage, et réunir des données vecteur et raster dans un seul fichier.

## Données

[⬇ Télécharger toutes les données (zip)](https://regislon.github.io/cfgeo_B4/formats-interfaces/exercices/ex05-geopackage/donnees.zip)

- [`swissBOUNDARIES3D_1_3_TLM_HOHEITSGEBIET.gpkg`](donnees/swissBOUNDARIES3D_1_3_TLM_HOHEITSGEBIET.gpkg) : les 46 communes du canton de Genève (GeoPackage).
- [`swissimage-dop10_2020_2540-1150_2_2056.tif`](donnees/swissimage-dop10_2020_2540-1150_2_2056.tif) : un extrait d'orthophoto SWISSIMAGE (GeoTIFF, 1 km × 1 km, pixels de 2 m).
- À télécharger à la partie 1 : [swissBOUNDARIES3D](https://www.swisstopo.admin.ch/fr/modele-du-territoire-swissboundaries3d) (swisstopo, données ouvertes), au format **shapefile**.

## Avant de commencer

Logiciels :

- **QGIS** en français. S'il est en anglais : menu **Settings › Options › General** (sur Mac : **QGIS › Settings…**), cochez **Override System Locale**, choisissez **Français** dans **User interface translation**, cliquez sur **OK** et redémarrez QGIS.
- Un **navigateur web** (Chrome, Firefox, Edge ou Safari) pour explorer l'intérieur du GeoPackage à la partie 4.

Créez un dossier de travail, par exemple `ex05` dans vos **Documents**, et décompressez-y le zip des données de l'exercice.

---

## Partie 1 – Télécharger et ouvrir le shapefile

### 1.1 Télécharger swissBOUNDARIES3D

1. Téléchargez le shapefile de swissBOUNDARIES3D (édition 2026, environ 36 Mo) : [⬇ swissboundaries3d_2026-01_2056_5728.shp.zip](https://data.geo.admin.ch/ch.swisstopo.swissboundaries3d/swissboundaries3d_2026-01/swissboundaries3d_2026-01_2056_5728.shp.zip)

    !!! note "Depuis le site de swisstopo"
        Ce lien mène au fichier diffusé par swisstopo sur sa [page swissBOUNDARIES3D](https://www.swisstopo.admin.ch/fr/modele-du-territoire-swissboundaries3d). Si vous passez par cette page, choisissez le format **shapefile** et le système de coordonnées **MN95 (EPSG:2056)**. Les mêmes données y sont aussi proposées en GeoPackage, en File Geodatabase et en INTERLIS.

2. Déplacez le fichier `.zip` dans votre dossier `ex05` et **décompressez-le** (Windows : clic droit › **Extraire tout…** ; Mac : double-clic).
3. Ouvrez le dossier obtenu. Il contient **cinq couches** (pays, cantons, districts, communes, limites), et chaque couche est formée de **plusieurs fichiers** portant le même nom avec des extensions différentes. La couche des communes s'appelle **`swissBOUNDARIES3D_1_5_TLM_HOHEITSGEBIET`** (*Hoheitsgebiet* = territoire communal).

!!! tip "Afficher les extensions des fichiers"
    Pour cet exercice, vous devez voir les extensions (`.shp`, `.dbf`…).

    - **Windows** : dans l'Explorateur de fichiers, menu **Affichage › Afficher › Extensions de noms de fichiers**.
    - **Mac** : dans le Finder, menu **Finder › Réglages… › Avancés**, cochez **Afficher toutes les extensions**.

### 1.2 Ouvrir le shapefile dans QGIS

1. Lancez **QGIS**. Sur l'écran d'accueil, double-cliquez sur **Nouveau projet vide** (ou menu **Projet › Nouveau**).
2. Depuis l'explorateur de fichiers de votre ordinateur, **glissez-déposez** le fichier **`swissBOUNDARIES3D_1_5_TLM_HOHEITSGEBIET.shp`** dans la carte de QGIS. Toutes les communes de Suisse s'affichent.

    *Autre méthode* : menu **Couche › Ajouter une couche › Ajouter une couche vecteur…**, cliquez sur **…** à droite de **Jeux de données vectorielles**, choisissez le fichier `.shp`, puis cliquez sur **Ajouter** et **Fermer**.

!!! warning "On ouvre toujours le `.shp`"
    Un shapefile, ce sont **plusieurs fichiers** qui travaillent ensemble. On ouvre le `.shp`, mais QGIS a besoin des autres (`.dbf`, `.shx`, `.prj`…) **dans le même dossier**. Si vous copiez un shapefile, copiez **tous** ses fichiers.

---

## Partie 2 – Comparer le shapefile et le GeoPackage

### 2.1 Ouvrir le GeoPackage

1. Glissez-déposez **`swissBOUNDARIES3D_1_3_TLM_HOHEITSGEBIET.gpkg`** dans la carte de QGIS (même projet). Les communes genevoises apparaissent par-dessus le shapefile.
2. Faites un clic droit sur la nouvelle couche, dans le panneau **Couches**, puis **Zoomer sur la(les) couche(s)**.

### 2.2 Où trouver les informations

| Pour connaître… | Où regarder |
|---|---|
| le **nombre de fichiers** et la **taille** | dans l'explorateur de fichiers de votre ordinateur (Windows : clic droit › **Propriétés** ; Mac : clic droit › **Lire les informations**) |
| le **nombre d'entités** | dans QGIS, clic droit sur la couche › **Afficher le nombre d'entités** : le nombre s'affiche entre crochets après le nom de la couche |
| le **type de géométrie** | clic droit sur la couche › **Propriétés…** › onglet **Information** (à gauche), rubrique **Information du fournisseur** |
| les **champs** : nom, type, longueur | clic droit sur la couche › **Propriétés…** › onglet **Champs** : colonnes **Nom**, **Type**, **Type identifié** et **Longueur** |

### 2.3 Remplir le tableau

Recopiez et complétez :

| | Shapefile (`…_1_5_TLM_HOHEITSGEBIET`) | GeoPackage (`…_1_3_TLM_HOHEITSGEBIET.gpkg`) |
|---|---|---|
| Nombre de fichiers pour **cette couche** | | |
| Taille totale de ces fichiers | | |
| Nombre d'entités (communes) | | |
| Taille moyenne **par commune** (taille ÷ nombre d'entités) | | |
| Type de géométrie (2D ou 3D ?) | | |
| Type et longueur du champ `NAME` | | |
| Type du champ `GEM_FLAECH` (surface de la commune) | | |
| Nom de champ le plus long (en caractères) | | |

!!! info "Deux jeux de données différents"
    Le shapefile couvre **toute la Suisse** (édition 2026) et le GeoPackage seulement **le canton de Genève** (édition plus ancienne). Comparez donc les tailles **par commune**, pas les tailles totales.

Questions :

1. Combien de fichiers faut-il pour **une seule** couche shapefile ? À quoi sert chacun d'eux (`.shp`, `.shx`, `.dbf`, `.prj`, `.cpg`) ?
2. Tous les noms de champs font **10 caractères au plus**, même dans le GeoPackage. Lequel des deux formats impose cette limite ? Pourquoi la retrouve-t-on alors dans le GeoPackage ? *(Indice : d'où viennent probablement ces données ?)*

---

## Partie 3 – Réunir vecteur et raster dans un seul GeoPackage

Un shapefile ne contient **qu'une seule couche vecteur**. Un GeoPackage peut contenir **plusieurs couches**, vecteur **et** raster. Vous allez créer le fichier **`mes_donnees.gpkg`** avec deux couches : `communes` (vecteur) et `orthophoto` (raster).

### 3.1 Enregistrer les communes dans un nouveau GeoPackage

1. Dans le panneau **Couches**, faites un clic droit sur la couche **`swissBOUNDARIES3D_1_3_TLM_HOHEITSGEBIET`** (celle du GeoPackage genevois) › **Exporter** › **Sauvegarder les entités sous…**
2. La fenêtre **Enregistrer la couche vectorielle sous…** s'ouvre. Réglez :
    - **Format** : `GeoPackage` ;
    - **Nom de fichier** : cliquez sur **…**, allez dans votre dossier `ex05`, tapez le nom `mes_donnees` et cliquez sur **Enregistrer** (QGIS ajoute lui-même l'extension `.gpkg`) ;
    - **Nom de la couche** : effacez le nom proposé et tapez `communes` ;
    - **SCR** : laissez `EPSG:2056 - CH1903+ / LV95` ;
    - laissez cochée la case **Ajouter les fichiers sauvegardés à la carte**.
3. Cliquez sur **OK**. Une nouvelle couche **`communes`** apparaît dans le panneau **Couches**.

### 3.2 Ajouter l'orthophoto au même GeoPackage

1. Glissez-déposez **`swissimage-dop10_2020_2540-1150_2_2056.tif`** dans la carte de QGIS. Clic droit sur cette couche › **Zoomer sur la(les) couche(s)** : c'est un carré d'un kilomètre de côté.
2. Clic droit sur la couche de l'orthophoto › **Exporter** › **Enregistrer sous…**
3. La fenêtre **Enregistrer la couche raster comme…** s'ouvre. Réglez :
    - **Mode de sortie** : **Donnée brute** ;
    - **Format** : `GeoPackage` ;
    - **Nom de fichier** : cliquez sur **…** et choisissez **le même fichier** `mes_donnees.gpkg` dans votre dossier `ex05` ;
    - **Nom de la couche** : tapez `orthophoto` ;
    - **SCR** : laissez `EPSG:2056 - CH1903+ / LV95`.
4. Cliquez sur **OK**. Une couche **`orthophoto`** apparaît dans le panneau **Couches**.

!!! warning "Remplacer le fichier ? Deux fenêtres à ne pas confondre"
    Le fichier `mes_donnees.gpkg` existe déjà : QGIS y **ajoute** l'orthophoto comme nouvelle couche, à côté des communes, tant que le **Nom de la couche** est différent (`orthophoto`, pas `communes`).

    - **Au moment de choisir le fichier** (après **…**), votre système (macOS ou Windows) affiche « *mes_donnees.gpkg* existe déjà. Voulez-vous le remplacer ? ». Cliquez sur **Remplacer** (ou **Oui**) : cette fenêtre confirme seulement le choix du fichier, elle n'efface rien. Si vous cliquez sur **Annuler**, vous ne pouvez pas choisir le fichier.
    - **Après avoir cliqué sur OK**, si QGIS lui-même affiche « la couche existe déjà… voulez-vous écraser le fichier entier ? », répondez **Non** : vous perdriez les communes. Corrigez le **Nom de la couche** en `orthophoto` et recommencez.

### 3.3 Vérifier le résultat

1. Dans le panneau **Explorateur** (à gauche ; s'il n'est pas visible : menu **Vue › Panneaux › Explorateur**), naviguez jusqu'à votre dossier `ex05` et cliquez sur la petite flèche à gauche de **`mes_donnees.gpkg`**. Vous devez voir **deux couches** : `communes` et `orthophoto`.
2. Regardez la taille de `mes_donnees.gpkg` dans l'explorateur de fichiers de votre ordinateur : comparez-la à la somme des tailles des deux fichiers de départ.

---

## Partie 4 – Explorer l'intérieur du GeoPackage

!!! tip "Vous n'avez pas réussi la partie 3 ?"
    Téléchargez le GeoPackage tel qu'il doit être à la fin de la partie 3 : [⬇ mes_donnees.gpkg](secours/mes_donnees.gpkg) (650 Ko). Il contient la couche vecteur `communes` et la couche raster `orthophoto`. Enregistrez-le dans votre dossier `ex05` : vous pouvez faire les parties 4 et 5 avec ce fichier.

Un GeoPackage est en réalité une **base de données SQLite** : un seul fichier qui contient des **tables**. Vous allez l'ouvrir avec un visualiseur SQLite en ligne, sans rien installer.

1. Dans votre navigateur, ouvrez **[SQLite Viewer](https://sqliteviewer.app)** (`sqliteviewer.app`).

    !!! info "Vos données restent sur votre ordinateur"
        Malgré son adresse web, ce site lit le fichier **directement dans votre navigateur** : rien n'est envoyé sur internet.

2. Depuis l'explorateur de fichiers (Finder sur Mac), **glissez-déposez** **`mes_donnees.gpkg`** dans la page de SQLite Viewer.

    !!! warning "Le bouton Open File ne montre pas le GeoPackage"
        La fenêtre ouverte par **Open File** n'accepte que les extensions des bases SQLite classiques (`.sqlite`, `.db`, `.sqlite3`, `.db3`) : le fichier `.gpkg` y apparaît **grisé** et ne peut pas être choisi. C'est pourtant bien une base SQLite. Utilisez le glisser-déposer.

3. La colonne de gauche affiche la liste des tables, sous **Tables**. Cliquez sur une table pour afficher son contenu à droite (le nombre de lignes s'affiche après **Records**).

Questions :

1. Combien de **tables** le GeoPackage contient-il ? Notez leurs noms.
2. Les tables dont le nom commence par **`gpkg_`** sont imposées par la norme GeoPackage. Ouvrez **`gpkg_contents`** : quelles couches y sont déclarées ? Que contient la colonne **`data_type`** pour chacune ?
3. Ouvrez **`gpkg_spatial_ref_sys`** : quel système de coordonnées reconnaissez-vous ? Où le shapefile stockait-il cette information ?
4. Ouvrez la table **`communes`** : retrouvez-vous les attributs vus dans QGIS ? Comment la géométrie est-elle stockée (colonne **`geom`**) ?
5. Ouvrez la table **`orthophoto`** : combien de lignes contient-elle ? Sachant que l'image fait **500 × 500 pixels** et que le GeoPackage la découpe en **tuiles de 256 × 256 pixels**, expliquez ce nombre.

---

## Partie 5 – Enregistrer un style dans le GeoPackage

Un GeoPackage peut aussi conserver la **symbologie** d'une couche, pour qu'elle s'affiche avec les mêmes couleurs sur n'importe quel ordinateur.

### 5.1 Créer un style

1. Dans le panneau **Couches**, double-cliquez sur la couche **`communes`** (celle de `mes_donnees.gpkg`) : la fenêtre **Propriétés de la couche** s'ouvre.
2. Onglet **Symbologie** (à gauche). Dans la liste déroulante tout en haut, remplacez **Symbole Unique** par **Catégorisé**.
3. **Valeur** : choisissez le champ `NAME`. Cliquez sur **Classer** (en bas) : chaque commune reçoit une couleur.
4. Cliquez sur **Appliquer**.

### 5.2 Enregistrer le style dans le GeoPackage

1. Toujours dans les propriétés de la couche, cliquez sur le bouton **Style**, en bas de la fenêtre, à droite du bouton **Aide**. Un **menu** s'ouvre : choisissez **Enregistrer le style…**.

    !!! warning "Pas « Enregistrer par défaut »"
        Le menu propose aussi **Enregistrer par défaut**, juste en dessous. Ce n'est pas la même chose : prenez bien **Enregistrer le style…**, qui ouvre la fenêtre décrite à l'étape suivante.

2. La fenêtre **Enregistrer le style de la couche** s'ouvre. Réglez :
    - **Enregistrer le style** : choisissez l'option **In datasource database** (selon la version de QGIS, elle peut rester en anglais ou s'appeler « dans la base de données ») ;
    - **Nom du style** : `communes_par_nom` ;
    - cochez **Utiliser comme style par défaut pour cette couche**.
3. Cliquez sur **OK**, puis sur **OK** pour fermer les propriétés.

### 5.3 Vérifier dans un nouveau projet

1. Menu **Projet › Nouveau** (refusez d'enregistrer le projet actuel si QGIS le demande, ou enregistrez-le, comme vous voulez).
2. Glissez-déposez **`mes_donnees.gpkg`** dans la carte. Si QGIS demande quelles couches ajouter, choisissez les deux.
3. La couche `communes` s'affiche-t-elle directement avec les couleurs par commune ?
4. Rouvrez `mes_donnees.gpkg` dans [SQLite Viewer](https://sqliteviewer.app) (glissez-déposez à nouveau le fichier dans la page pour le recharger) : quelle **nouvelle table** est apparue ? Que contient-elle ?

---

## Synthèse

En quelques phrases, comparez le shapefile et le GeoPackage : nombre de fichiers, types de données possibles (vecteur, raster, styles), limites sur les noms de champs, stockage du système de coordonnées. Lequel choisiriez-vous pour échanger des données avec un collègue ? Pourquoi ?

---

## Réponses

!!! warning "Cherchez d'abord par vous-même"
    Cliquez sur une question pour afficher sa réponse.

??? success "Tableau de la partie 2.3"
    | | Shapefile (`…_1_5_TLM_HOHEITSGEBIET`) | GeoPackage (`…_1_3_TLM_HOHEITSGEBIET.gpkg`) |
    |---|---|---|
    | Nombre de fichiers pour **cette couche** | **5** : `.shp`, `.shx`, `.dbf`, `.prj`, `.cpg` | **1** : le `.gpkg` |
    | Taille totale de ces fichiers | **45,4 Mo** (43,3 Mo sous Windows), dont 44,2 Mo pour le seul `.shp` | **451 Ko** (440 Ko sous Windows) |
    | Nombre d'entités (communes) | **2136** (toute la Suisse) | **46** (canton de Genève) |
    | Taille moyenne **par commune** | 45 357 855 o ÷ 2136 ≈ **21 Ko** | 450 560 o ÷ 46 ≈ **10 Ko** |
    | Type de géométrie (2D ou 3D ?) | **Polygone 3D** (*PolygonZ*) : chaque sommet a une altitude | **MultiSurface 2D** : dans ce fichier, la couche est définie en 2D (pas d'altitude), malgré le « 3D » du nom |
    | Type et longueur du champ `NAME` | Texte (*String*), longueur **100** | Texte (*String*), longueur **254** |
    | Type du champ `GEM_FLAECH` (surface de la commune) | **Entier** (*Integer64*), longueur 10 | **Réel** (*Real*, nombre à virgule) |
    | Nom de champ le plus long (en caractères) | **10** (par exemple `GEM_FLAECH`, `BFS_NUMMER`, `DATUM_AEND`) | **10** aussi (mêmes noms) |

    **2D ou 3D : c'est la définition de la couche qui décide, pas le format.** Le GeoPackage accepte la 3D. Chaque couche déclare dans la table `gpkg_geometry_columns` si ses géométries ont une altitude (colonne `z` : `0` = pas d'altitude, `1` = altitude obligatoire, `2` = facultative). Dans ce fichier, la couche des communes a été définie avec `z = 0` : elle est donc en 2D. Le même fichier pourrait contenir une autre couche définie en 3D.

    Les tailles affichées dépendent du système : macOS compte en milliers (1 Mo = 1 000 000 octets), Windows en puissances de 2 (1 Mo = 1 048 576 octets). Une petite différence avec vos chiffres est donc normale.

    **Pourquoi le GeoPackage est-il deux fois plus léger par commune ?** Surtout parce que sa géométrie est en **2D** : le shapefile stocke une altitude (8 octets de plus) pour chaque sommet. Le format n'explique pas tout : les deux jeux de données ne viennent pas de la même édition, et les communes genevoises ne sont pas forcément aussi détaillées que la moyenne suisse.

??? success "Partie 2, question 1 : les fichiers du shapefile"
    Il faut **5 fichiers** pour cette seule couche, qui portent le même nom et doivent rester ensemble :

    | Fichier | Rôle |
    |---|---|
    | `.shp` | les **géométries** (les coordonnées des polygones) |
    | `.shx` | l'**index** : la position de chaque géométrie dans le `.shp`, pour y accéder directement sans tout lire |
    | `.dbf` | les **attributs**, au format dBase (une ligne par entité, dans le même ordre que le `.shp`) |
    | `.prj` | le **système de coordonnées**, décrit en texte (WKT) |
    | `.cpg` | l'**encodage** des textes du `.dbf` (ici `UTF-8`), pour afficher correctement les accents |

    Seuls `.shp`, `.shx` et `.dbf` sont obligatoires. Sans `.prj`, QGIS ne sait pas où placer les données ; sans `.cpg`, les accents risquent d'être mal affichés (« GenÃ¨ve »).

??? success "Partie 2, question 2 : les noms de champs de 10 caractères"
    C'est le **shapefile** qui impose cette limite : ses attributs sont stockés dans un fichier **dBase** (`.dbf`), un format des années 1980 qui n'accepte pas plus de **10 caractères** par nom de champ. Le GeoPackage, lui, accepte des noms bien plus longs.

    Si on retrouve la limite dans le GeoPackage, c'est que ses données ont très probablement été **converties depuis un shapefile** : les noms déjà tronqués (`GEM_FLAECH` pour *Gemeindefläche*, `EINWOHNERZ` pour *Einwohnerzahl*) ont été recopiés tels quels. Un format garde les traces des formats par lesquels les données sont passées.

??? success "Partie 3.3 : la taille de `mes_donnees.gpkg`"
    Le fichier de secours pèse **664 Ko** (648 Ko sous Windows), alors que les deux fichiers de départ font ensemble 451 Ko + 89 Ko = **540 Ko**. Réunir les deux couches ne fait donc pas gagner de place : le GeoPackage est même un peu plus gros.

    La différence vient surtout de l'orthophoto : le GeoPackage la **recompresse** en tuiles, et les tuiles du bord, partiellement vides, sont enregistrées en PNG, moins compact que le JPEG. S'y ajoutent l'index spatial des communes et les tables de la norme. L'avantage du GeoPackage n'est pas la taille, mais d'avoir **un seul fichier** avec tout dedans.

??? success "Partie 4, question 1 : les tables"
    Le GeoPackage contient **17 tables** (SQLite Viewer peut en afficher un peu moins, selon qu'il montre ou non les tables internes) :

    - les **2 couches** : `communes` et `orthophoto` ;
    - les **tables de la norme**, qui commencent par `gpkg_` : `gpkg_contents`, `gpkg_spatial_ref_sys`, `gpkg_geometry_columns`, `gpkg_tile_matrix_set`, `gpkg_tile_matrix`, `gpkg_extensions`, `gpkg_metadata`, `gpkg_metadata_reference`, `gpkg_ogr_contents` (ajoutée par GDAL, pour compter les entités rapidement) ;
    - l'**index spatial** des communes : `rtree_communes_geom` et ses tables `…_node`, `…_parent`, `…_rowid` ;
    - `sqlite_sequence`, une table interne de SQLite.

??? success "Partie 4, question 2 : `gpkg_contents`"
    Deux couches y sont déclarées, une par ligne :

    | `table_name` | `data_type` | `srs_id` |
    |---|---|---|
    | `communes` | **`features`** (des entités vectorielles) | 2056 |
    | `orthophoto` | **`tiles`** (un raster découpé en tuiles) | 2056 |

    `gpkg_contents` est le **sommaire** du fichier : un logiciel le lit d'abord pour savoir quelles couches existent et de quel type elles sont.

??? success "Partie 4, question 3 : `gpkg_spatial_ref_sys`"
    On y reconnaît **CH1903+ / LV95**, code **EPSG:2056**, le système de coordonnées suisse. Les autres lignes (WGS 84 et deux systèmes « non définis ») sont imposées par la norme dans tout GeoPackage.

    Le shapefile stockait cette information dans un **fichier séparé**, le `.prj`. Dans le GeoPackage, elle est dans une **table**, et chaque couche y renvoie par son `srs_id`.

??? success "Partie 4, question 4 : la table `communes`"
    Oui : on retrouve **les mêmes attributs** que dans QGIS (`NAME`, `BFS_NUMMER`, `GEM_FLAECH`, `EINWOHNERZ`…), un par colonne, avec une ligne par commune (46 lignes). La table a en plus une colonne `id`, la clé de chaque entité.

    La colonne **`geom`** n'est pas lisible : SQLite Viewer y affiche un **BLOB** (*Binary Large Object*), c'est-à-dire une suite d'octets. C'est la géométrie **codée en binaire** : un petit en-tête GeoPackage (il commence par les lettres `GP` et contient le code du système de coordonnées), suivi de la géométrie au format **WKB** (*Well-Known Binary*). Seul un logiciel SIG sait la redessiner.

??? success "Partie 4, question 5 : la table `orthophoto`"
    La table contient **4 lignes** : une par **tuile**.

    L'image fait 500 × 500 pixels. Avec des tuiles de 256 × 256 pixels, il faut **2 tuiles** en largeur (2 × 256 = 512 ≥ 500) et **2 tuiles** en hauteur, donc **2 × 2 = 4 tuiles**. Les tuiles de droite et du bas ne sont que partiellement remplies (244 pixels utiles sur 256) : le reste est transparent.

    Chaque ligne donne la position de la tuile (`zoom_level`, `tile_column`, `tile_row`) et son image dans `tile_data` (un BLOB). Les tuiles entièrement remplies sont enregistrées en **JPEG**, celles qui ont une partie transparente en **PNG**, car le JPEG ne gère pas la transparence.

??? success "Partie 5, question 3 : le style dans un nouveau projet"
    **Oui** : la couche `communes` s'affiche directement avec une couleur par commune. Le style a été enregistré **dans le GeoPackage** et marqué comme style par défaut : QGIS le retrouve et l'applique dès l'ouverture, sur n'importe quel ordinateur qui reçoit le fichier.

??? success "Partie 5, question 4 : la nouvelle table"
    Une nouvelle table **`layer_styles`** est apparue. Elle contient **une ligne par style enregistré**, ici une seule, avec notamment :

    - `f_table_name` : la couche concernée (`communes`) ;
    - `styleName` : le nom du style (`communes_par_nom`) ;
    - `styleQML` : le style complet au format **QML** de QGIS (du XML) ;
    - `styleSLD` : le même style au format **SLD**, une norme de l'OGC lisible par d'autres logiciels ;
    - `useAsDefault` : `1` (vrai), car c'est le style par défaut.

    Cette table n'est **pas imposée par la norme GeoPackage** (son nom ne commence pas par `gpkg_`) : c'est une convention de QGIS. Un autre logiciel ouvrira les communes sans problème, mais ignorera probablement ce style.

??? success "Synthèse"
    Exemple de réponse :

    > Un **shapefile** se compose de **plusieurs fichiers** (au moins `.shp`, `.shx` et `.dbf`, plus `.prj` et `.cpg`) pour **une seule couche vecteur**, d'un seul type de géométrie. Ses noms de champs sont limités à **10 caractères** par le format dBase, et son système de coordonnées est dans un fichier à part (`.prj`) qu'on peut oublier en copiant les données.
    >
    > Un **GeoPackage** est **un seul fichier** (une base SQLite, norme OGC) qui peut contenir **plusieurs couches vecteur et raster**, ainsi que leurs **styles** et des métadonnées. Les noms de champs peuvent être longs, et le système de coordonnées est stocké dans une table du fichier.
    >
    > Pour échanger des données avec un collègue, je choisirais le **GeoPackage** : un seul fichier à envoyer, rien ne peut se perdre en route, et il est lu par tous les SIG courants (QGIS, ArcGIS, GDAL…). Le shapefile reste utile pour un logiciel ancien qui ne lit que ce format.
