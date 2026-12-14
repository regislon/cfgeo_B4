# 0. Introduction

[📽 Slides du chapitre](https://regislon.github.io/cfgeo_B4/formats-interfaces/00-introduction/slides.html) · [📄 Slides en PDF](https://regislon.github.io/cfgeo_B4/formats-interfaces/00-introduction/slides.pdf) · [📄 Cours en PDF](https://regislon.github.io/cfgeo_B4/formats-interfaces/00-introduction/cours.pdf)

## Objectifs

À la fin de cette introduction, vous savez :

- Ce que vous allez apprendre dans le cours B4c, et dans quel ordre
- Pourquoi le cours commence par le **binaire**, et pas directement par les formats
- Distinguer en une phrase les trois grandes familles de géodonnées : **raster**, **vecteur**, **nuage de points**
- Comment se déroulent les trois journées de cours et les examens

## Le métier en une phrase

Un géomaticien passe une grande partie de son temps à **faire passer des données d'un système à un autre** : un relevé GNSS vers un SIG, un plan cadastral vers un bureau d'ingénieurs, une orthophoto vers une application web, un modèle de bâtiment vers un architecte…

À chaque passage, les mêmes questions reviennent :

- **Qu'y a-t-il dans ce fichier ?** Comment est-il codé, et comment le lire ?
- **Quel format choisir ?** Pour stocker, pour échanger, pour diffuser ?
- **Comment l'autre système va-t-il le comprendre ?** Avec quelles règles communes ?
- **Comment le transformer ?** Changer de format, de structure, de système de coordonnées, sans perdre d'information ?

Ce cours, c'est **« les géodonnées pour les nuls »** : le b.a.-ba pour répondre à ces questions sans se perdre dans la jungle des formats.

## Le parcours : du bit à l'ETL

![Le parcours du cours en neuf chapitres : la base (binaire), représenter le territoire (raster, vecteur, 3D), communiquer (XML/JSON, normes, échange, géoservices), transformer (ETL)](img/parcours-du-cours.svg)

Le cours monte une marche après l'autre : on part du **plus petit élément** (le bit) pour arriver au **traitement de jeux de données complets**. Chaque chapitre s'appuie sur le précédent.

### 1. La base : tout n'est que 0 et 1

**Pourquoi commencer par le binaire ?** Parce que tout fichier, quel qu'il soit (une orthophoto, un shapefile, un fichier INTERLIS, une page web), n'est au fond qu'**une longue suite de 0 et de 1**. Un **format**, c'est simplement la **convention** qui dit comment lire ces 0 et ces 1 : comme des couleurs, des coordonnées, des lettres…

Comprendre cette base explique beaucoup de problèmes concrets que vous rencontrerez :

| Problème rencontré | Explication… binaire |
|---|---|
| « Pourquoi ce fichier est-il si gros ? » | Chaque valeur occupe un nombre d'octets précis |
| « Mes coordonnées MN95 ont perdu leurs centimètres ! » | Stockées sur 4 octets (Float32) au lieu de 8 : précision insuffisante |
| « Les accents s'affichent comme `Ã©` » | Le texte a été écrit dans un encodage (UTF-8) et relu dans un autre (Latin-1) |
| « Je ne peux pas ouvrir ce fichier dans un éditeur de texte » | C'est un fichier **binaire**, pas un fichier texte |

➡ [Chapitre 1 : Codage binaire](../01-codage-binaire/README.md)

### 2. Représenter le territoire : trois familles de données

Pour décrire le territoire dans un ordinateur, il existe trois grandes manières de faire. Voici le même quartier d'Yverdon-les-Bains vu des trois façons :

![Raster : l'orthophoto SWISSIMAGE, une grille de pixels](../02-raster/img/fil-rouge-swissimage.jpg){ width="230" } ![Vecteur : bâtiments, routes et arrêts de bus dessinés comme objets](../03-vecteur/img/fil-rouge-vecteur.png){ width="230" } ![Nuage de points : 260'000 points LiDAR swissSURFACE3D, colorés selon l'altitude](img/fil-rouge-nuage-de-points.png){ width="230" }

| Famille | L'image à retenir | Exemples | Chapitre |
|---|---|---|---|
| **Raster** | Une **mosaïque** : le territoire découpé en petits carrés (pixels), chacun portant une valeur | Orthophoto, modèle numérique de terrain, image satellite | [2. Données raster](../02-raster/README.md) |
| **Vecteur** | Un **dessin au trait** : des objets (points, lignes, polygones) avec leurs attributs | Bâtiments, routes, parcelles, arrêts de bus | [3. Données vectorielles](../03-vecteur/README.md) |
| **Nuage de points** (et 3D) | Une **poussière de points** mesurés en X, Y, Z, souvent des millions | Relevé LiDAR, scanner laser, photogrammétrie ; modèles 3D de villes et de bâtiments (BIM) | [4. 3D et nuages de points](../04-3d-nuages-de-points/README.md) |

Aucune famille n'est « meilleure » : chacune répond à un besoin. On choisit le raster pour ce qui varie en continu (altitude, couleur, température), le vecteur pour les objets bien délimités (un bâtiment, une parcelle), le nuage de points pour capter la réalité telle que mesurée, en 3D.

### 3. Communiquer : échanger les données

Avoir des données ne suffit pas : il faut pouvoir les **transmettre** à quelqu'un d'autre, qui utilise un autre logiciel. C'est comme une conversation entre deux personnes qui ne parlent pas la même langue :

| Chapitre | Dans une conversation, c'est… |
|---|---|
| [5. XML et JSON](../05-xml-json/README.md) | **l'écriture** : une manière lisible et structurée de mettre l'information sur papier |
| [6. Interopérabilité et normes](../06-interoperabilite-normes/README.md) | **le dictionnaire et la grammaire communs** : les règles sur lesquelles tout le monde s'est mis d'accord (ISO, OGC, INTERLIS) |
| [7. Échange de données](../07-echange-de-donnees/README.md) | **la lettre envoyée** : on prépare un fichier, on l'envoie, le destinataire l'intègre dans son système |
| [8. Géoservices (GeoWeb)](../08-geoservices/README.md) | **le coup de téléphone** : on n'envoie plus de fichier, on interroge directement la source sur le web (WMS, WFS, tuiles…) |

### 4. Transformer : manipuler et modifier

Dernière marche : **reformater**. Les données reçues ne sont presque jamais dans la forme dont on a besoin. Il faut les convertir d'un format à l'autre, changer de système de coordonnées, filtrer, renommer des attributs, contrôler… et si possible **automatiser** tout cela pour pouvoir le refaire demain.

C'est le rôle des outils **ETL** (*Extract, Transform, Load* : extraire, transformer, charger) : FME, GDAL, les modèles QGIS, ou un simple script.

➡ [Chapitre 9 : Reformatage et ETL](../09-reformatage-etl/README.md)

## Le fil rouge : un kilomètre carré à Yverdon

Pour que les chapitres se répondent, ils travaillent tous sur **le même territoire** : la tuile **2538-1180**, un kilomètre carré d'Yverdon-les-Bains (les trois images ci-dessus). Vous la verrez :

- en **0 et 1** au chapitre 1 (la couleur d'un pixel, une altitude, le nom d'un arrêt de bus),
- en **pixels** au chapitre 2 (orthophoto SWISSIMAGE, MNT swissALTI3D),
- en **objets** au chapitre 3 (bâtiments, routes, arrêts de bus),
- en **nuage de points** au chapitre 4 (swissSURFACE3D),
- écrite en **cinq formats texte** au chapitre 5 (un arrêt de bus en GML, KML, GPX, INTERLIS/XTF et GeoJSON),
- transformée par **schema mapping** au chapitre 7 (les bâtiments de swissBUILDINGS3D),
- diffusée par **géoservices** au chapitre 8.

Le message est toujours le même : **l'information ne change pas, seul l'emballage change.**

## Quelques mots de vocabulaire

| Terme | En clair |
|---|---|
| **Géodonnée** | Une donnée qui a une position sur la Terre (directement par des coordonnées, ou indirectement par une adresse, un numéro de parcelle…) |
| **Format** | La convention qui dit comment les informations sont rangées dans un fichier |
| **Format ouvert / propriétaire** | Spécification publique, ou contrôlée par un éditeur |
| **Métadonnées** | Les données sur les données : qui, quand, comment, quelle précision, quel système de coordonnées |
| **Système de coordonnées** | Le repère qui donne un sens aux nombres X et Y (en Suisse : **MN95**, EPSG:2056) |
| **Interface** | Le point de contact entre deux systèmes, qui leur permet d'échanger |
| **Interopérabilité** | La capacité de systèmes différents à travailler ensemble sans effort particulier |

Ces termes sont repris et approfondis dans les chapitres.

## Planning du cours B4c

Le cours « Formats, interfaces » compte **trois journées de 8 périodes** (24 périodes), données par Régis Longchamp.

| Journée | Date | Lieu | Chapitres |
|---|---|---|---|
| **1** | Lundi 7 décembre 2026 | **Centre Venoge (TCS), Cossonay** | 0. Introduction · 1. Codage binaire · 2. Données raster · 3. Données vectorielles (début) |
| **2** | Lundi 14 décembre 2026 | **Visioconférence (Teams)** | 3. Données vectorielles (fin) · 4. 3D et nuages de points · 5. XML et JSON · 6. Interopérabilité et normes |
| **3** | Lundi 25 janvier 2027 | **Visioconférence (Teams)** | 7. Échange de données · 8. Géoservices · 9. Reformatage et ETL |

Le détail de chaque journée, avec les exercices, se trouve dans le [plan du cours](#plan-du-cours), en bas de cette page.

Horaire des journées : **08:30 – 16:30**, avec des pauses de 10:00 à 10:15, de 11:45 à 13:15 (repas) et de 14:45 à 15:00.

!!! info "Pratique"

    - Venez avec un **PC portable** (prévoyez une rallonge pour la journée en présentiel).
    - Pour les journées en visioconférence, installez **QGIS** à l'avance et vérifiez que Teams fonctionne avec micro et partage d'écran.
    - Places de parc gratuites au Centre Venoge (TCS), Route de Dizy 4, 1304 Cossonay.

### Les séances en ligne : bonnes pratiques

Deux des trois journées ont lieu sur Teams. Pour qu'elles restent des cours vivants, et pas une vidéo qu'on regarde de loin, quelques règles simples :

- **Caméra allumée.** L'enseignant voit qui suit, qui décroche, qui a l'air perdu. Vous pouvez bien sûr la couper le temps d'une courte absence (pause, toilettes…), puis la rallumer en revenant.
- **Micro coupé** quand vous ne parlez pas, pour éviter les bruits de fond et l'écho.
- **Participez !** Une question n'est jamais bête : si vous ne comprenez pas, d'autres sont probablement dans le même cas.
- **Levez la main** (bouton ✋ de Teams) pour poser une question. L'enseignant partage son écran et **ne voit pas toujours** les mains levées : si personne ne réagit au bout d'un moment, n'hésitez pas à **ouvrir votre micro** et à vous manifester, ou à écrire dans le **chat**.
- **Pendant les exercices**, restez connectés : en cas de blocage, demandez dans le chat ou levez la main. Partager votre écran est souvent le plus rapide pour qu'on vous aide.
- **Soyez dans un endroit calme**, avec une connexion stable et le PC branché sur secteur. Avec un casque ou des écouteurs, on vous entend mieux.
- **Soyez à l'heure** au début et après chaque pause, comme en présentiel.
- **Respect et bienveillance** : on laisse finir celui qui parle, on ne se moque pas des questions, et le chat sert au cours, pas aux discussions privées.

### Examens

| Date | Horaire | Contenu | Lieu |
|---|---|---|---|
| Mardi 2 février 2027 | 08:30 – 11:45 | Préparation de l'examen oral (tous les enseignants du module) | Centre Venoge (Cossonay) |
| Vendredi 19 février 2027 | Selon horaire spécial | **Examens oraux**, présentations par groupes, puis examen à blanc en fin d'après-midi | Centre Venoge (Cossonay) |
| Vendredi 16 avril 2027 | 08:30 – 12:00 | **Examen du module B4** | Centre Venoge (Cossonay) |

Le planning complet du module B4 (cours B4a à B4e) se trouve sur la [page d'accueil](../../README.md#le-module-b4-geomatique-ti).

## Comment utiliser ce support

- Chaque chapitre a une **page de cours** (à lire, avec démonstrations interactives et quiz) et des **slides** (📽, projetées en classe). Chaque slide renvoie à la section correspondante du cours (lien 📖 en bas de page).
- Les **exercices** sont annoncés dans le cours et dans les slides, au moment où on les fait. Leurs données se téléchargent en un seul fichier zip.
- Les rubriques **« À retenir »** en fin de chapitre résument l'essentiel pour l'examen.

## À retenir

- Le cours suit un fil logique : **coder** (binaire) → **représenter** (raster, vecteur, nuage de points) → **communiquer** (XML/JSON, normes, échange, géoservices) → **transformer** (ETL).
- On part du binaire parce qu'**un fichier n'est qu'une suite de 0 et de 1** : le format est la convention qui permet de les lire.
- **Raster** = mosaïque de pixels ; **vecteur** = objets dessinés ; **nuage de points** = millions de points mesurés en 3D.
- Échanger, c'est se mettre d'accord sur une **langue commune** (formats et normes), puis choisir entre **envoyer un fichier** et **interroger un service**.
- Les données ne sont jamais dans la bonne forme : l'**ETL** les transforme, et l'automatisation permet de refaire le travail.

## Plan du cours

Ce plan sert de **table des matières** : il suit l'ordre du cours, où la théorie et les exercices alternent. Chaque exercice vient juste après la théorie qu'il met en pratique.

📖 théorie · 💻 exercice · 🗺️ exercice fil rouge **« Mon géoportail communal : vecteur ou raster ? »**, réparti en quatre blocs sur tout le cours

### Jour 1 – lundi 7 décembre 2026, Cossonay ✅

| Type | Contenu |
|---|---|
| 📖 **Théorie** | **0. Introduction** (cette page) : le parcours du cours et le fil rouge à Yverdon |
| 📖 **Théorie** | [1. Codage binaire](../01-codage-binaire/README.md) : un fichier n'est qu'une suite de 0 et de 1 |
| 📖 **Théorie** | [2. Données raster](../02-raster/README.md) : pixels, résolution, géoréférencement, couleur, compression, formats |
| 📖 **Théorie** | [3. Données vectorielles](../03-vecteur/README.md) (début) : géométries, attributs, GDAL |

### Jour 2 – lundi 14 décembre 2026, Teams

| Type | Contenu |
|---|---|
| 📖 **Théorie** | Récapitulation du jour 1 : codage binaire, données raster, début des données vectorielles |
| 🗺️ **Exercice fil rouge** | [Mon géoportail communal – bloc 1 : mise en place](../exercices/ex13-geoportail-communal/README.md#partie-1-creer-un-compte-github) (parties 1 à 3) : créer son compte GitHub, choisir sa commune, mettre son site en ligne |
| 📖 **Théorie** | [3. Données vectorielles : les principaux formats, DXF et shapefile](../03-vecteur/README.md#les-principaux-formats-vectoriels) |
| 💻 **Exercice** | [Du fichier de base de données au shapefile](../exercices/ex04-shapefile/README.md) |
| 📖 **Théorie** | [3. Données vectorielles : GeoPackage](../03-vecteur/README.md#geopackage) |
| 💻 **Exercice** | [Shapefile, GeoPackage et raster](../exercices/ex05-geopackage/README.md) |
| 📖 **Théorie** | [3. Données vectorielles : GeoJSON, KML, GML, INTERLIS, formats récents, vecteur ou raster ?](../03-vecteur/README.md#geojson) |
| 🗺️ **Exercice fil rouge** | [Mon géoportail communal – bloc 2 : vecteur](../exercices/ex13-geoportail-communal/README.md#partie-4-limite-communale-et-batiments-vos-premieres-donnees-vectorielles) (parties 4 et 5) : la limite de sa commune, ses bâtiments et ses lieux préférés |
| 📖 **Théorie** | [4. 3D et nuages de points : 2D, 2.5D, 3D et nuages de points](../04-3d-nuages-de-points/README.md#2d-25d-3d) |
| 💻 **Exercice** | [Du nuage de points au maillage 3D](../exercices/ex14-nuage-de-points-maillage/README.md) |
| 📖 **Théorie** | [4. 3D et nuages de points : CityGML, BIM et IFC, la 3D sur le web](../04-3d-nuages-de-points/README.md#citygml-et-niveaux-de-detail-lod) |
| 🗺️ **Exercice fil rouge** | [Mon géoportail communal – bloc 3 : raster](../exercices/ex13-geoportail-communal/README.md#partie-6-decouper-la-carte-nationale-vos-premieres-donnees-raster) (parties 6 et 8) : découper la carte nationale, donner une hauteur aux bâtiments grâce au lidar |
| 📖 **Théorie** | [5. XML et JSON : XML, DTD et XSD, formats géographiques en XML](../05-xml-json/README.md#fil-rouge-un-arret-de-bus-cinq-encodages) |
| 💻 **Exercice** | [Lire et modifier un fichier KML](../exercices/ex06-kml/README.md) |
| 📖 **Théorie** | [5. XML et JSON : JSON et GeoJSON](../05-xml-json/README.md#json) |
| 💻 **Exercice** | [GeoJSON et systèmes de coordonnées](../exercices/ex07-geojson/README.md) |
| 📖 **Théorie** | [5. XML et JSON : JSON Schema](../05-xml-json/README.md#json-schema), puis [6. Interopérabilité et normes](../06-interoperabilite-normes/README.md) |

### Jour 3 – lundi 25 janvier 2027, Teams

| Type | Contenu |
|---|---|
| 📖 **Théorie** | [7. Échange de données : hors ligne et en ligne, format pivot, schema mapping](../07-echange-de-donnees/README.md) |
| 💻 **Exercice** | [Schema mapping](../exercices/ex08-schema-mapping/README.md) |
| 📖 **Théorie** | [7. Échange de données : incompatibilités lors d'un transfert](../07-echange-de-donnees/README.md#incompatibilites-possibles-lors-dun-transfert), puis [8. Géoservices : services web, WMS et WMTS](../08-geoservices/README.md) |
| 🗺️ **Exercice fil rouge** | [Mon géoportail communal – bloc 4 : WMTS](../exercices/ex13-geoportail-communal/README.md#partie-7-ajouter-les-orthophotos-par-wmts-un-raster-quon-ne-telecharge-pas) (partie 7) : ajouter un raster qu'on ne télécharge pas |
| 📖 **Théorie** | [8. Géoservices : WFS, tuiles vectorielles, diffuser sans serveur, OGC API, STAC](../08-geoservices/README.md#wfs-web-feature-service) |
| 💻 **Exercice** | [Un même territoire, quatre accès](../exercices/ex12-quatre-acces/README.md) |
| 🗺️ **Exercice fil rouge** | [Mon géoportail communal – bloc 4 : synthèse](../exercices/ex13-geoportail-communal/README.md#partie-9-synthese-vecteur-ou-raster) (partie 9) : vecteur ou raster ? fichier ou service ? |
| 📖 **Théorie** | [9. Reformatage et ETL : FME, GDAL/OGR, QGIS](../09-reformatage-etl/README.md) |
| 💻 **Exercice** | [Modèle QGIS : reprojection et calcul](../exercices/ex10-modele-reprojection/README.md) |
| 💻 **Exercice** | [Modèle QGIS : tampon et découpage](../exercices/ex11-modele-cours-eau/README.md) |
| 📖 **Théorie** | [9. Reformatage et ETL : outils INTERLIS, GPSBabel](../09-reformatage-etl/README.md#outils-interlis-ili2db-ilivalidator) |
| 💻 **Exercice** | [Conversion GPX ↔ KML](../exercices/ex09-gpx-kml/README.md) |
| 📖 **Théorie** | [9. Reformatage et ETL : GeoLibre, services en ligne, écrire son propre script](../09-reformatage-etl/README.md#un-sig-dans-le-navigateur-geolibre) |

### Ensuite : les examens

Préparation de l'examen oral le 2 février, examens oraux le 19 février, examen du module B4 le 16 avril 2027 (voir [Examens](#examens)).
