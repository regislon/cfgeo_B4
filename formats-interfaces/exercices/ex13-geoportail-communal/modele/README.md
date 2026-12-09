# Géoportail de ma commune

Mini géoportail réalisé dans le cadre du cours **CFGéo B4c « Formats, interfaces »**.
Il est publié par **GitHub Pages** : l'adresse du site figure dans *Settings › Pages*.

## Organisation du dépôt

```text
index.html                      ← la page web (fournie, ne pas modifier)
app/                            ← le programme de la carte (fourni, ne pas modifier)
geoportail.json                 ← VOS réglages : titre, auteur, couleurs, couches WMTS
vecteur/
    limite_commune.geojson      ← limite de la commune (polygone)
    batiments.geojson           ← bâtiments, avec l'attribut « hauteur » (m)
    points_interet.geojson      ← vos points dessinés à la main
raster/
    carte_nationale.tif         ← extrait de la carte nationale (GeoTIFF)
```

L'application cherche chaque fichier **à cet endroit et sous ce nom exact**.
Le panneau « Fichiers du géoportail », à gauche de la carte, indique pour chacun
s'il a été trouvé (✅), s'il pose un problème (⚠️) ou s'il manque (❌).

## Sources des données

- Carte nationale, fonds de plan et orthophotos : © swisstopo
- Hauteurs des bâtiments : calculées à partir de swissSURFACE3D Raster et swissALTI3D (© swisstopo)
- Limite communale et bâtiments : © contributeurs OpenStreetMap (ODbL)
