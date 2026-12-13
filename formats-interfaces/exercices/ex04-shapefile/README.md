# Du fichier de base de données au shapefile

Chapitre : [3. Données vectorielles](../../03-vecteur/README.md)

**Objectif** : Mettre en évidence ce qui se perd lors du passage d'une base de données spatiale à un shapefile.

## Données

[⬇ Télécharger toutes les données (zip)](https://regislon.github.io/cfgeo_B4/formats-interfaces/exercices/ex04-shapefile/donnees.zip)

- [`Ex4.mdb`](donnees/Ex4.mdb)

!!! warning "Un fichier `.mdb` peut être difficile à ouvrir"
    `Ex4.mdb` est une **Personal Geodatabase** d'Esri : une base Microsoft Access dans laquelle ArcGIS stockait ses données géographiques. Ce format ancien n'est lu qu'à travers les pilotes Microsoft Access, qui n'existent que sous Windows.

    - **Sur Mac** (et sous Linux), QGIS ne peut en général **pas** ouvrir ce fichier.
    - **Sous Windows**, cela dépend de la version et des pilotes Access installés : avec certaines versions, QGIS ne l'ouvre pas non plus.

    Si le fichier ne s'ouvre pas chez vous, utilisez FME ou un poste Windows, ou faites l'exercice avec un camarade.

## Consignes

Logiciel : FME, ou QGIS / `ogr2ogr` (lecture `.mdb` selon la plateforme).

1. Ouvrez la classe d'objets « Polygone » de la base `Ex4.mdb`. Selon la classification vue au cours, quel type de stockage a-t-on ici ?
2. Quels types d'objets sont présents ?
3. Convertissez les données en shapefile.
4. Ouvrez le fichier `.dbf` avec un tableur. Quels sont les attributs des objets ?
5. Comment le système de coordonnées est-il décrit dans le shapefile ?
6. Chargez les deux jeux de données (mdb et shp) et comparez les sommets (vertex). Que constatez-vous ?
7. Déduisez-en une caractéristique du format shapefile.
