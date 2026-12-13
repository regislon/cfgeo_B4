# Modèle QGIS : reprojection et calcul

Chapitre : [9. Reformatage et ETL](../../09-reformatage-etl/README.md)

**Objectif** : Créer avec le modeleur graphique de QGIS une chaîne de traitements réutilisable, qui reprojette une couche en MN95 et calcule la surface de ses objets.

## Situation

On vous transmet deux fois le même terrain, à Sion, dans deux fichiers différents :

- `data.gpkg` : une couche `terrain`, avec un champ `_area` qui devrait donner sa surface ;
- `map.geo.admin.ch_KML_20230522085715.kml` : le même terrain, dessiné sur [map.geo.admin.ch](https://map.geo.admin.ch) et exporté en KML.

Vous devez connaître la surface exacte du terrain, en m². Comme ce genre de fichier arrive régulièrement, vous allez **automatiser** le travail avec un modèle.

## Données

[⬇ Télécharger toutes les données (zip)](https://regislon.github.io/cfgeo_B4/formats-interfaces/exercices/ex10-modele-reprojection/donnees.zip)

- [`data.gpkg`](donnees/data.gpkg)
- [`map.geo.admin.ch_KML_20230522085715.kml`](donnees/map.geo.admin.ch_KML_20230522085715.kml)

## Le modeleur graphique, c'est quoi ?

Dans QGIS, chaque outil de la **boîte à outils de traitements** (*Reprojeter une couche*, *Tampon*, *Calculatrice de champ*…) est un **algorithme** : il prend une ou plusieurs couches en entrée, applique un traitement et produit une couche en sortie.

Un **modèle** enchaîne plusieurs algorithmes : la sortie du premier devient l'entrée du suivant. Le **modeleur graphique** permet de construire ce modèle **sans programmer**, en plaçant des boîtes sur un plan de travail et en les reliant. C'est le même principe que les outils ETL du chapitre 9 (FME, par exemple) : on décrit la chaîne une fois, puis on l'applique à autant de données que l'on veut.

Un modèle contient trois sortes de boîtes :

| Boîte | Rôle | Dans cet exercice |
|---|---|---|
| **Entrée** (jaune) | ce que l'utilisateur choisit au lancement : une couche, un nombre, un texte… | la couche à traiter |
| **Algorithme** (blanc) | un traitement de la boîte à outils | *Reprojeter une couche*, puis *Calculatrice de champ* |
| **Sortie** (vert) | le résultat que le modèle livre | la couche résultat, en MN95, avec la surface |

Le modèle de cet exercice :

```text
[Couche à traiter]          entrée : choisie au lancement
        │
        ▼
[Reprojeter une couche]     vers EPSG:2056 (MN95)
        │
        ▼
[Calculatrice de champ]     surface_mn95 = area($geometry)
        │
        ▼
[Couche résultat]           sortie : la couche livrée
```

Une fois enregistré (fichier `.model3`), le modèle apparaît dans la boîte à outils comme n'importe quel autre outil : on le lance en deux clics, on peut le partager avec un collègue, et il garde la **trace** des traitements appliqués.

## Consignes

Logiciel : QGIS 3.34 ou plus récent, en français.

Les **réponses** sont regroupées [à la fin de l'exercice](#reponses).

### Partie 1 – Explorer les données

1. Glissez-déposez `data.gpkg` dans QGIS. Clic droit sur la couche `terrain` › **Propriétés** › onglet **Information** : dans quel **système de coordonnées** (SCR) est-elle ?
2. Ouvrez sa table attributaire (clic droit › **Ouvrir la Table d'Attributs**). Quelle surface indique le champ `_area` ?
3. Glissez-déposez le fichier KML. Dans quel SCR est-il ? En quelles unités sont ses coordonnées ?
4. Les deux couches se superposent-elles ? Selon vous, la valeur de `_area` est-elle juste ?

### Partie 2 – Créer le modèle

#### 2.1 Ouvrir le modeleur

1. Menu **Traitement › Modeleur…** (raccourci Ctrl+Alt+G, ou Cmd+Alt+G sur Mac). Une fenêtre s'ouvre, avec un **plan de travail** vide au centre.
2. Dans le panneau **Propriétés du modèle** (à gauche), remplissez :
    - **Nom** : `Reprojeter et calculer la surface` ;
    - **Groupe** : `CFGéo B4`.

#### 2.2 Ajouter l'entrée

1. À gauche, ouvrez l'onglet **Entrées** : il liste les types d'entrées possibles.
2. Double-cliquez sur **Couche vecteur** (ou glissez-la sur le plan de travail).
3. Dans la fenêtre qui s'ouvre :
    - **Description** : `Couche à traiter` ;
    - **Type de géométrie** : **Polygone** ;
    - laissez **Obligatoire** coché.
4. Cliquez sur **OK** : une boîte jaune *Couche à traiter* apparaît.

#### 2.3 Ajouter la reprojection

1. À gauche, ouvrez l'onglet **Algorithmes**. Dans le champ de recherche, tapez `reprojeter`.
2. Double-cliquez sur **Reprojeter une couche** (groupe *Outils généraux pour les vecteurs*).
3. Dans la fenêtre de l'algorithme :
    - **Couche source** : `Couche à traiter`. À gauche de chaque paramètre, un petit bouton indique **d'où vient la valeur**. Ici, il doit être sur **Utilisation d'une entrée du modèle** : la couche n'est pas fixée, c'est celle que l'utilisateur choisira au lancement ;
    - **SCR cible** : cliquez sur l'icône du globe à droite et choisissez **EPSG:2056 – CH1903+ / LV95** ;
    - **Reprojeté** : laissez **vide**. C'est une étape intermédiaire : la couche reprojetée sert seulement à l'étape suivante.
4. Cliquez sur **OK** : une boîte *Reprojeter une couche* apparaît, reliée à l'entrée par une flèche.

#### 2.4 Ajouter le calcul de la surface

1. Dans l'onglet **Algorithmes**, cherchez `calculatrice` et double-cliquez sur **Calculatrice de champ** (groupe *Table vecteur*).
2. Dans la fenêtre de l'algorithme :
    - **Couche source** : cliquez sur le petit bouton à gauche, choisissez **Utilisation de la sortie d'un algorithme**, puis *« Reprojeté » de l'algorithme « Reprojeter une couche »* ;
    - **Nom du champ** : `surface_mn95` ;
    - **Type du champ résultat** : **Décimal (double)** ;
    - **Longueur du champ** : `12`, **Précision du champ** : `1` ;
    - **Formule** : `area($geometry)` ;
    - **Calculé** : tapez `Couche résultat`. Donner un nom à une sortie en fait une **sortie du modèle** : c'est la couche que le modèle livrera.
3. Cliquez sur **OK**. Le modèle est complet : quatre boîtes reliées par des flèches, de l'entrée jaune à la sortie verte.

!!! info "`area($geometry)` plutôt que `$area`"
    `area($geometry)` calcule la surface **à plat**, dans les unités du SCR de la couche : en mètres carrés pour une couche en MN95. `$area` dépend des réglages de mesure du projet (ellipsoïde) : son résultat peut changer d'un projet à l'autre. Pour un modèle, on veut un résultat qui ne dépend que des données.

#### 2.5 Enregistrer le modèle

1. Cliquez sur l'icône **Enregistrer le modèle** (disquette) ou Ctrl+S (Cmd+S). Gardez le dossier proposé par QGIS et nommez le fichier `reprojeter_surface.model3`.
2. Dans la fenêtre principale, ouvrez la **boîte à outils** (**Traitement › Boîte à outils**) : votre modèle est apparu sous **Modèles › CFGéo B4**.

!!! tip "Vous êtes bloqué ?"
    Téléchargez le modèle terminé : [⬇ reprojeter_surface.model3](secours/reprojeter_surface.model3). Dans le modeleur, ouvrez-le avec l'icône **Ouvrir le modèle** (dossier), puis continuez à la partie 3.

### Partie 3 – Appliquer le modèle

1. Dans le modeleur, cliquez sur **Exécuter le modèle** (triangle vert), ou F5. Une fenêtre comme celle de n'importe quel outil s'ouvre.
2. **Couche à traiter** : `terrain`. **Couche résultat** : laissez *[Créer une couche temporaire]*. Cliquez sur **Exécuter**.
3. Recommencez avec la couche du KML (couche *Drawing*). Vous pouvez aussi lancer le modèle depuis la boîte à outils, par un double-clic sur son nom.
4. Deux couches *Couche résultat* sont ajoutées à la carte. Ouvrez leurs tables attributaires.

### Partie 4 – Comparer

1. Notez les surfaces obtenues. Comparez la surface de `terrain` avant (`_area`) et après (`surface_mn95`) le modèle. Quel est le rapport entre les deux ?
2. D'où vient l'erreur de `_area` ?
3. Pourquoi le modèle **reprojette-t-il avant** de calculer la surface ? Que donnerait `area($geometry)` directement sur la couche du KML ?
4. Quel est l'intérêt d'un modèle, par rapport à faire les deux opérations à la main ?

---

## Réponses

!!! warning "Cherchez d'abord par vous-même"
    Cliquez sur une partie pour afficher ses réponses.

??? success "Partie 1 – Explorer les données"
    1. La couche `terrain` est en **EPSG:3857 – WGS 84 / Pseudo-Mercator**, le système des cartes web (Google Maps, OpenStreetMap). Ses coordonnées sont des « mètres » Mercator, de l'ordre de 821 000 et 5 817 800.
    2. `_area` vaut **14 851,5 m²**.
    3. Le KML est en **EPSG:4326 – WGS 84**, comme tout KML. Ses coordonnées sont des **degrés** décimaux de longitude et de latitude (`7.3756,46.2338…`).
    4. Oui, les deux couches se superposent exactement : c'est le **même terrain** : un quadrilatère d'environ 0,7 ha à Sion. La valeur de `_area` est **fausse** : elle est environ deux fois trop grande, comme le montre l'outil **Mesurer une aire** de QGIS.

??? success "Partie 2 – Le modèle"
    Le modèle contient quatre boîtes : l'entrée **Couche à traiter**, les algorithmes **Reprojeter une couche** (vers EPSG:2056) et **Calculatrice de champ** (`surface_mn95 = area($geometry)`), et la sortie **Couche résultat**. Le fichier [`reprojeter_surface.model3`](secours/reprojeter_surface.model3) contient la solution.

??? success "Partie 3 – Les résultats"
    | Couche | SCR d'origine | Surface d'origine | `surface_mn95` |
    |---|---|---|---|
    | `terrain` (`data.gpkg`) | EPSG:3857 | `_area` = 14 851,5 m² | **7 109,4 m²** |
    | *Drawing* (KML) | EPSG:4326 | aucune | **7 109,4 m²** |

    Les deux fichiers donnent exactement la même surface une fois en MN95 : c'est bien le même terrain, d'environ **0,71 ha**.

??? success "Partie 4 – Comparer"
    1. `_area` est **2,09 fois** trop grand : 14 851,5 / 7 109,4 = 2,09.
    2. `_area` a été calculé **à plat dans la Pseudo-Mercator**. Cette projection conserve les angles, mais **agrandit les surfaces** quand on s'éloigne de l'équateur : les longueurs sont multipliées par 1 / cos(latitude), et les surfaces par 1 / cos²(latitude). À Sion (46,2° N), le facteur vaut 1 / cos²(46,2°) ≈ **2,09** : exactement l'écart observé. La Pseudo-Mercator est faite pour afficher des cartes web, pas pour mesurer.
    3. Les unités du résultat sont celles du SCR de la couche. Sur le KML, en degrés, `area($geometry)` donnerait environ **0,00000083 « degré carré »** : une valeur sans signification, car un degré de longitude et un degré de latitude n'ont pas la même longueur. En MN95, une projection conçue pour la Suisse, les coordonnées sont en mètres et les déformations sont faibles : la surface à plat est juste à mieux que 0,1 % près. D'où l'ordre : **d'abord reprojeter, ensuite mesurer**.
    4. Le modèle est **réutilisable** : la prochaine couche se traite en deux clics, sans risque d'oublier la reprojection ou de se tromper de formule. Il est **partageable** (un fichier `.model3`) et **documente** la chaîne de traitements. On peut aussi le lancer **par lot** sur des dizaines de couches (clic droit sur le modèle dans la boîte à outils › **Exécuter comme processus de lot…**). C'est le principe d'un outil ETL : on décrit la transformation une fois, puis on l'applique à toutes les données.
