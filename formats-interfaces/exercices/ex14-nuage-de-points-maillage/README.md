# Du nuage de points au maillage 3D

Chapitre : [4. 3D et nuages de points](../../04-3d-nuages-de-points/README.md#nuages-de-points-laslaz-copc-e57)

**Objectif** : Télécharger le nuage de points LiDAR de swisstopo pour la tuile du fil rouge (2538-1180, Yverdon-les-Bains), l'explorer dans QGIS, le **filtrer**, l'**alléger**, puis en faire un **maillage 3D** (TIN). En chemin, vous comparerez les formats **LAS** et **COPC**, et vous verrez concrètement la limite du **2.5D**.

![Maillage TIN d'un quartier d'Yverdon : à gauche avec le sol seul, à droite avec le sol et les bâtiments](img/maillage-sol-batiments-3d.jpg)

*Le résultat des parties 6 et 7 : un maillage du sol seul, puis du sol et des bâtiments. Données : swissSURFACE3D, © swisstopo.*

## Données

Tout se télécharge chez swisstopo, à la partie 1. Ce sont deux **millésimes** de la même dalle de 1 km × 1 km :

| Millésime | Fichier | Taille |
|---|---|---|
| 2018 | [⬇ swisssurface3d_2018_2538-1180_2056_5728.las.zip](https://data.geo.admin.ch/ch.swisstopo.swisssurface3d/swisssurface3d_2018_2538-1180/swisssurface3d_2018_2538-1180_2056_5728.las.zip) | 111 Mo |
| 2025 | [⬇ swisssurface3d_2025_2538-1180_2056_5728.copc.laz](https://data.geo.admin.ch/ch.swisstopo.swisssurface3d/swisssurface3d_2025_2538-1180/swisssurface3d_2025_2538-1180_2056_5728.copc.laz) | 113 Mo |

!!! note "Depuis le site de swisstopo"
    Ces liens mènent aux fichiers diffusés sur la [page swissSURFACE3D](https://www.swisstopo.admin.ch/fr/modele-altimetrique-swisssurface3d) de swisstopo, où l'on peut choisir n'importe quelle autre dalle de Suisse. Les données sont ouvertes : citez simplement la source (« © swisstopo »).

!!! tip "Connexion lente ?"
    Si le téléchargement est trop long, faites les parties 4 à 7 et les bonus avec l'extrait du cours, [`yverdon_extrait.las`](../../04-3d-nuages-de-points/donnees/yverdon_extrait.las) (5,2 Mo). Il couvre déjà la zone de 300 m × 300 m de l'exercice, mais avec dix fois moins de points : vos résultats seront plus grossiers que les repères donnés.

## Avant de commencer

Logiciels :

- **QGIS 3.34 ou plus récent**, en français. Les outils de traitement des nuages de points ne sont dans la boîte à outils que depuis la version 3.32. Si QGIS est en anglais : menu **Settings › Options › General** (sur Mac : **QGIS › Settings…**), cochez **Override System Locale**, choisissez **Français** dans **User interface translation**, cliquez sur **OK** et redémarrez QGIS.
- Un **éditeur de texte** (Bloc-notes sous Windows, TextEdit sous Mac, ou mieux : Notepad++ ou Visual Studio Code) pour la partie 8.

Prévoyez environ **1 Go** d'espace disque. Créez un dossier de travail, par exemple `ex14` dans vos **Documents**.

### Ce que vous allez faire

| Partie | Ce que vous faites | Donnée produite |
|---|---|---|
| 1 | Télécharger deux millésimes et comparer leurs formats | – |
| 2 | Explorer le nuage de points dans QGIS, en 2D et en 3D | – |
| 3 | Lire un COPC directement sur le serveur de swisstopo | – |
| 4 | Ne garder que les points du sol | `sol.laz` |
| 5 | Alléger le nuage | `sol_2m.laz` |
| 6 | Passer des points au maillage | `sol_2m.gpkg`, `maillage_sol.2dm` |
| 7 | Ajouter les bâtiments : la limite du 2.5D | `maillage_sol_bat.2dm` |
| Bonus 1 | Comparer un maillage texte et un maillage binaire | `maillage_sol.ply` |
| Bonus 2 | Ouvrir le maillage dans un autre logiciel | – |

Les **réponses** aux questions sont regroupées [à la fin de l'exercice](#reponses).

!!! tip "Bloqué à une étape ? Les fichiers de résultat"
    Chaque fichier produit par l'exercice peut être téléchargé, pour reprendre à l'étape suivante : [⬇ tous les résultats et le projet QGIS (zip)](https://regislon.github.io/cfgeo_B4/formats-interfaces/exercices/ex14-nuage-de-points-maillage/secours.zip) (15 Mo).

    | Partie | Fichiers |
    |---|---|
    | 4 | [`partie4_sol.laz`](secours/partie4_sol.laz) (5,2 Mo) |
    | 5 | [`partie5_sol_2m.laz`](secours/partie5_sol_2m.laz) (146 Ko) |
    | 6 | [`partie6_sol_2m.gpkg`](secours/partie6_sol_2m.gpkg), [`partie6_maillage_sol.2dm`](secours/partie6_maillage_sol.2dm) |
    | 7 | [`partie7_sol_bat.laz`](secours/partie7_sol_bat.laz), [`partie7_sol_bat_2m.laz`](secours/partie7_sol_bat_2m.laz), [`partie7_sol_bat_2m.gpkg`](secours/partie7_sol_bat_2m.gpkg), [`partie7_maillage_sol_bat.2dm`](secours/partie7_maillage_sol_bat.2dm) |
    | Bonus 1 | [`bonus1_maillage_sol.ply`](secours/bonus1_maillage_sol.ply) |

    Le projet **`exercice14.qgz`** (dans le zip) ouvre toutes ces couches d'un coup, rangées par partie. Décompressez le zip et gardez le projet **dans le même dossier** que les fichiers.

    Le format **2DM ne stocke pas le système de coordonnées** : un `.2dm` ouvert seul apparaît avec un **?** à droite de son nom. Clic droit › **Couche › Définir le SCR de la couche…** › `EPSG:2056`. Le projet `exercice14.qgz` le fait déjà, et active aussi le rendu 3D des maillages.

!!! info "Trouver un outil dans la boîte à outils"
    Les parties 4 à 7 et le bonus 1 utilisent la **boîte à outils de traitements** : menu **Traitement › Boîte à outils**. Tapez le nom de l'outil dans la barre de recherche en haut du panneau, puis double-cliquez sur l'outil trouvé. Quelques outils n'ont pas de nom français et gardent leur nom anglais : ils sont indiqués comme tels dans les consignes.

---

## Partie 1 – Télécharger et comparer deux millésimes

### 1.1 Télécharger

1. Téléchargez les **deux fichiers** de la section [Données](#donnees) et déplacez-les dans votre dossier `ex14`.
2. **Décompressez** le fichier de 2018 (Windows : clic droit › **Extraire tout…** ; Mac : double-clic). Vous obtenez un fichier **`2538_1180.las`**.
3. Le fichier de 2025 ne se décompresse **pas** : il est déjà compressé, à l'intérieur même du format.

### 1.2 Remplir le tableau

Recopiez le tableau. Remplissez les deux premières lignes maintenant (tailles dans l'explorateur de fichiers de votre ordinateur) ; les suivantes se rempliront à la partie 2.

| | 2018 | 2025 |
|---|---|---|
| Format du fichier téléchargé (extension) | | |
| Taille du fichier **utilisable** (après décompression éventuelle) | | |
| Nombre de points | | |
| Densité moyenne (points/m²) — la dalle fait 1 km² | | |
| Taille moyenne **d'un point** (octets) = taille ÷ nombre de points | | |

Questions (à faire après la partie 2) :

1. Le fichier de 2025 contient presque **deux fois plus** de points que celui de 2018, pour une taille bien plus petite. Comment est-ce possible ? Les points de 2025 ont-ils perdu de l'information ?
2. Pourquoi swisstopo diffuse-t-il le LAS de 2018 dans un **zip**, et plus le COPC de 2025 ?

---

## Partie 2 – Explorer le nuage de points dans QGIS

### 2.1 Ouvrir les deux nuages

1. Lancez **QGIS** et créez un **Nouveau projet vide**.
2. Glissez-déposez **`swisssurface3d_2025_2538-1180_2056_5728.copc.laz`** dans la carte. Le nuage s'affiche presque immédiatement.
3. Glissez-déposez ensuite **`2538_1180.las`** (2018). Cette fois, QGIS affiche une barre de progression pendant quelques dizaines de secondes avant d'afficher les points.
4. Regardez à nouveau le contenu de votre dossier `ex14` : **un fichier est apparu**.

Questions :

1. Quel est le nom du nouveau fichier ? Quel est son format ?
2. Pourquoi QGIS a-t-il eu besoin de le créer pour le LAS de 2018, et pas pour le fichier de 2025 ? *(Indice : relisez la description du COPC dans le cours.)*

### 2.2 Lire l'en-tête

Pour **chacune** des deux couches : clic droit sur la couche › **Propriétés…** › onglet **Information**. Relevez :

| | 2018 | 2025 |
|---|---|---|
| **Version** (du format LAS) | | |
| **Format de données** (format de point) | | |
| **Nombre de points** | | |
| **Échelle X** | | |
| **Décalage X** | | |
| Système de coordonnées | | |

Complétez ensuite les lignes manquantes du tableau de la partie 1.

Questions :

1. Les coordonnées sont stockées en **entiers**, multipliés par l'échelle et augmentés du décalage. Une coordonnée stockée `53817` vaut combien de mètres en X, dans la dalle de 2025 ? Quelle est la **précision** de stockage des coordonnées ?
2. Pourquoi ne pas stocker directement `2538538.17` dans un nombre à virgule ? *(Revoir le [chapitre 1](../../01-codage-binaire/README.md#les-nombres-a-virgule).)*

### 2.3 Les classes

Toujours dans les propriétés de chaque couche, onglet **Statistiques** : le tableau **Statistiques de classification** donne le nombre et le pourcentage de points par classe.

Voici les classes utilisées par swisstopo (documentation du 2e cycle d'acquisition, 2024-2030) :

| Code | Classe | | Code | Classe |
|---|---|---|---|---|
| 1 | Non classé et objets temporaires | | 14 | Lignes à haute tension et lignes de transport |
| 2 | Sol | | 15 | Mâts porteurs (p. ex. mâts de caténaire) |
| 3 | Végétation | | 17 | Tabliers de ponts, passerelles, viaducs |
| 6 | Toitures de bâtiments | | 26 | Façades des bâtiments |
| 9 | Eau | | 27 | Piliers de ponts et haubans |

Questions :

1. Quelles classes existent en **2025** mais pas en **2018** ?
2. Quel pourcentage des points est classé **sol** dans chaque millésime ?
3. Les codes 26 et 27 n'existent pas dans la norme LAS de l'ASPRS (ils y sont « réservés »). Quel problème cela peut-il poser à quelqu'un qui reçoit ces données dans un autre logiciel ?

### 2.4 Interroger un point

Masquez la couche de 2018 (décochez-la dans le panneau **Couches**). Avec l'outil **Identifier des entités** (la flèche avec un « i » dans la barre d'outils), cliquez ensuite sur un point de la couche de 2025 : QGIS affiche tous ses attributs.

Question : relevez, pour un point de votre choix, sa classe, son altitude, son **numéro de retour** (`ReturnNumber`) et le **nombre de retours** de son impulsion (`NumberOfReturns`).

### 2.5 Voir en 3D

1. Menu **Vue › Vue 3D › Nouvelle Vue Cartographique 3D**. Une fenêtre 3D s'ouvre.
2. Si vous ne voyez rien, cliquez sur le bouton **Zoom intégral** de la barre d'outils de la vue 3D.
3. Naviguez : glisser avec le bouton gauche pour se déplacer, avec **Maj** enfoncée pour tourner, molette pour zoomer.

Gardez cette vue 3D ouverte : elle servira jusqu'à la fin de l'exercice.

---

## Partie 3 – Lire un COPC à distance

Le format COPC est conçu pour être lu **sur internet**, sans tout télécharger. Essayons.

1. Menu **Couche › Ajouter une couche › Ajouter une couche nuage de points...**
2. Dans **Type de source**, choisissez **Protocole: HTTP(S), cloud, etc.**
3. **Type** : `HTTP/HTTPS/FTP`. **URI** : collez l'adresse du fichier de 2025 :

    ```text
    https://data.geo.admin.ch/ch.swisstopo.swisssurface3d/swisssurface3d_2025_2538-1180/swisssurface3d_2025_2538-1180_2056_5728.copc.laz
    ```

4. Cliquez sur **Ajouter**, puis **Fermer**. Masquez les deux autres couches.
5. Zoomez sur un quartier, puis dézoomez sur toute la dalle, puis zoomez ailleurs. Observez la vitesse d'affichage et la **densité** des points selon le niveau de zoom.

Questions :

1. QGIS a-t-il téléchargé les 113 Mo du fichier ? Que télécharge-t-il, selon vous, quand vous zoomez sur un quartier ? Et quand vous regardez toute la dalle ?
2. Pourrait-on faire la même chose avec le fichier de 2018 ? Pourquoi ?
3. Quel format raster, vu au chapitre 2, repose sur la même idée ?

Supprimez ensuite cette couche distante (clic droit › **Supprimer la couche…**) : pour la suite, on travaille sur le fichier téléchargé, plus rapide.

---

## Partie 4 – Ne garder que le sol

On veut un **modèle de terrain** : il faut donc enlever tout ce qui n'est pas le sol. Pour aller vite, on se limite à un carré de **300 m × 300 m**, celui de l'extrait du cours.

1. Ouvrez la **boîte à outils de traitements** : menu **Traitement › Boîte à outils** (raccourci **Ctrl+Alt+T**, sur Mac **Cmd+Alt+T**). Elle s'ouvre dans un panneau à droite de la carte, et y reste pour la suite de l'exercice. Cherchez **Filtre** dans le groupe **Extraction de nuage de points** (ou tapez `Filtre` dans la barre de recherche en haut du panneau), et double-cliquez dessus.
2. Réglez :
    - **Couche source** : la couche de **2025** (`swisssurface3d_2025_…`) ;
    - **Expression de filtre** : `Classification = 2` ;
    - **Étendue de recadrage** : tapez `2538300,2538600,1180600,1180900 [EPSG:2056]` (Est min, Est max, Nord min, Nord max) ;
    - **Filtré** : cliquez sur **…** › **Enregistrer vers un fichier…**, et enregistrez `sol.laz` dans votre dossier `ex14`.
3. Cliquez sur **Exécuter**. La couche `sol` apparaît.
4. Masquez la couche de 2025 et regardez `sol` en 2D, puis dans la vue 3D.

!!! success "Repère"
    Vous devez obtenir environ **990'000 points** (onglet **Information** de la couche), dans un fichier d'environ **6 Mo**. Le carré de 300 m × 300 m contient au total environ 1,9 million de points.

Questions :

1. Le nuage du sol a des **trous**. Où sont-ils ? Pourquoi ?
2. Sous les **arbres**, y a-t-il des points de sol ? Comment le laser peut-il mesurer le sol sous la végétation ? *(Pensez aux attributs relevés en 2.4.)*

---

## Partie 5 – Alléger le nuage

Un million de points, c'est beaucoup trop pour construire un maillage confortablement. On va garder des points **espacés d'au moins 2 m**.

1. Dans la boîte à outils, cherchez **Thin (by sampling radius)** dans le groupe **Gestion de nuage de points** (cet outil n'a pas de nom français).
2. Réglez :
    - **Couche source** : `sol` ;
    - **Sampling radius (in map units)** : `2` ;
    - **Aminci (par rayon)** : enregistrez `sol_2m.laz`.
3. Cliquez sur **Exécuter**.

!!! success "Repère"
    Environ **16'000 points**, dans un fichier d'environ **140 Ko**.

Questions :

1. Par combien a-t-on divisé le nombre de points ? Et la taille du fichier ?
2. Que signifie le rayon de 2 m ? Quelle est maintenant la densité moyenne (points/m²) ?
3. Un autre outil, **Affine (en sautant des points)**, garde simplement un point sur *n*. Avec un nuage dont la densité varie beaucoup d'un endroit à l'autre, quel outil donne une répartition plus **régulière** ? Pourquoi ?

---

## Partie 6 – Des points au maillage

Un **maillage TIN** (*Triangulated Irregular Network*) relie les points par des **triangles** : on passe de points isolés à une **surface** continue.

### 6.1 Convertir en points vecteur

L'outil de maillage de QGIS travaille sur des couches **vecteur** : il faut d'abord convertir le nuage.

1. Dans la boîte à outils, cherchez **Exporter en vecteur** dans le groupe **Conversion de nuage de points**.
2. **Couche source** : `sol_2m`. **Exporté** : enregistrez `sol_2m.gpkg`. **Exécuter**.
3. Ouvrez la table attributaire de la nouvelle couche (clic droit › **Ouvrir la Table d'Attributs**) : chaque point est devenu une **entité** avec ses attributs.

### 6.2 Créer le maillage

1. Dans la boîte à outils, cherchez **Création d'un maillage TIN** dans le groupe **Maillage**.
2. **Couches en entrée** : cliquez sur **…**. Dans le panneau qui s'ouvre :
    - **Couche vecteur** : choisissez `sol_2m` (la couche du GeoPackage) ;
    - cochez **Utiliser la coordonnée Z pour la valeur du sommet** ;
    - cliquez sur le bouton **+** pour ajouter la couche à la liste, et vérifiez que son **Type** est **Sommets** ;
    - revenez à la fenêtre de l'outil (flèche de retour en haut du panneau).
3. **Format en sortie** : `2DM`. **Système de coordonnées en sortie** : `EPSG:2056 - CH1903+ / LV95`.
4. **Fichier en sortie** : enregistrez `maillage_sol.2dm`.
5. **Exécuter**. Si le maillage n'apparaît pas dans la carte, glissez-déposez le fichier `maillage_sol.2dm` depuis votre dossier.

### 6.3 Observer le maillage

1. Clic droit sur la couche du maillage › **Propriétés…** › onglet **Information** : relevez le **Nombre de sommets** et le **Nombre de faces** (les triangles).
2. Onglet **Symbologie** : le maillage est coloré selon l'altitude de ses sommets. Dans le sous-onglet **Rendu**, cochez **Rendu natif de données maillage** pour voir les triangles. Cliquez sur **OK** et zoomez.
3. Onglet **Vue 3D** : cochez **Activer le moteur de rendu 3D**, et dans les réglages, **Afficher le rendu filaire**. Regardez le résultat dans la vue 3D (masquez les nuages de points).

!!! success "Repère"
    Environ **16'000 sommets** et **32'000 triangles** : à peu près deux fois plus de triangles que de sommets, comme dans toute triangulation de ce type.

??? example "Résultat attendu (vue de dessus)"
    ![Maillage TIN du sol vu de dessus, les grands triangles en rouge](img/maillage-sol-plan.jpg)

Questions :

1. Où trouve-t-on de **très grands triangles** ? Que représentent-ils ? Ces surfaces ont-elles été **mesurées** ?
2. Une large bande en diagonale est entièrement couverte de grands triangles. Qu'est-ce que c'est ? Vérifiez sur [map.geo.admin.ch](https://map.geo.admin.ch). Pourquoi n'y a-t-il presque aucun point à cet endroit ? *(Relisez la description de la classe 9 en 2.3.)*
3. Ce maillage est-il un **MNT** (modèle numérique de terrain) ou un **MNS** (modèle numérique de surface) ?

---

## Partie 7 – Ajouter les bâtiments : la limite du 2.5D

Refaites les parties 4 à 6 en gardant cette fois le **sol et les bâtiments** :

1. **Filtre**, même étendue, avec l'expression `Classification IN (2, 6)` › `sol_bat.laz`.
2. **Thin (by sampling radius)**, rayon `2` › `sol_bat_2m.laz`.
3. **Exporter en vecteur** › `sol_bat_2m.gpkg`.
4. **Création d'un maillage TIN** › `maillage_sol_bat.2dm`.

Affichez ce maillage dans la vue 3D, à la place du précédent, et approchez-vous d'un bâtiment.

!!! success "Repère"
    Environ **21'600 sommets** et **43'000 triangles**.

Questions :

1. À quoi ressemblent les **murs** des bâtiments ? Pourquoi ne sont-ils pas verticaux ?
2. Le maillage TIN est construit en reliant les points **vus de dessus** : chaque position (E, N) n'y reçoit qu'**une seule** altitude. Est-ce un modèle 2D, 2.5D ou 3D ? *(Revoir [2D, 2.5D, 3D](../../04-3d-nuages-de-points/README.md#2d-25d-3d).)*
3. Pourrait-on représenter avec ce maillage un **avant-toit**, un **pont** et la route qui passe dessous, ou un **balcon** ? Pourquoi ?
4. Quel produit de swisstopo, présenté dans le cours, modélise les bâtiments en vraie 3D ? Dans quel format est-il diffusé ?

---

## Synthèse

En quelques phrases :

1. Décrivez la chaîne de traitement suivie, du fichier téléchargé au maillage, en indiquant pour chaque étape le **format** du fichier produit et sa **taille**.
2. Comparez **LAS** (2018) et **COPC** (2025) : compression, accès à distance, informations contenues.
3. Expliquez pourquoi un maillage TIN construit à partir d'un nuage de points aérien reste du **2.5D**, et ce qu'il faudrait pour obtenir un vrai modèle 3D.

---

## Bonus 1 – Texte ou binaire : 2DM et PLY

### Créer un PLY

Relancez **Création d'un maillage TIN** avec la couche `sol_2m` comme en 6.2, mais avec le **Format en sortie** `PLY`, et enregistrez `maillage_sol.ply`. Le PLY est un format très répandu dans les logiciels 3D et en photogrammétrie.

### Comparer

1. Comparez les tailles de `maillage_sol.2dm` et `maillage_sol.ply`.
2. Ouvrez `maillage_sol.2dm` dans votre **éditeur de texte**. Vous verrez :
    - une ligne `MESH2D` ;
    - des lignes `ND` (*node*, sommet) : numéro, E, N, Z ;
    - des lignes `E3T` (*element 3 triangle*) : numéro du triangle et numéros de ses trois sommets.
3. Ouvrez `maillage_sol.ply` dans l'éditeur de texte. Le début (l'**en-tête**) est lisible, la suite ne l'est pas.

Questions :

1. Les deux fichiers contiennent-ils les mêmes sommets et les mêmes triangles ? Lequel est le plus petit ?
2. Dans le 2DM, combien de caractères (donc d'octets) faut-il en moyenne pour écrire **un sommet** ? Combien d'octets un sommet occupe-t-il dans le PLY ? *(Lisez l'en-tête du PLY : `property double x`… Un `double` occupe 8 octets.)*
3. Le 2DM décrit-il la géométrie de chaque triangle avec des coordonnées ? Pourquoi est-ce économique de référencer les sommets **par leur numéro** ?
4. Quel format choisiriez-vous pour l'envoyer à un collègue qui travaille dans un logiciel 3D ? Pour le corriger à la main ?

---

## Bonus 2 – Ouvrir le maillage dans un autre logiciel

[CloudCompare](https://www.cloudcompare.org) est un logiciel libre de traitement de nuages de points et de maillages, cité dans le cours.

1. Installez CloudCompare, puis ouvrez `maillage_sol.ply`, créé au bonus 1 (menu **File › Open**).
2. Une fenêtre **Global shift/scale** vous propose de **décaler** les coordonnées (par exemple de −2538000 et −1180000). Acceptez.
3. Ouvrez aussi `sol.laz` : CloudCompare lit directement le nuage de points. Ces formats ouverts permettent de passer d'un logiciel à l'autre sans perte : c'est l'**interopérabilité** du chapitre 6.

Questions :

1. Pourquoi CloudCompare propose-t-il ce décalage ? *(Indice : il stocke les coordonnées en **Float32**. Revoyez au [chapitre 1](../../01-codage-binaire/README.md#les-nombres-a-virgule) ce que devient une coordonnée MN95 en Float32.)*
2. Quel mécanisme du format LAS, vu en 2.2, répond au même problème ?

---

## Réponses

!!! warning "Cherchez d'abord par vous-même"
    Cliquez sur une partie pour afficher ses réponses. Les valeurs lues dans QGIS peuvent différer légèrement de celles-ci : les statistiques des nuages de points sont **estimées** sur un échantillon de points.

!!! tip "Les fichiers de résultat"
    Tous les fichiers produits par l'exercice, avec le projet QGIS `exercice14.qgz` qui les ouvre d'un coup : [⬇ résultats et projet QGIS (zip, 15 Mo)](https://regislon.github.io/cfgeo_B4/formats-interfaces/exercices/ex14-nuage-de-points-maillage/secours.zip). Le détail fichier par fichier est en haut de la page, dans [Ce que vous allez faire](#ce-que-vous-allez-faire).

??? success "Partie 1 – Télécharger et comparer deux millésimes"

    | | 2018 | 2025 |
    |---|---|---|
    | Format du fichier téléchargé | `.las.zip` (un LAS dans un zip) | `.copc.laz` |
    | Taille du fichier utilisable | 281 Mo (`2538_1180.las` ; 111 Mo zippé) | 113 Mo |
    | Nombre de points | 10'045'504 | 18'424'395 |
    | Densité moyenne | env. 10 points/m² | env. 18 points/m² |
    | Taille moyenne d'un point | env. 28 octets | env. 6 octets |

    1. Le LAS de 2018 n'est **pas compressé** : chaque point occupe un enregistrement de taille fixe (28 octets pour le format de point 1). Le COPC est un **LAZ**, compressé **sans perte** : les points voisins se ressemblent beaucoup (coordonnées proches, même classe, temps GPS qui se suivent), ce que l'algorithme exploite. Aucune information n'est perdue : décompressé, on retrouverait exactement les mêmes valeurs. Les points de 2025 portent même **plus** d'attributs que ceux de 2018.
    2. Le zip réduit la taille du téléchargement (281 → 111 Mo), mais il faut tout télécharger et tout décompresser avant de lire un seul point. Le COPC est compressé **à l'intérieur** du format et organisé en octree : il se lit directement, et même à distance, par morceaux. Un zip n'apporterait presque rien (les données sont déjà compressées) et empêcherait la lecture à distance.

??? success "Partie 2 – Explorer le nuage de points dans QGIS"

    **2.1 Ouvrir les deux nuages**

    1. `2538_1180.copc.laz` : une copie du LAS de 2018, convertie au format **COPC**.
    2. Pour afficher vite un gros nuage, QGIS a besoin d'un **index spatial** (l'octree) : il ne lit alors que les points visibles, au niveau de détail adapté au zoom. Le LAS n'en a pas : QGIS le construit une fois pour toutes et l'enregistre en COPC. Le fichier de 2025 est déjà un COPC : son index est dans le fichier.

    **2.2 Lire l'en-tête**

    | | 2018 | 2025 |
    |---|---|---|
    | Version | 1.2 | 1.4 |
    | Format de point | 1 | 6 |
    | Nombre de points | 10'045'504 | 18'424'395 |
    | Échelle X | 0,01 | 0,01 |
    | Décalage X | 2'538'000 | 2'538'000 |
    | Système de coordonnées | EPSG:2056 (MN95) | EPSG:2056 (MN95) |

    1. X = 53817 × 0,01 + 2'538'000 = **2'538'538,17 m**. La précision de stockage est l'échelle : **1 cm**, largement suffisant pour des mesures précises à environ 10 cm en altitude.
    2. En **Float32** (4 octets), une coordonnée MN95 perd sa précision : jusqu'à 25 cm d'écart (chapitre 1). En **Float64**, elle serait précise, mais occuperait 8 octets. L'entier de 4 octets, avec l'échelle et le décalage de l'en-tête, donne une précision de 1 cm partout dans la dalle pour 4 octets seulement.

    **2.3 Les classes**

    1. Les classes **14** (lignes électriques), **15** (mâts), **26** (façades) et **27** (piliers de ponts).
    2. Sur toute la dalle, environ **68 %** des points sont du sol en 2018 et environ **70 %** en 2025.
    3. Un logiciel qui ne connaît que la norme ASPRS affichera ces points comme une classe inconnue, ou les ignorera. Un autre producteur pourrait aussi utiliser les mêmes codes pour autre chose. Respecter le **format** ne suffit pas : il faut aussi transmettre la **signification** des codes, c'est-à-dire la documentation de la classification (voir l'interopérabilité sémantique au chapitre 6).

    **2.4 Interroger un point**

    Réponse libre. Par exemple, un point de végétation avec `ReturnNumber` = 1 et `NumberOfReturns` = 3 est le premier écho d'une impulsion qui en a produit trois (cime, branches, sol). Un point sur un toit ou une route a en général un seul retour.

??? success "Partie 3 – Lire un COPC à distance"

    1. Non. QGIS lit d'abord l'en-tête et la hiérarchie de l'octree, puis ne télécharge que les **morceaux** (les nœuds de l'octree) dont il a besoin, par des requêtes HTTP sur des plages d'octets. Zoomé sur un quartier : les nœuds de ce quartier, avec tous leurs détails. Sur toute la dalle : seulement les niveaux grossiers de l'octree, quelques points répartis partout, d'où la faible densité en vue d'ensemble.
    2. Non. Le LAS zippé doit être entièrement téléchargé puis décompressé, et le LAS n'a pas d'index : pour trouver les points d'une zone, il faudrait de toute façon lire tout le fichier.
    3. Le **COG** (*Cloud Optimized GeoTIFF*) : des tuiles et une pyramide de résolutions, lues à distance par plages d'octets.

??? success "Partie 4 – Ne garder que le sol"

    1. Sous les **bâtiments** : le laser s'arrête sur les toits. Sur le **cours d'eau** en diagonale : l'eau ne renvoie presque pas le laser, et ce n'est de toute façon pas la classe sol. On trouve aussi de petits trous sous les véhicules et autres objets.
    2. Oui, le plus souvent. Une impulsion laser fait quelques dizaines de centimètres de diamètre : une partie passe entre les feuilles et produit plusieurs échos (**retours multiples**), le dernier atteignant souvent le sol. C'est un grand avantage du LiDAR sur la photogrammétrie, qui ne voit que la surface visible. Sous une végétation très dense, les points de sol deviennent toutefois rares.

??? success "Partie 5 – Alléger le nuage"

    1. De 990'000 à 16'000 points : environ **60 fois** moins. De 6,2 Mo à 140 Ko : environ **45 fois** moins (le LAZ compresse un peu moins bien un nuage clairsemé).
    2. Aucun point gardé n'est à moins de 2 m d'un autre point gardé. La densité passe à 16'000 ÷ 90'000 m² ≈ **0,18 point/m²**, soit environ un point tous les 5 à 6 m² (contre 11 points de sol par m² avant).
    3. **Thin (by sampling radius)**. Il garde un point par voisinage de 2 m, quelle que soit la densité locale. Sauter des points garde la même **proportion** partout : les zones denses (là où deux bandes de vol se recouvrent) restent denses, et les zones déjà clairsemées le deviennent trop.

??? success "Partie 6 – Des points au maillage"

    Repères de l'onglet **Information** : 16'037 sommets et 32'042 faces.

    1. Aux emplacements des **bâtiments** et du **cours d'eau**, là où il n'y a aucun point de sol. Ces surfaces (environ 10 % de la zone pour les triangles de plus de 20 m²) n'ont **pas été mesurées** : le maillage les **interpole** en tirant des triangles entre les points du bord. Sous un bâtiment, c'est une estimation raisonnable du terrain, mais ce n'est pas une mesure.
    2. C'est **la Thièle**. L'eau absorbe le laser, ou le réfléchit comme un miroir loin du capteur : il ne revient presque aucun écho. swisstopo le signale dans la description de la classe 9, et ajoute même des points artificiels (`synthetic`) sur l'eau sous les ponts.
    3. Un **MNT** : il ne contient que le sol, sans bâtiments ni végétation.

??? success "Partie 7 – Ajouter les bâtiments : la limite du 2.5D"

    Repères : 21'610 sommets et 43'193 faces.

    1. Les murs sont **inclinés** : le maillage relie un point du toit à un point du sol voisin, situé à 2 m ou plus à l'horizontale. Les bâtiments ressemblent à des tentes. Un mur vertical demanderait deux points à la **même** position (E, N), à deux altitudes différentes, ce que le TIN ne permet pas.
    2. **2.5D** : Z = f(E, N), une seule altitude par position.
    3. Non. Un avant-toit, un pont au-dessus d'une route ou un balcon demandent **plusieurs altitudes** pour une même position : c'est de la **3D**.
    4. **swissBUILDINGS3D**, diffusé notamment en **CityGML** : les bâtiments y sont des volumes avec toit, murs et sol, proches du LOD2. Pour obtenir un vrai maillage 3D à partir d'un nuage de points, il faudrait des points sur les façades (relevés terrestres ou mobiles) et des méthodes de **reconstruction 3D** (par exemple la reconstruction de Poisson de CloudCompare).

??? success "Synthèse – exemple de réponse"

    1. La chaîne de traitement :

        | Étape | Fichier produit | Format | Taille |
        |---|---|---|---|
        | Téléchargement | `swisssurface3d_2025_…copc.laz` | COPC (LAZ 1.4) | 113 Mo, 18,4 millions de points |
        | Filtre (sol, 300 m × 300 m) | `sol.laz` | LAZ | 6,2 Mo, 990'000 points |
        | Décimation à 2 m | `sol_2m.laz` | LAZ | 140 Ko, 16'000 points |
        | Export en vecteur | `sol_2m.gpkg` | GeoPackage | 1,7 Mo |
        | Maillage TIN | `maillage_sol.2dm` | 2DM (texte) | 1,4 Mo, 32'000 triangles |

    2. Le **LAS** de 2018 est binaire mais non compressé (28 octets par point), sans index spatial : il faut le télécharger en entier (zippé) et le lire en entier. Le **COPC** de 2025 est un LAZ compressé sans perte (environ 6 octets par point), organisé en octree : on peut le lire par morceaux, même directement sur le serveur. Il est aussi plus riche : version 1.4 du format, plus d'attributs par point, quatre classes de plus.
    3. Le TIN est construit à partir des points **vus de dessus** : chaque position (E, N) reçoit une seule altitude, donc pas de murs verticaux ni de surplombs. Le LiDAR aérien voit d'ailleurs surtout les toits et le sol. Pour un vrai modèle 3D, il faudrait des mesures des façades et des dessous (scanner terrestre ou mobile) et une reconstruction en volumes, comme les bâtiments de swissBUILDINGS3D en CityGML.

??? success "Bonus 1 – Texte ou binaire : 2DM et PLY"

    1. Oui : les mêmes 16'037 sommets et 32'042 triangles. Le PLY (0,8 Mo) est presque deux fois plus petit que le 2DM (1,4 Mo).
    2. Une ligne `ND` comme `ND 1 2538531.47 1180875.98 432.54` compte environ **37 caractères**, retour à la ligne compris, soit 37 octets. Dans le PLY, un sommet occupe 3 × 8 = **24 octets**. Pour les triangles, l'écart est encore plus net : environ 25 octets par ligne `E3T`, contre 13 octets dans le PLY (1 octet pour le nombre de sommets, puis 3 entiers de 4 octets).
    3. Non : un triangle ne contient que les **numéros** de ses trois sommets. Un sommet est partagé en moyenne par 6 triangles : il n'est écrit qu'une fois, au lieu de 6. Cela garantit aussi que des triangles voisins se touchent exactement, puisqu'ils utilisent le même sommet (c'est de la **topologie**).
    4. Le **PLY** pour un logiciel 3D : compact et lu par presque tous les logiciels 3D. Le **2DM** pour corriger à la main : c'est du texte, lisible et modifiable dans un éditeur.

??? success "Bonus 2 – Ouvrir le maillage dans un autre logiciel"

    1. En **Float32**, des coordonnées de l'ordre de 2,5 millions de mètres perdent leur précision : jusqu'à 25 cm d'écart (chapitre 1). Décalées près de zéro, elles gardent leurs centimètres. CloudCompare mémorise le décalage et le réapplique quand on exporte les données.
    2. Le **décalage** et l'**échelle** de l'en-tête LAS : chaque coordonnée est stockée comme un petit entier, relatif au décalage.
