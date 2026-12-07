# Formats d'images et compression

Chapitre : [2. Données raster](../../02-raster/README.md)

**Objectif** : Constater l'effet du format et de l'algorithme de compression sur la taille et la qualité d'une image.

## Données

[⬇ Télécharger toutes les données (zip)](https://regislon.github.io/cfgeo_B4/formats-interfaces/exercices/ex01-images-compression/donnees.zip)

- [`IMG_2087.jpg`](donnees/IMG_2087.jpg)
- [`IMG_0390.jpg`](donnees/IMG_0390.jpg)

## Consignes

Logiciel : [Photopea](https://www.photopea.com/) (gratuit, en ligne, rien à installer). Les images restent dans votre navigateur et ne sont envoyées sur aucun serveur.

[▶ Ouvrir `IMG_2087.jpg` dans Photopea](https://www.photopea.com/#%7B%22files%22%3A%5B%22https%3A%2F%2Fregislon.github.io%2Fcfgeo_B4%2Fformats-interfaces%2Fexercices%2Fex01-images-compression%2Fdonnees%2FIMG_2087.jpg%22%5D%7D){target=_blank} · [▶ Ouvrir `IMG_0390.jpg` dans Photopea](https://www.photopea.com/#%7B%22files%22%3A%5B%22https%3A%2F%2Fregislon.github.io%2Fcfgeo_B4%2Fformats-interfaces%2Fexercices%2Fex01-images-compression%2Fdonnees%2FIMG_0390.jpg%22%5D%7D){target=_blank}

!!! tip "Repères dans Photopea"
    - À l'ouverture, refusez les cookies non essentiels (« Do not consent »).
    - L'interface est en anglais ; *More › Language* permet de passer en français.
    - **Exporter** : *File › Export as* (*Fichier › Exporter sous*). La fenêtre d'export affiche la **taille exacte du fichier** en bas à droite de l'aperçu, avant même d'enregistrer.
    - **Réduire les couleurs** : *Image › Reduce Colors…* (*Image › Réduire les couleurs…*).
    - **Annuler** : `Ctrl+Z` (`Cmd+Z` sur Mac).

Alternative installée : [XnView MP](https://www.xnview.com/fr/xnviewmp/) (gratuit) ou GIMP.

1. Ouvrez `IMG_2087.jpg` et consultez ses dimensions et son mode de couleur (*Image › Mode*). Combien de couleurs cette image peut-elle utiliser ?
2. *(Facultatif, XnView MP uniquement)* Identifiez le nombre de couleurs réellement utilisées (*Image › Compter les couleurs utilisées*).
3. Réduisez l'image à 256 couleurs (*Image › Reduce Colors…*, palette adaptative). Décrivez l'effet de cette opération, notamment sur les nuages. Annulez.
4. Exportez l'image en JPEG avec une qualité de 80, puis de 20. Comparez la taille des fichiers et la qualité de l'image.
5. Faites la même analyse avec le format **WebP** (qualité 80, puis 20). À qualité égale, lequel des deux formats donne le plus petit fichier ?
6. Enregistrez l'image en JPEG qualité 20 sous `IMG_2087_20.jpg`. Ouvrez ce fichier et réenregistrez-le en qualité 100. Quel est l'effet sur la taille et sur l'image ? Expliquez.
7. Ouvrez `IMG_0390.jpg` et exportez-la au format **TGA** (*File › Export as › More › TGA*). Notez la taille du fichier et calculez le taux de compression par rapport à l'image brute (largeur × hauteur × 3 octets).
8. Réduisez l'image à 256 couleurs, exportez-la à nouveau en TGA et calculez le nouveau taux de compression. Expliquez la différence.
