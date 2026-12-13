# Lire et modifier un fichier KML

Chapitre : [5. XML et JSON](../../05-xml-json/README.md)

**Objectif** : Lire la structure XML d'un fichier KML et la modifier à la main.

## Données

[⬇ Télécharger toutes les données (zip)](https://regislon.github.io/cfgeo_B4/formats-interfaces/exercices/ex06-kml/donnees.zip)

- [`Neuch.kml`](donnees/Neuch.kml)
- [`Chaumont.kml`](donnees/Chaumont.kml)
- [`ExoPoint.kml`](donnees/ExoPoint.kml)
- [`funi_chaumont.jpg`](donnees/funi_chaumont.jpg)

## Consignes

Logiciels : un éditeur de texte (VS Code, Notepad++) et **[Google Earth sur le web](https://earth.google.com/web/)**, dans Chrome, Edge ou Firefox. Pas besoin d'installer Google Earth ni d'avoir un compte Google. Si vous avez Google Earth Pro installé, vous pouvez aussi l'utiliser.

Les **réponses** sont regroupées [à la fin de l'exercice](#reponses).

!!! tip "Ouvrir un fichier KML dans Google Earth sur le web"
    1. Ouvrez [earth.google.com/web](https://earth.google.com/web/) et fermez les éventuelles fenêtres d'accueil.
    2. Menu **Fichier › Ouvrir un fichier KML local** (en anglais : **File › Open local KML file**), puis choisissez votre fichier.
    3. Les objets du fichier sont listés dans le panneau de gauche et la vue se place dessus. **Si vous ne voyez rien** (globe entier, ou mauvais endroit), **double-cliquez** sur l'objet dans le panneau de gauche : la vue s'y rend. La ligne de `Neuch.kml` n'a pas de nom : elle apparaît comme **Chemin sans titre** (*Untitled path*).

    Prenez bien **Ouvrir un fichier KML local**, et pas **Importer un fichier** (*Import file*) : l'import crée un projet enregistré dans votre Google Drive, demande un compte Google et refuse certains fichiers KML.

    **Après chaque modification** dans l'éditeur de texte : enregistrez le fichier, puis refaites **Fichier › Ouvrir un fichier KML local**. Google Earth remplace alors l'ancienne version par la nouvelle. Il ne relit pas le fichier tout seul.

    Le fichier reste sur votre ordinateur : il n'est pas envoyé dans votre Google Drive.

1. Ouvrez `Neuch.kml` dans l'éditeur. Quelle primitive géométrique est utilisée ? Combien de points constituent cet objet ?
2. Ouvrez le fichier dans Google Earth. Quelle est la couleur de l'objet ?
3. Dans l'éditeur, passez la largeur du trait à 6, enregistrez et rouvrez le fichier dans Google Earth.
4. Modifiez la couleur du trait. Attention, KML code les couleurs en `aabbggrr` (alpha, bleu, vert, rouge). Faites quelques essais.
5. En gardant ces réglages, remplacez le tracé par celui contenu dans `Chaumont.kml`.
6. Quelle est l'altitude des points d'après le fichier KML ? Comparez avec l'altitude affichée dans Google Earth (en bas à droite, l'altitude du terrain sous le pointeur de la souris). Que signifie la valeur du fichier ?
7. Quel est le système de référence utilisé par ces fichiers ?
8. Dans `Chaumont.kml`, copiez la balise `<Placemark>` qui contient `<name>Funiculaire de Chaumont</name>` et collez-la dans `Neuch.kml`, à l'extérieur de la balise `<Placemark>` existante, juste avant `</Document>`. Quel est l'effet ? Dans le panneau de gauche, double-cliquez sur **Funiculaire de Chaumont** : où la vue vous emmène-t-elle ?
9. Optionnel : remplacez l'image du funiculaire par `funi_chaumont.jpg`, puis ajoutez un point en vous inspirant de `ExoPoint.kml`. Google Earth sur le web ne peut pas afficher une image de votre ordinateur : utilisez son adresse en ligne, `https://regislon.github.io/cfgeo_B4/formats-interfaces/exercices/ex06-kml/donnees/funi_chaumont.jpg`.

---

## Réponses

!!! warning "Cherchez d'abord par vous-même"
    Cliquez sur une question pour afficher sa réponse.

Le fichier [`Neuch_corrige.kml`](corrige/Neuch_corrige.kml) contient toutes les modifications des questions 3 à 9 : trait rouge de 6 pixels, tracé de Chaumont, point du funiculaire avec la photo en ligne, et un point ajouté à la gare de Neuchâtel. Ouvrez-le dans Google Earth pour comparer avec votre version.

??? success "1. La primitive et le nombre de points"
    L'objet est une **`LineString`** (une ligne). La balise `<coordinates>` contient **9 points**, séparés par des espaces, au format `longitude,latitude,altitude`.

    Les deux derniers points sont identiques (`6.968193,47.035094`) : la ligne n'a en réalité que 8 sommets distincts. C'est un doublon sans effet visible, fréquent dans les fichiers exportés.

??? success "2. La couleur de l'objet"
    Le trait apparaît **blanc**, alors que le style annonce autre chose.

    Le style contient `<color>ttff00ee</color>`. Ce code est **invalide** : une couleur KML est faite de 8 chiffres **hexadécimaux** (0 à 9 et a à f), et `t` n'en est pas un. Google Earth ignore la valeur et applique sa couleur par défaut, le blanc.

    Le nom du style, `SMExport_3_ff0000e6_fffefefe`, garde la trace de la couleur d'origine : `ff0000e6`, un rouge opaque.

    Le trait est aussi très **épais** : `<width>15</width>`.

??? success "3. La largeur du trait"
    Dans `<LineStyle>`, remplacez `<width>15</width>` par `<width>6</width>`. Après avoir rouvert le fichier, le trait est nettement plus fin.

??? success "4. La couleur du trait"
    Le code `aabbggrr` se lit par paires de chiffres hexadécimaux, de `00` (rien) à `ff` (le maximum) : **a**lpha (opacité), **b**leu, **v**ert (**g**reen), **r**ouge. L'ordre est l'inverse de celui du web (`#rrggbb`).

    | Code KML | Couleur |
    |---|---|
    | `ff0000ff` | rouge opaque |
    | `ff00ff00` | vert opaque |
    | `ffff0000` | bleu opaque |
    | `ff00ffff` | jaune (rouge + vert) |
    | `7f0000ff` | rouge semi-transparent (`7f` ≈ 50 %) |

    Le piège classique : `ffff0000` donne du **bleu**, pas du rouge.

??? success "5. Remplacer le tracé"
    Dans `Chaumont.kml`, copiez le contenu de la balise `<coordinates>` de la `LineString` (pas celle du `Point`), et collez-le à la place des coordonnées de `Neuch.kml`. Le style de `Neuch.kml` (largeur, couleur) est conservé.

    Le nouveau tracé compte **573 points** : il monte en lacets de Neuchâtel, au bord du lac, jusqu'à Chaumont. Il est bien plus détaillé que celui de `Neuch.kml`, qui n'avait que 9 points.

??? success "6. L'altitude"
    Dans les deux fichiers, toutes les altitudes valent **0** (`…,0.000000`). Dans Google Earth, le terrain sous le tracé monte pourtant d'environ **430 m** au bord du lac à environ **1090 m** à Chaumont.

    Le 0 ne veut pas dire « au niveau de la mer ». La balise `<altitudeMode>` est absente : KML applique alors le mode par défaut, **`clampToGround`** (plaqué au sol), et l'altitude du fichier est **ignorée**. La ligne suit le relief du modèle de terrain de Google Earth, aidée par `<tessellate>1</tessellate>`, qui la découpe pour épouser le sol.

    Avec `<altitudeMode>absolute</altitudeMode>`, la ligne serait placée à 0 m au-dessus du niveau de la mer, donc sous le terrain.

??? success "7. Le système de référence"
    Les coordonnées sont des **longitudes et latitudes en degrés décimaux**, dans le système **WGS84** (EPSG:4326), dans l'ordre **longitude, latitude, altitude**. Les fichiers ne le précisent nulle part : la norme KML **impose** le WGS84, il n'y a pas d'autre choix possible.

??? success "8. Le point du funiculaire"
    Un deuxième objet apparaît : un **point** nommé « Funiculaire de Chaumont », à la station supérieure du funiculaire (environ 1088 m). En cliquant dessus, une bulle affiche sa **description**. Cette description est du **HTML** (`<br />`, `<img>`), placé tel quel dans le KML.

    Trois défauts sont visibles :

    - **L'image est cassée** : l'adresse de l'image, sur le site des TransN, n'existe plus (erreur 404). Un KML qui pointe vers des ressources externes dépend de leur disponibilité.
    - **Le symbole est celui par défaut** : le point utilise le style `#msn_icon11_copy1`, qui n'est défini dans aucun des deux fichiers.
    - **La vue part au mauvais endroit** : un double-clic emmène dans le Jura, sur la commune de **Mervelier**, à une cinquantaine de kilomètres du funiculaire. La balise `<LookAt>` du point, qui définit le point de vue de la caméra, contient d'autres coordonnées (`7.500092`, `47.350141`) que le point lui-même (`6.957479`, `47.026792`). Le KML mélange donc la **donnée** (le point) et sa **présentation** (le style, la vue).

??? success "9. L'image et le nouveau point (optionnel)"
    Pour l'image, remplacez l'adresse dans `src="…"` :

    ```xml
    <img width="200" height="266" src="https://regislon.github.io/cfgeo_B4/formats-interfaces/exercices/ex06-kml/donnees/funi_chaumont.jpg" />
    ```

    Pour un nouveau point, copiez le `<Placemark>` de `ExoPoint.kml` dans `Neuch.kml`, juste avant `</Document>`. Il place un point au Chasseral (`7.06034,47.13306,1650`). Changez le `<name>`, la `<description>` et les `<coordinates>`, sans oublier l'ordre **longitude, latitude**. Des coordonnées inversées placent le point en Somalie.

    Dans le fichier corrigé, le point est à la gare de Neuchâtel :

    ```xml
    <Placemark>
      <name>Gare de Neuchâtel</name>
      <description>Point ajouté à la main</description>
      <Point>
        <altitudeMode>clampToGround</altitudeMode>
        <coordinates>6.93546,46.99622,0</coordinates>
      </Point>
    </Placemark>
    ```

    Ce point est aussi en mode `clampToGround` : l'altitude de 1650 m est ignorée, et le point est posé sur le terrain (environ 1600 m à cet endroit). Le style de `ExoPoint.kml` a la même couleur invalide que `Neuch.kml`.
