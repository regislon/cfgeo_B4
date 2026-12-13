# Conversion GPX ↔ KML

Chapitre : [9. Reformatage et ETL](../../09-reformatage-etl/README.md)

**Objectif** : Convertir une trace GPS entre plusieurs formats et identifier ce qui est conservé ou perdu à chaque conversion.

## Situation

Un cycliste a enregistré sa sortie du 1er août 2012 avec l'application Sports Tracker : 23 km d'Echallens jusqu'au bord du lac à Lausanne. Il voudrait :

- la **partager** avec des amis qui utilisent Google Earth, donc en **KML** ;
- l'**archiver** dans un SIG, en **GeoPackage** et en coordonnées suisses **MN95**.

Le fichier `test_5.kml` est une **autre conversion du même GPX en KML**, faite avec un autre logiciel que QGIS. Vous allez la comparer à la vôtre.

## Données

[⬇ Télécharger toutes les données (zip)](https://regislon.github.io/cfgeo_B4/formats-interfaces/exercices/ex09-gpx-kml/donnees.zip)

- [`Ex5.gpx`](donnees/Ex5.gpx)
- [`test_5.kml`](donnees/test_5.kml)

## Consignes

Logiciels : un éditeur de texte (VS Code, Notepad++) et QGIS.

Les **réponses** sont regroupées [à la fin de l'exercice](#reponses).

### Partie 1 – Lire le GPX

1. Ouvrez `Ex5.gpx` dans l'éditeur. Décrivez sa structure : quelles balises s'emboîtent pour former la trace ?
2. Quelles informations chaque point contient-il ? Combien y a-t-il de points (cherchez `<trkpt`) ?
3. À quelle heure la sortie commence-t-elle et finit-elle ? Combien de temps a-t-elle duré ?

### Partie 2 – Ouvrir le GPX dans QGIS

1. Glissez-déposez `Ex5.gpx` dans QGIS. Quelles couches QGIS propose-t-il ? Lesquelles contiennent des objets ? Ajoutez `tracks` et `track_points`.
2. Ouvrez la table attributaire de chacune des deux couches. Où se trouvent l'altitude (`ele`) et l'heure (`time`) ?

### Partie 3 – Convertir en KML

1. Clic droit sur la couche `tracks` › **Exporter** › **Sauvegarder les entités sous…**, **Format** : *Keyhole Markup Language [KML]*, nom `trace_qgis.kml`.
2. Ouvrez `trace_qgis.kml` dans l'éditeur. Que reste-t-il de chaque point du GPX ? Comparez la taille avec celle du GPX.
3. Ouvrez maintenant `test_5.kml`, la même trace convertie en KML avec un autre logiciel. Comparez avec `trace_qgis.kml` : taille, nombre de balises `<Placemark>`, informations conservées.
4. Dans `test_5.kml`, regardez la description du premier point : en quelles unités sont l'altitude et la vitesse ? Et dans les coordonnées (`<coordinates>`) du même point ?

### Partie 4 – Archiver en GeoPackage MN95

1. Exportez la couche `tracks` en GeoPackage `trace.gpkg`, avec le **SCR** *EPSG:2056 - CH1903+ / LV95*.
2. Calculez la longueur de la trace : ouvrez la table attributaire de `trace`, puis la **calculatrice de champ** : tapez l'expression `$length` et lisez le résultat dans l'aperçu, sous l'expression (inutile de créer le champ). Comparez avec la distance notée par Sports Tracker dans le dernier point du GPX, et avec celle de `test_5.kml`.

### Partie 5 – Synthèse

1. Complétez le tableau : l'information est-elle conservée (✔) ou perdue (✘) ?

    | Information | `Ex5.gpx` | `trace_qgis.kml` | `test_5.kml` | `trace.gpkg` |
    |---|---|---|---|---|
    | Coordonnées | ✔ | | | |
    | Altitude | ✔ | | | |
    | Heure de chaque point | ✔ | | | |
    | Vitesse | ✔ | | | |

    Quel format et quelle couche conseillez-vous au cycliste pour **archiver** sa sortie sans rien perdre ?

---

## Réponses

!!! warning "Cherchez d'abord par vous-même"
    Cliquez sur une question pour afficher sa réponse.

??? success "Partie 1 – Lire le GPX"
    - **Structure** : `<gpx>` contient des métadonnées (`<metadata>` : nom, activité *Cycling*, auteur, logiciel) et une **trace** `<trk>`. La trace contient un **segment** `<trkseg>`, qui contient la suite des **points** `<trkpt>`. Un segment est une portion enregistrée sans interruption : une pause de l'enregistrement en crée un nouveau.
    - **Chaque point** porte la latitude et la longitude en **attributs** (`lat="46.635807" lon="6.636523"`), puis en balises : l'altitude `<ele>` (en mètres), l'heure `<time>`, une description `<desc>` avec la vitesse et la distance parcourue, un numéro `<name>` et un symbole `<sym>`.
    - Il y a **2672 points**.
    - **Horaire** : de 08:38:35 à 09:26:55, soit **48 minutes 20 secondes**, environ un point par seconde.

    Remarque : les heures n'indiquent pas de fuseau horaire (pas de `Z` à la fin). La norme GPX demande pourtant des heures en UTC. On ne sait donc pas si 08:38 est l'heure suisse ou l'heure UTC, soit deux heures d'écart en été.

??? success "Partie 2 – Le GPX dans QGIS"
    QGIS propose **5 couches**, car un GPX peut contenir trois sortes d'objets :

    | Couche | Contenu | Objets dans `Ex5.gpx` |
    |---|---|---|
    | `waypoints` | points isolés (lieux remarquables) | 0 |
    | `routes` / `route_points` | itinéraires prévus et leurs points | 0 |
    | `tracks` | traces enregistrées, sous forme de **ligne** | 1 |
    | `track_points` | les points des traces | 2672 |

    L'altitude et l'heure sont des **attributs de `track_points`** : une ligne par point, avec `ele`, `time`, `desc`, etc. La couche `tracks` n'a qu'**une seule ligne**, et ses attributs décrivent la trace entière (nom, numéro). L'altitude et l'heure de chaque point n'y figurent pas.

??? success "Partie 3, questions 1 et 2 – La conversion KML avec QGIS"
    `trace_qgis.kml` contient un seul `<Placemark>` : une **`LineString`** (dans une `<MultiGeometry>`, car la couche `tracks` est de type multiligne) dont les coordonnées sont de simples paires `longitude,latitude` (`6.636523,46.635807 …`). **L'altitude, l'heure et la vitesse de chaque point sont perdues** : la couche `tracks` ne les contenait pas.

    Le fichier pèse environ **50 Ko**, contre 482 Ko pour le GPX : il est presque 10 fois plus léger, justement parce qu'il ne garde que la géométrie.

??? success "Partie 3, questions 3 et 4 – L'autre conversion KML (test_5.kml)"
    `test_5.kml` pèse **2,6 Mo** : plus de 5 fois le GPX, et 50 fois `trace_qgis.kml`. Il contient **2673 `<Placemark>`** : la ligne de la trace, plus un `<Placemark>` par point. Chaque point garde :

    - les coordonnées **avec l'altitude** (`6.636523,46.635807,683.50`) ;
    - l'heure, dans une balise `<TimeStamp>` : Google Earth peut **rejouer** la sortie avec son curseur de temps ;
    - un tableau HTML dans `<description>` (longitude, latitude, altitude, vitesse, cap, heure), un point de vue `<LookAt>` et un style.

    Ces répétitions expliquent la taille : le KML décrit aussi la **présentation** de chaque point, pas seulement les données.

    **Les unités sont mélangées** : la description du premier point annonce `Altitude: 2242.454 ft` et `Speed: 0.0 mph` (pieds et miles par heure), alors que ses coordonnées donnent `683.50`, en **mètres** (683,5 m = 2242 ft). Le résumé de la trace est aussi en unités anglo-saxonnes : 14.5 mi, 51.2 mph.

    Autre surprise : la vitesse maximale annoncée, 51,2 mph, vaut **82 km/h**, alors que Sports Tracker notait au plus 57,8 km/h. Le convertisseur recalcule la vitesse à partir de la distance entre deux points voisins : une petite erreur de position GPS sur un intervalle d'une seconde suffit à donner une vitesse aberrante. Ce logiciel a aussi ajouté un `Z` (UTC) aux heures, alors que le GPX ne le précisait pas : il a fait une **supposition**.

??? success "Partie 4 – Le GeoPackage MN95"
    La longueur de la trace en MN95 est d'environ **23,39 km** (23 389 m). C'est exactement la distance notée par Sports Tracker dans le dernier point (`Distance 23.39 km`), et cela correspond aux 14,5 miles de `test_5.kml` (14,5 × 1,609 = 23,3 km, arrondi au dixième de mile).

    Comme `trace_qgis.kml`, `trace.gpkg` ne contient que la **ligne**, en 2D : l'altitude et les heures sont perdues. Pour une longueur en mètres, il faut une couche dans un système **projeté** comme le MN95 ; dans une couche en WGS84, `$length` dépend des réglages d'ellipsoïde du projet.

??? success "Partie 5 – Synthèse"
    | Information | `Ex5.gpx` | `trace_qgis.kml` | `test_5.kml` | `trace.gpkg` |
    |---|---|---|---|---|
    | Coordonnées | ✔ | ✔ | ✔ | ✔ (en MN95) |
    | Altitude | ✔ | ✘ | ✔ (en mètres et en pieds) | ✘ |
    | Heure de chaque point | ✔ | ✘ | ✔ (avec un `Z` ajouté) | ✘ |
    | Vitesse | ✔ (dans `desc`) | ✘ | ✔ (recalculée, en mph) | ✘ |

    Ce qui est perdu dépend surtout de la **couche** exportée, pas seulement du format : en partant de la ligne `tracks`, on perd tout ce qui est attaché aux points.

    Pour **archiver** sans rien perdre, il faut garder le GPX d'origine, ou exporter la couche **`track_points`** en GeoPackage MN95 : chaque point y garde son altitude, son heure et sa description comme attributs. On peut ensuite toujours reconstruire la ligne (outil **Points vers lignes**), alors que l'inverse est impossible.
