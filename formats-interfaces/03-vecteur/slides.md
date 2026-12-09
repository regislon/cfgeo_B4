---
marp: true
theme: cfgeo
paginate: true
footer: CFGéo B4 · Formats, interfaces · 3. Données vectorielles
---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Lire le chapitre](./)' -->
<!-- _class: lead -->
<!-- _paginate: false -->

# 3. Données vectorielles

Module B4 « Géomatique & TI » — Formats, interfaces

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Objectifs](./#objectifs)' -->
## Objectifs

- Primitives, modèle **Simple Features**, WKT / WKB
- Familles de stockage, codage binaire / texte / XML-JSON
- Principaux formats, leurs limites, **qui les définit**
- **GDAL** : quels formats sont lisibles et écrits
- Anticiper les **pertes** lors d'une conversion

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Fil rouge : le même kilomètre carré, en vecteur](./#fil-rouge-le-meme-kilometre-carre-en-vecteur)' -->
## 🧵 Fil rouge : le même km², en vecteur

![w:420](img/fil-rouge-vecteur.png) ![w:420](img/fil-rouge-vecteur-sur-ortho.jpg)

Tuile 2538-1180 (Yverdon) · chapitre 2 : des **pixels** → ici : des **objets**

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Fil rouge : le même kilomètre carré, en vecteur](./#fil-rouge-le-meme-kilometre-carre-en-vecteur)' -->
## 🧵 Un GeoPackage, cinq couches

| Couche | Primitive | Objets | Attributs |
|---|---|---|---|
| `arrets_tp` | point | 6 | nom, moyen de transport |
| `routes` | ligne | 309 | nom de rue, type |
| `batiments` | surface | 405 | genre, nom, **hauteur** |
| `commune` | surface | 1 | n° OFS, habitants |
| `tuile` | surface | 1 | nom |

`yverdon_2538-1180.gpkg` · 440 Ko · en Shapefile : **20 fichiers**

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Primitives et géométries](./#primitives-et-geometries)' -->
<!-- _class: lead -->

# Géométries et attributs

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Primitives et géométries](./#primitives-et-geometries)' -->
## Primitives géométriques

- **Point**, **ligne** (polyligne), **surface** (polygone, avec trous)
- Variantes : arcs de cercle, courbes, **multi-géométries**
- Coordonnées 2D, + **Z** (altitude), + **M** (mesure)
- Il n'y a pas « un » format vecteur, mais **des dizaines**

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Un modèle commun : OGC Simple Features](./#un-modele-commun-ogc-simple-features)' -->
## Un modèle commun : *Simple Features*

![w:820](img/postgis-types-geometries.png)

OGC / ISO 19125 · repris par presque tous les formats et logiciels

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Un modèle commun : OGC Simple Features](./#un-modele-commun-ogc-simple-features)' -->
## WKT et WKB

🧵 Centre de la tuile d'Yverdon (MN95)

```text
WKT : POINT (2538500 1180500)
WKB : 010100000000000000025E43410000000054033241
```

- **WKT** : texte → CSV, SQL, échanges
- **WKB** : binaire → GeoPackage, GeoParquet, PostGIS
- Modèle commun = conversions possibles · hors modèle (arcs, topologie) = **pertes**

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Au-delà de la géométrie](./#au-dela-de-la-geometrie)' -->
## Au-delà de la géométrie

- **Topologie** : voisinage, limites partagées, pas de recouvrement
- **Réseaux** : connectivité, sens d'écoulement
- **Objets multiples** : plusieurs parties pour un objet
- ⚠️ Format cible plus pauvre → **perte** (arcs → segments, topologie perdue)

⚠️ Tous les formats ne les gèrent pas : conversion = **perte** (arcs → segments, topologie perdue)

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Gestion des attributs](./#gestion-des-attributs)' -->
## Attributs : familles de stockage

| Catégorie | Exemples |
|---|---|
| Fichier simple | DXF, KML, GeoJSON, INTERLIS |
| Fichiers multiples | Shapefile |
| Base de données fichier | GeoPackage, SpatiaLite |
| BD + intergiciel | ArcSDE, Topobase |
| BD spatiale native | **PostGIS**, Oracle Spatial |

Complexité et possibilités (relations, multi-utilisateurs) croissantes ↓

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Binaire, texte, XML](./#binaire-texte-xml)' -->
## Binaire, texte, XML/JSON

- **Binaire** : compact, rapide, illisible → Shapefile, GeoPackage
- **Texte (ASCII)** : lisible, structure convenue (colonnes, codes) → DXF, ITF, CSV + WKT
- **XML / JSON** : balises ou clés nommées, verbeux mais auto-descriptif → GML, KML, XTF, GeoJSON

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Qui définit les formats ?](./#qui-definit-les-formats)' -->
## Qui définit les formats ?

- **OGC** : GML, KML, GeoPackage, Simple Features
- **ISO** TC 211 : GML (19136), Simple Features (19125), IFC (16739)
- **IETF** : GeoJSON (RFC 7946)
- **SNV / eCH** : INTERLIS
- **Éditeurs** (de facto) : DXF (Autodesk), Shapefile, File Geodatabase (Esri)
- **Communautés libres** : FlatGeobuf, PMTiles · GeoParquet (OGC, en cours)

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 GDAL, le moteur caché des logiciels](./#gdal-le-moteur-cache-des-logiciels)' -->
## GDAL, le moteur caché des logiciels

- Bibliothèque libre qui lit et écrit **200+ formats**
- **Intégrée** dans : QGIS · GRASS · SAGA · ArcGIS Pro (en partie) · GeoLibre · MapServer · GeoServer · PostGIS · GeoPandas · R…
- → ces logiciels lisent **les mêmes formats**
- Format géré par GDAL = s'ouvre **presque partout**
- INTERLIS : lecture seule → écriture avec **ili2db**
- 🆕 À suivre : [**terrio**](https://terrio.dev/), un « GDAL » tout récent écrit en **Rust** : plus portable, plus simple à installer, peut-être plus efficace
---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Les principaux formats vectoriels](./#les-principaux-formats-vectoriels)' -->
<!-- _class: lead -->

# Les principaux formats

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 DXF](./#dxf)' -->
## DXF

```text
  0
SECTION
  2
HEADER
  9
$ACADVER
  1
AC1018
```

- Autodesk, échange DAO/CAO — couples **code / valeur**
- ASCII ou binaire (−25 % de taille, ×5 en vitesse)
- ⚠️ Pas de SCR, pas de vraie table d'attributs : sémantique = **calques**

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Shapefile](./#shapefile)' -->
## Shapefile

- ESRI (ArcView, années 1990) — **standard de fait**
- `.shp` géométrie · `.shx` index · `.dbf` attributs · `.prj` SCR · `.cpg` encodage
- ⚠️ Plusieurs fichiers (oubli du `.prj` !)
- ⚠️ Noms de champs **≤ 10 caractères**, max **2 Go**
- ⚠️ Un seul type de géométrie, **pas de topologie**, pas d'arcs

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Exercices](./#exercices)' -->
<!-- _class: exercice -->

# Exercice : Du fichier de base de données au shapefile

[Consignes et données](https://regislon.github.io/cfgeo_B4/formats-interfaces/exercices/ex04-shapefile/)


---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 GeoPackage](./#geopackage)' -->
## GeoPackage

- Standard **OGC**, ouvert, une base **SQLite** dans **un seul fichier**
- Plusieurs couches vecteur **et** raster (tuiles)
- Pas de limites de noms de champs, types variés
- Index spatial (RTree), styles, projet QGIS
- Format par défaut de QGIS — remplaçant naturel du Shapefile

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Exercices](./#exercices)' -->
<!-- _class: exercice -->

# Exercice : Shapefile, GeoPackage et raster

[Consignes et données](https://regislon.github.io/cfgeo_B4/formats-interfaces/exercices/ex05-geopackage/)


---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 GeoJSON](./#geojson)' -->
## GeoJSON

```json
{ "type": "Feature",
  "geometry": { "type": "Point", "coordinates": [7.4386, 46.9511] },
  "properties": { "nom": "Palais fédéral" } }
```

- JSON, norme IETF RFC 7946 — roi du **web** et des API
- Norme : **WGS84, ordre longitude, latitude**
- Pas d'index spatial : lent pour de gros volumes

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 KML](./#kml)' -->
## KML / KMZ

- XML, Google Earth → standard **OGC** (2008)
- Géométrie **+ style** + temps
- Uniquement **WGS84** degrés décimaux, `lon,lat,alt`
- Couleurs **`aabbggrr`** : `73ff0000` = bleu semi-transparent
- **KMZ** = KML + images dans une archive **ZIP** (Deflate)

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 GML](./#gml)' -->
## GML et INTERLIS

- **GML** : XML de l'OGC, **ISO 19136** (2007)
  - boîte à outils pour schémas d'application (WFS, INSPIRE, CityGML)
- **INTERLIS** : standard suisse, modèle (`.ili`) + données
  - INTERLIS 1 : `.itf` (ASCII) · INTERLIS 2 : `.xtf` (XML)
  - → cours dédiés

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Formats récents : FlatGeobuf, GeoParquet et PMTiles](./#formats-recents-flatgeobuf-geoparquet-et-pmtiles)' -->
## Formats récents

- **FlatGeobuf** (`.fgb`) : binaire, **index spatial**, lu par morceaux · non modifiable
- **GeoParquet** (`.parquet`) : **par colonnes**, très compressé → analyses (DuckDB, GeoPandas) · OGC en cours
- **PMTiles** (`.pmtiles`) : **tuiles vectorielles** dans un fichier → cartes web
  ⚠️ visualisation, pas données : géométries **découpées et simplifiées**

→ Formats *cloud-native* : diffusion sur le web au **chapitre 8**

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Formats récents : FlatGeobuf, GeoParquet et PMTiles](./#formats-recents-flatgeobuf-geoparquet-et-pmtiles)' -->
<!-- _class: demo -->
## ▶ Démo : le fil rouge en PMTiles

- Carte interactive sur le site : **grille des tuiles** visible
- Journal : chaque **tuile** demandée, chaque **requête HTTP partielle**
- Mode ralenti : les tuiles arrivent **par lots**
- À l'ouverture : ~50 Ko lus sur 465 Ko (**11 %** du fichier)

<a class="go" href="https://regislon.github.io/cfgeo_B4/formats-interfaces/03-vecteur/#formats-recents-flatgeobuf-geoparquet-et-pmtiles"><small>Démo sur la page du cours ↗</small>▶ Démo</a>

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Formats récents : FlatGeobuf, GeoParquet et PMTiles](./#formats-recents-flatgeobuf-geoparquet-et-pmtiles)' -->
## 🧪 Un jeu de données, plusieurs formats

300 communes vaudoises (swissBOUNDARIES3D 2026)

| Format | Système | Taille | Format | Système | Taille |
|---|---|---|---|---|---|
| GeoParquet | MN95 | 2,1 Mo | CSV + WKT | MN95 | 3,7 Mo |
| PMTiles | 3857 | 2,1 Mo | GML | MN95 | 4,0 Mo |
| FlatGeobuf | MN95 | 2,6 Mo | GeoJSON | **WGS84** | 4,3 Mo |
| Shapefile | MN95 | 2,6 Mo | KML | **WGS84** | 5,5 Mo |
| GeoPackage | MN95 | 2,9 Mo | | | |

Shapefile : `einwohnerzahl` → `einwohnerz` · À ouvrir dans QGIS ou **GeoLibre**

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Formats récents : FlatGeobuf, GeoParquet et PMTiles](./#formats-recents-flatgeobuf-geoparquet-et-pmtiles)' -->
## ✋ À vous : les communes dans tous les formats

<div class="todo">

QGIS, ou **GeoLibre** (Chrome) : *Add Data › Vector Layer*, collez l'adresse du fichier → *Load*

1. Ouvrez les fichiers : combien en faut-il pour le **shapefile** ? Pourquoi un zip ?
2. `bezirksnummer` → `bezirksnum`, `einwohnerzahl` → `einwohnerz` : pourquoi ?
3. Pourquoi le **GeoJSON** est-il en WGS84, et le plus volumineux ?
4. Lesquels s'ouvrent dans un **éditeur de texte** ? Lesquels peut-on modifier ?
5. Table attributaire : triez les communes par `einwohnerzahl`
6. Exportez le GeoPackage en **CSV (WKT)**, **GML** et **KML** : pourquoi sont-ils les plus gros ?
7. Le **PMTiles** contient-il « les communes » comme les autres ? Que perd-on ?

</div>

<a class="go" href="./#formats-recents-flatgeobuf-geoparquet-et-pmtiles"><small>Fichiers sur la page du cours ↗</small>▶ Les communes vaudoises en 9 formats</a>

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Synthèse : GDAL et normalisation](./#synthese-gdal-et-normalisation)' -->
## Synthèse : GDAL et OGC

| Format | GDAL | OGC | Format | GDAL | OGC |
|---|---|---|---|---|---|
| Shapefile | ✅ | ❌ | GeoJSON | ✅ | ❌ (IETF) |
| File Geodatabase | ✅ | ❌ | GPX | ✅ | ❌ |
| DXF | ✅ | ❌ | INTERLIS | ⚠️ lecture | ❌ (SNV) |
| GeoPackage | ✅ | ✅ | FlatGeobuf | ✅ | ❌ |
| GML | ✅ | ✅ | GeoParquet | ✅ | 🟡 en cours |
| KML | ✅ | ✅ | PMTiles | ✅ | ❌ |

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Synthèse : GDAL et normalisation](./#synthese-gdal-et-normalisation)' -->
## Pièges de conversion

- Noms de champs **tronqués** (Shapefile : 10 caractères)
- **Système de coordonnées** perdu : `.prj` oublié, DXF, GeoJSON/KML en WGS84
- **Encodage** : « GenÃ¨ve » si le `.cpg` manque
- **Arcs** → segments · **topologie** et relations perdues
- **Types** : dates, booléens, `NULL`
- Tuiles (PMTiles) → géométries **simplifiées** : pas des données de référence

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Quel format choisir ?](./#quel-format-choisir)' -->
## Quel format choisir ?

| Besoin | Format |
|---|---|
| Travail SIG courant | **GeoPackage** |
| Échange DAO | DXF |
| Web, API | GeoJSON |
| Google Earth | KML / KMZ |
| Géodonnées de base suisses | INTERLIS |
| Gros volumes web / analyse | FlatGeobuf / GeoParquet |
| Carte web sans serveur | PMTiles |
| Multi-utilisateurs | PostGIS |

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Quel format choisir ?](./#quel-format-choisir)' -->
<!-- _class: quiz -->
## ❓ Quiz : quel format choisir ?

8 situations concrètes : architecte, collègue QGIS, site web, mensuration officielle, carte de 3 millions de bâtiments, analyse SQL, Google Earth, ancien logiciel…

<a class="go quiz" href="https://regislon.github.io/cfgeo_B4/formats-interfaces/03-vecteur/#quel-format-choisir"><small>Quiz sur la page du cours ↗</small>❓ Faire le quiz</a>

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Vecteur vs raster](./#vecteur-vs-raster)' -->
<!-- _class: lead -->

# Vecteur vs raster

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Vecteur vs raster](./#vecteur-vs-raster)' -->
## Vecteur vs raster

| Vecteur | Raster |
|---|---|
| Objets discrets, limites nettes | Phénomènes continus |
| Précis, indépendant de l'échelle | Précision = résolution |
| Nombreux attributs, topologie | 1 valeur par pixel |
| Compact | Volumineux (∝ résolution²) |
| Superposition complexe | Superposition / algèbre simple |
| Saisie coûteuse | Acquisition par capteurs, économique |

---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 Exercices](./#exercices)' -->
<!-- _class: exercice -->

# Exercice : Mon géoportail communal

[Consignes et données](https://regislon.github.io/cfgeo_B4/formats-interfaces/exercices/ex13-geoportail-communal/)


---

<!-- _footer: 'CFGéo B4 · 3. Données vectorielles · [📖 À retenir](./#a-retenir)' -->
## À retenir

- Primitives : **point, ligne, surface** (+ multi, arcs, Z/M)
- Stockage : fichier simple → fichiers multiples → base de données
- Codage : **binaire** (rapide) / **texte** (lisible) / **XML-JSON** (auto-descriptif)
- Modèle commun **Simple Features** (WKT / WKB) · **GDAL** lit presque tout
- Shapefile = standard de fait mais **limité** → préférer **GeoPackage**
- Conversion vers un format plus pauvre = **perte d'information**
- Vecteur et raster sont **complémentaires**
