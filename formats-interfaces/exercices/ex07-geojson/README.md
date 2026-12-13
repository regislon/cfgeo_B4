# GeoJSON et systèmes de coordonnées

Chapitre : [5. XML et JSON](../../05-xml-json/README.md)

**Objectif** : Lire un GeoJSON et constater l'effet du système de coordonnées sur son contenu.

## Données

[⬇ Télécharger toutes les données (zip)](https://regislon.github.io/cfgeo_B4/formats-interfaces/exercices/ex07-geojson/donnees.zip)

- [`lacs.json`](donnees/lacs.json)
- [`lacs_mn95.json`](donnees/lacs_mn95.json)

## Consignes

Logiciels : un éditeur de texte et QGIS.

Les **réponses** sont regroupées [à la fin de l'exercice](#reponses).

1. Ouvrez `lacs.json` dans l'éditeur. Identifiez la structure : `FeatureCollection`, `Feature`, `geometry`, `properties`.
2. Quel type de géométrie est utilisé ? Dans quel système de coordonnées sont exprimées les coordonnées ?
3. Ouvrez `lacs_mn95.json`. Quelle différence voyez-vous dans l'en-tête et dans les coordonnées ?
4. Comparez la taille des deux fichiers. D'où vient la différence ?
5. Chargez les deux fichiers dans QGIS. Se superposent-ils correctement ? Pourquoi ?
6. Validez `lacs.json` avec [geojsonlint.com](https://geojsonlint.com/). Faites de même avec `lacs_mn95.json` et expliquez le résultat.

---

## Réponses

!!! warning "Cherchez d'abord par vous-même"
    Cliquez sur une question pour afficher sa réponse.

??? success "1. La structure du fichier"
    - Tout le fichier est un seul objet **`FeatureCollection`**. Il porte un nom (`"name": "lacs"`) et un tableau **`features`** de **73** objets.
    - Chaque élément du tableau est une **`Feature`** : un objet géographique, ici une partie de lac.
    - Chaque `Feature` a une **`geometry`** (son type et ses coordonnées) et des **`properties`** (ses attributs : `SEENAME` pour le nom du lac, `COUNTRY` pour le pays, etc.).
    - Les 73 objets ne représentent que 34 lacs : un lac partagé entre plusieurs cantons ou pays est découpé en plusieurs parties (8 pour le lac de Constance, 7 pour le lac de Neuchâtel, 6 pour le Léman).

??? success "2. Le type de géométrie et le système de coordonnées"
    - Toutes les géométries sont des **`Polygon`**. Les coordonnées d'un polygone forment une liste d'anneaux : le premier est le contour extérieur, les suivants sont des **trous** (7 îles dans ce fichier). Chaque anneau est une liste de points `[x, y]`, et son dernier point répète le premier.
    - Les coordonnées sont en **WGS84** (EPSG:4326), en **degrés décimaux**, dans l'ordre **[longitude, latitude]** : `[ 5.8641256818, 45.6569614247 ]` est à 5,86° Est et 45,66° Nord, au lac du Bourget.
    - Le fichier ne le précise nulle part, et il n'en a pas besoin : selon la RFC 7946, un GeoJSON est **toujours** en WGS84.

??? success "3. Les différences de `lacs_mn95.json`"
    - **En-tête** : un membre **`"crs"`** a été ajouté, avec `"name": "EPSG:2056"`. Il annonce des coordonnées en **MN95**.
    - **Coordonnées** : ce sont des mètres Est et Nord, par exemple `[ 2477256.4730627406, 1057369.9139012685 ]`, et non plus des degrés. On retrouve le même nombre de points (16'746) et les mêmes polygones : seules les coordonnées ont été **reprojetées**.
    - **Attributs** : il n'en reste que **4**, renommés en français (`pays`, `nr`, `nom`, `surface`), au lieu des 16 attributs d'origine (`COUNTRY`, `SEENR`, `SEENAME`, `SEEFLAECHE`, etc.).

??? success "4. La différence de taille"
    `lacs.json` pèse **712 Ko** et `lacs_mn95.json` **869 Ko**, soit environ 157 Ko de plus. Pourtant, le fichier MN95 a 4 attributs au lieu de 16, ce qui économise environ 20 Ko.

    La différence vient des **coordonnées**. GeoJSON est un format **texte** : chaque chiffre est un caractère, donc un octet.

    - En WGS84, un nombre s'écrit avec environ **12 caractères** (`45.6569614247` : 2 chiffres avant la virgule, 10 après).
    - En MN95, il en faut environ **18** (`2477256.4730627406` : 7 chiffres avant la virgule, une dizaine après).
    - Pour 16'746 points de 2 coordonnées, ces 5 à 6 caractères de plus représentent environ 180 Ko.

    Ces décimales sont d'ailleurs absurdes : 10 décimales de mètre, c'est un dixième de nanomètre. Ce sont des restes du calcul de la reprojection. Deux décimales (le centimètre) suffiraient en MN95, et 6 ou 7 décimales de degré (environ 10 cm, puis 1 cm) en WGS84 : les deux fichiers seraient bien plus légers.

??? success "5. La superposition dans QGIS"
    **Oui**, les deux couches se superposent correctement.

    - `lacs.json` n'a pas de membre `crs` : QGIS (via la bibliothèque GDAL) le lit en **WGS84**, comme le veut la norme.
    - Pour `lacs_mn95.json`, GDAL lit l'ancien membre `crs` et attribue à la couche le système **EPSG:2056**. On peut le vérifier dans les propriétés de la couche, onglet **Information**.
    - QGIS **reprojette à la volée** les deux couches dans le système du projet : elles tombent au même endroit.

    Sans le membre `crs`, QGIS aurait pris les mètres MN95 pour des degrés : la couche serait introuvable, très loin de la Suisse.

??? success "6. La validation sur geojsonlint.com"
    - **`lacs.json`** est **valide** : le site n'affiche aucun message, et les lacs apparaissent sur la carte.
    - **`lacs_mn95.json`** ouvre une fenêtre **« Invalid GeoJSON »** avec 37 messages :
        - `old-style crs member is not recommended` : le membre `crs` existait dans la première version de GeoJSON (2008), mais la **RFC 7946** (2016) l'a supprimé. Un GeoJSON conforme est toujours en WGS84 ;
        - 36 fois `Polygons and MultiPolygons should follow the right-hand rule` : le validateur croit que les anneaux ne tournent pas dans le bon sens. C'est une **fausse alerte**. Les anneaux tournent exactement comme dans `lacs.json`, mais le validateur calcule leur sens sur la sphère, en prenant les coordonnées pour des degrés. Avec des « longitudes » de 2,4 millions de degrés, ce calcul n'a plus de sens.

    Le validateur applique la norme : il suppose des coordonnées en WGS84. Un GeoJSON en MN95 fonctionne dans QGIS, qui sait lire l'ancien membre `crs`, mais **pas** dans les outils qui suivent strictement la norme, comme la plupart des cartes web. Pour échanger des données en MN95, on préfère un format qui le permet : GeoPackage, GML, INTERLIS, ou **JSON-FG**, l'extension de GeoJSON adoptée par l'OGC (voir le [chapitre 5](../../05-xml-json/README.md#json-fg-geojson-avec-dautres-systemes-de-coordonnees)).
