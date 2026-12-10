/*
 * Géoportail communal – application générique (fournie, ne pas modifier)
 *
 * L'application lit des fichiers au nom FIXE, à côté de index.html :
 *
 *   geoportail.json                 réglages (titre, auteur, couleurs, couches WMTS)
 *   vecteur/limite_commune.geojson  polygone de la commune
 *   vecteur/batiments.geojson       emprises des bâtiments (attribut « hauteur » en mètres)
 *   vecteur/points_interet.geojson  points dessinés à la main (attributs « nom », « description », « photo »)
 *   raster/carte_nationale.tif      extrait GeoTIFF de la carte nationale
 *
 * Chaque fichier est facultatif : s'il manque, la couche est simplement absente et
 * le panneau « Fichiers du géoportail » explique ce qui ne va pas.
 *
 * Bibliothèques : MapLibre GL JS (carte 2D/3D), geotiff.js (lecture GeoTIFF), proj4 (reprojection).
 */
(() => {
  'use strict';

  // ---------------------------------------------------------------------------
  // Constantes
  // ---------------------------------------------------------------------------
  const FICHIERS = {
    config: 'geoportail.json',
    limite: 'vecteur/limite_commune.geojson',
    batiments: 'vecteur/batiments.geojson',
    points: 'vecteur/points_interet.geojson',
    carte: 'raster/carte_nationale.tif',
  };

  const FONDS = {
    gris: {
      nom: 'Carte nationale grise (swisstopo)',
      url: 'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-grau/default/current/3857/{z}/{x}/{y}.jpeg',
    },
    couleur: {
      nom: 'Carte nationale couleur (swisstopo)',
      url: 'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-farbe/default/current/3857/{z}/{x}/{y}.jpeg',
    },
    aucun: { nom: 'Aucun fond de plan', url: null },
  };

  // Modèle numérique de terrain mondial (tuiles « Terrarium », AWS Open Data)
  const MNT_TUILES = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';

  const HAUTEUR_PAR_DEFAUT = 6; // m, pour un bâtiment sans hauteur connue
  const TAILLE_MAX_IMAGE = 4096; // px, limite de texture sûre pour WebGL

  // Systèmes de coordonnées reconnus
  proj4.defs('EPSG:2056', '+proj=somerc +lat_0=46.9524055555556 +lon_0=7.43958333333333 +k_0=1 +x_0=2600000 +y_0=1200000 +ellps=bessel +towgs84=674.374,15.056,405.346,0,0,0,0 +units=m +no_defs');
  proj4.defs('EPSG:21781', '+proj=somerc +lat_0=46.9524055555556 +lon_0=7.43958333333333 +k_0=1 +x_0=600000 +y_0=200000 +ellps=bessel +towgs84=674.374,15.056,405.346,0,0,0,0 +units=m +no_defs');
  const NOMS_SCR = {
    'EPSG:4326': 'WGS84 (EPSG:4326)',
    'EPSG:2056': 'MN95 (EPSG:2056)',
    'EPSG:21781': 'MN03 (EPSG:21781)',
    'EPSG:3857': 'Web Mercator (EPSG:3857)',
  };

  // ---------------------------------------------------------------------------
  // Panneau de contrôle des fichiers
  // ---------------------------------------------------------------------------
  const listeControle = document.getElementById('controle');
  const lignesControle = {};

  function controle(cle, etat, titre, detail) {
    let li = lignesControle[cle];
    if (!li) {
      li = document.createElement('li');
      listeControle.appendChild(li);
      lignesControle[cle] = li;
    }
    li.className = etat;
    li.innerHTML = titre + (detail ? `<span class="detail">${detail}</span>` : '');
  }

  function bandeauErreur(titre, texte) {
    const div = document.createElement('div');
    div.className = 'bandeau-erreur';
    div.innerHTML = `<strong>${titre}</strong><pre>${echapper(texte)}</pre>`;
    document.getElementById('carte').appendChild(div);
  }

  function echapper(texte) {
    return String(texte).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  // ---------------------------------------------------------------------------
  // Chargement des fichiers
  // ---------------------------------------------------------------------------

  /** Télécharge un fichier sans cache (on veut toujours la dernière version déposée). */
  async function telecharger(chemin, type) {
    const reponse = await fetch(chemin, { cache: 'no-store' });
    if (!reponse.ok) return null;
    return type === 'binaire' ? reponse.arrayBuffer() : reponse.text();
  }

  /** Cherche des variantes fréquentes d'un nom de fichier mal orthographié. */
  async function chercherVariante(chemin) {
    const [dossier, nom] = chemin.split('/');
    const base = nom.replace(/\.[^.]+$/, '');
    const ext = nom.slice(base.length);
    const essais = new Set([
      `${chemin}${ext}`, // extension doublée (Windows masque les extensions)
      `${chemin}.json`,
      `${dossier}/${base}.json`,
      `${dossier}/export${ext}`, // nom par défaut d'overpass turbo
      `${dossier}/map${ext}`, // nom par défaut de geojson.io
      `${dossier}/${base.toUpperCase()}${ext}`,
      `${dossier}/${base[0].toUpperCase()}${base.slice(1)}${ext}`,
      `${dossier[0].toUpperCase()}${dossier.slice(1)}/${nom}`,
      nom, // déposé à la racine au lieu du dossier
    ]);
    for (const essai of essais) {
      const r = await fetch(essai, { method: 'HEAD', cache: 'no-store' }).catch(() => null);
      if (r && r.ok) return essai;
    }
    return null;
  }

  async function messageAbsent(chemin) {
    const variante = await chercherVariante(chemin);
    if (variante) {
      return `Trouvé sous le nom <code>${variante}</code> : renommez-le exactement <code>${chemin}</code> (minuscules, sans espace, bonne extension).`;
    }
    return `Fichier introuvable. Vérifiez le dossier et le nom exact (les majuscules comptent).`;
  }

  /** Lit un JSON et, en cas d'erreur de syntaxe, indique la ligne fautive. */
  function lireJSON(texte) {
    try {
      return { donnees: JSON.parse(texte) };
    } catch (e) {
      const m = /position (\d+)/.exec(e.message);
      let ligne = '';
      if (m) {
        const pos = Number(m[1]);
        const n = texte.slice(0, pos).split('\n').length;
        const lignes = texte.split('\n');
        ligne = `L’erreur se trouve à la ligne ${n} ou juste avant :\n` +
          (n > 1 ? `  ${n - 1} | ${lignes[n - 2]}\n` : '') +
          `  ${n} | ${lignes[n - 1] || ''}\n\n`;
      }
      return {
        erreur: `${ligne}Message du navigateur : ${e.message}\n\nCauses fréquentes : virgule en trop après le dernier élément, ` +
          `virgule manquante entre deux éléments, guillemets “typographiques” au lieu de "droits".`,
      };
    }
  }

  // ---------------------------------------------------------------------------
  // Systèmes de coordonnées des GeoJSON
  // ---------------------------------------------------------------------------
  function premiereCoordonnee(geometrie) {
    let c = geometrie && geometrie.coordinates;
    while (Array.isArray(c) && Array.isArray(c[0])) c = c[0];
    return Array.isArray(c) ? c : null;
  }

  function deviserSCR(geojson) {
    const nom = geojson.crs && geojson.crs.properties && geojson.crs.properties.name;
    if (nom) {
      if (/2056/.test(nom)) return 'EPSG:2056';
      if (/21781/.test(nom)) return 'EPSG:21781';
      if (/3857|900913/.test(nom)) return 'EPSG:3857';
      if (/4326|CRS84/.test(nom)) return 'EPSG:4326';
    }
    const f = (geojson.features || []).find((x) => x && x.geometry);
    const c = f && premiereCoordonnee(f.geometry);
    if (!c) return 'EPSG:4326';
    const [x, y] = c;
    if (x > 2.4e6 && x < 2.9e6 && y > 1.0e6 && y < 1.4e6) return 'EPSG:2056';
    if (x > 4.0e5 && x < 9.0e5 && y > 0 && y < 4.0e5) return 'EPSG:21781';
    if (Math.abs(x) > 180 || Math.abs(y) > 90) return 'EPSG:3857';
    return 'EPSG:4326';
  }

  function reprojeterCoordonnees(c, transformer) {
    if (typeof c[0] === 'number') return transformer.forward([c[0], c[1]]);
    return c.map((x) => reprojeterCoordonnees(x, transformer));
  }

  /**
   * Prépare un GeoJSON : vérifie la structure, ne garde que les géométries attendues
   * et reprojette en WGS84 si nécessaire. Retourne { geojson, remarques }.
   */
  function preparerGeoJSON(brut, typesAttendus) {
    const remarques = [];
    let geojson = brut;
    if (geojson.type === 'Feature') geojson = { type: 'FeatureCollection', features: [geojson] };
    if (geojson.type !== 'FeatureCollection' || !Array.isArray(geojson.features)) {
      throw new Error('Ce n’est pas un GeoJSON valide (il manque "type": "FeatureCollection" et "features").');
    }

    const scr = deviserSCR(geojson);
    if (scr !== 'EPSG:4326') {
      const t = proj4(scr, 'EPSG:4326');
      geojson.features.forEach((f) => {
        if (f.geometry) f.geometry.coordinates = reprojeterCoordonnees(f.geometry.coordinates, t);
      });
      remarques.push(`Coordonnées en ${NOMS_SCR[scr]}, reprojetées à la volée. Un GeoJSON devrait être en WGS84 (EPSG:4326) : réexportez-le avec ce SCR.`);
    }
    delete geojson.crs;

    const total = geojson.features.length;
    geojson.features = geojson.features.filter((f) => f && f.geometry && typesAttendus.includes(f.geometry.type));
    const ignores = total - geojson.features.length;
    if (ignores > 0) remarques.push(`${ignores} objet(s) d’un autre type de géométrie ignoré(s) (attendu : ${typesAttendus.join(' ou ')}).`);

    return { geojson, remarques };
  }

  function emprise(geojson) {
    const b = [Infinity, Infinity, -Infinity, -Infinity];
    const parcourir = (c) => {
      if (typeof c[0] === 'number') {
        b[0] = Math.min(b[0], c[0]); b[1] = Math.min(b[1], c[1]);
        b[2] = Math.max(b[2], c[0]); b[3] = Math.max(b[3], c[1]);
      } else c.forEach(parcourir);
    };
    geojson.features.forEach((f) => parcourir(f.geometry.coordinates));
    return b[0] === Infinity ? null : [[b[0], b[1]], [b[2], b[3]]];
  }

  // ---------------------------------------------------------------------------
  // Hauteur des bâtiments
  // ---------------------------------------------------------------------------
  function nombre(v) {
    if (v === null || v === undefined || v === '') return null;
    const n = Number(String(v).replace(',', '.').replace(/\s*m$/, ''));
    return Number.isFinite(n) ? n : null;
  }

  /** Ajoute à chaque bâtiment la propriété interne _h (hauteur affichée, en m). */
  function calculerHauteurs(geojson) {
    const stats = { attribut: 0, etages: 0, defaut: 0, negatif: 0 };
    geojson.features.forEach((f) => {
      const p = f.properties || (f.properties = {});
      let h = nombre(p.hauteur ?? p.Hauteur ?? p.HAUTEUR ?? p.height ?? p.hauteur_m);
      if (h !== null) {
        stats.attribut += 1;
        if (h < 2) { stats.negatif += 1; h = 2; }
      } else {
        const etages = nombre(p['building:levels']);
        if (etages !== null) { h = etages * 3 + 2; stats.etages += 1; }
        else { h = HAUTEUR_PAR_DEFAUT; stats.defaut += 1; }
      }
      p._h = Math.min(h, 200);
    });
    return stats;
  }

  // ---------------------------------------------------------------------------
  // Lecture du GeoTIFF
  // ---------------------------------------------------------------------------
  async function lireGeoTIFF(buffer) {
    const tiff = await GeoTIFF.fromArrayBuffer(buffer);
    const image = await tiff.getImage();
    const remarques = [];

    // Système de coordonnées
    const cles = image.getGeoKeys ? image.getGeoKeys() : image.geoKeys;
    if (!cles || (!cles.ProjectedCSTypeGeoKey && !cles.GeographicTypeGeoKey)) {
      throw new Error('Image sans géoréférencement (pas un GeoTIFF ?). Exportez depuis QGIS au format GeoTIFF.');
    }
    const code = cles.ProjectedCSTypeGeoKey || cles.GeographicTypeGeoKey;
    const scr = `EPSG:${code}`;
    if (!proj4.defs(scr)) throw new Error(`Système de coordonnées ${scr} non pris en charge. Utilisez MN95 (EPSG:2056).`);

    // Emprise → 4 coins en WGS84 (haut-gauche, haut-droit, bas-droit, bas-gauche)
    const [xmin, ymin, xmax, ymax] = image.getBoundingBox();
    const t = proj4(scr, 'EPSG:4326');
    const coins = [[xmin, ymax], [xmax, ymax], [xmax, ymin], [xmin, ymin]].map((c) => t.forward(c));

    // Taille : on réduit si l'image dépasse la limite de texture
    const largeur = image.getWidth();
    const hauteur = image.getHeight();
    const facteur = Math.max(1, Math.max(largeur, hauteur) / TAILLE_MAX_IMAGE);
    const w = Math.round(largeur / facteur);
    const h = Math.round(hauteur / facteur);
    if (facteur > 1) remarques.push(`Image de ${largeur} × ${hauteur} px réduite à ${w} × ${h} px pour l’affichage.`);

    const bandes = await image.readRasters({ width: w, height: h, resampleMethod: 'nearest' });
    const fd = image.fileDirectory;
    const nodata = image.getGDALNoData();
    const nb = bandes.length;
    const rgba = new Uint8ClampedArray(w * h * 4);

    if (fd.PhotometricInterpretation === 3 && fd.ColorMap) {
      // Image à palette (cas de la carte nationale swisstopo)
      const cm = fd.ColorMap;
      const n = cm.length / 3;
      const alpha = nb > 1 ? bandes[1] : null;
      for (let i = 0; i < w * h; i++) {
        const v = bandes[0][i];
        rgba[i * 4] = cm[v] >> 8;
        rgba[i * 4 + 1] = cm[n + v] >> 8;
        rgba[i * 4 + 2] = cm[2 * n + v] >> 8;
        rgba[i * 4 + 3] = (alpha ? alpha[i] : 255) * (v === nodata ? 0 : 1);
      }
      remarques.push(`Image à palette (${n} couleurs)${alpha ? ' avec bande alpha' : ''}.`);
    } else if (nb >= 3) {
      // Image RVB ou RVBA
      const max = bandes[0] instanceof Uint16Array ? 257 : 1;
      for (let i = 0; i < w * h; i++) {
        const r = bandes[0][i], g = bandes[1][i], b = bandes[2][i];
        rgba[i * 4] = r / max; rgba[i * 4 + 1] = g / max; rgba[i * 4 + 2] = b / max;
        const vide = nodata !== null && r === nodata && g === nodata && b === nodata;
        rgba[i * 4 + 3] = vide ? 0 : (nb >= 4 ? bandes[3][i] / max : 255);
      }
      remarques.push(`Image ${nb >= 4 ? 'RVBA' : 'RVB'} (${nb} bandes).`);
    } else {
      // Une seule bande (ex. un MNT) : niveaux de gris étirés entre min et max
      const b0 = bandes[0];
      const alpha = nb > 1 ? bandes[1] : null;
      let min = Infinity, max = -Infinity;
      for (let i = 0; i < b0.length; i++) {
        const v = b0[i];
        if (v === nodata || !Number.isFinite(v)) continue;
        if (v < min) min = v; if (v > max) max = v;
      }
      const etendue = max - min || 1;
      for (let i = 0; i < b0.length; i++) {
        const v = b0[i];
        const g = ((v - min) / etendue) * 255;
        rgba[i * 4] = g; rgba[i * 4 + 1] = g; rgba[i * 4 + 2] = g;
        rgba[i * 4 + 3] = (v === nodata || !Number.isFinite(v)) ? 0 : (alpha ? alpha[i] : 255);
      }
      remarques.push(`Image à une bande, affichée en niveaux de gris (valeurs de ${min.toFixed(1)} à ${max.toFixed(1)}).`);
    }

    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    canvas.getContext('2d').putImageData(new ImageData(rgba, w, h), 0, 0);
    const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/png'));

    // Interrogation d'un pixel : coordonnées géographiques → colonne/ligne de l'image
    const inverse = proj4('EPSG:4326', scr);
    const taillePixel = (xmax - xmin) / w;
    const interroger = (lngLat) => {
      const [x, y] = inverse.forward([lngLat.lng, lngLat.lat]);
      const col = Math.floor((x - xmin) / taillePixel);
      const lig = Math.floor((ymax - y) / ((ymax - ymin) / h));
      if (col < 0 || lig < 0 || col >= w || lig >= h) return null;
      const i = lig * w + col;
      if (rgba[i * 4 + 3] === 0) return null; // pixel transparent (hors commune)
      // Indices dans l'image d'origine (et non dans l'image réduite pour l'affichage)
      const colOrigine = Math.min(largeur - 1, Math.floor((x - xmin) / ((xmax - xmin) / largeur)));
      const ligOrigine = Math.min(hauteur - 1, Math.floor((ymax - y) / ((ymax - ymin) / hauteur)));
      return {
        colonne: colOrigine + 1,
        ligne: ligOrigine + 1,
        valeurs: bandes.map((b) => b[i]),
        rvb: [rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]],
        palette: fd.PhotometricInterpretation === 3,
        taillePixel: (xmax - xmin) / largeur,
        unite: scr === 'EPSG:4326' ? '°' : 'm',
      };
    };

    return {
      url: URL.createObjectURL(blob),
      interroger,
      coins,
      remarques,
      resume: `${largeur} × ${hauteur} px, ${NOMS_SCR[scr] || scr}, ${(buffer.byteLength / 1e6).toFixed(1)} Mo`,
    };
  }

  // ---------------------------------------------------------------------------
  // Carte
  // ---------------------------------------------------------------------------
  const carte = new maplibregl.Map({
    container: 'carte',
    style: {
      version: 8,
      glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
      sources: {
        fond: { type: 'raster', tiles: [FONDS.gris.url], tileSize: 256, maxzoom: 19, attribution: '© swisstopo' },
        mnt: { type: 'raster-dem', tiles: [MNT_TUILES], tileSize: 256, maxzoom: 15, encoding: 'terrarium', attribution: 'Relief : Mapzen / AWS Terrain Tiles' },
        mnt_ombrage: { type: 'raster-dem', tiles: [MNT_TUILES], tileSize: 256, maxzoom: 15, encoding: 'terrarium' },
      },
      layers: [
        { id: 'fond-blanc', type: 'background', paint: { 'background-color': '#f2f2ef' } },
        { id: 'fond', type: 'raster', source: 'fond' },
      ],
    },
    center: [8.23, 46.8],
    zoom: 7.3,
    maxPitch: 80,
    attributionControl: { compact: true },
  });
  carte.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
  carte.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-right');

  const couches = []; // { id, nom, couleur, calques: [...], opacite: bool }
  let empriseCommune = null;
  let interrogerRaster = null; // fonction fournie par lireGeoTIFF
  let donneesOSM = false; // vrai si un fichier vient d'OpenStreetMap (attribution obligatoire)

  function estOSM(geojson) {
    return geojson.features.some((f) => {
      const p = f.properties || {};
      return /^(way|relation|node)\//.test(String(p.id || p['@id'] || ''));
    });
  }

  function ajouterCoucheListe(def) {
    couches.push(def);
    const li = document.createElement('li');
    const visible = def.visible !== false;
    li.innerHTML = `<label><input type="checkbox" ${visible ? 'checked' : ''}>
      <span class="pastille" style="background:${def.couleur}"></span>${echapper(def.nom)}</label>` +
      (def.opacite ? `<input type="range" min="0" max="100" value="${Math.round((def.valeurOpacite ?? 1) * 100)}" aria-label="Opacité">` : '');
    li.querySelector('input[type=checkbox]').addEventListener('change', (e) => {
      def.calques.forEach((id) => carte.setLayoutProperty(id, 'visibility', e.target.checked ? 'visible' : 'none'));
    });
    if (def.opacite) {
      li.querySelector('input[type=range]').addEventListener('input', (e) => {
        def.calques.forEach((id) => carte.setPaintProperty(id, def.proprieteOpacite, e.target.value / 100));
      });
    }
    // Ordre d'affichage du panneau : la couche du dessus en premier
    const ul = document.getElementById('couches');
    ul.insertBefore(li, ul.firstChild);
    if (!visible) def.calques.forEach((id) => carte.setLayoutProperty(id, 'visibility', 'none'));
  }

  function popup(e, titre, proprietes, cles) {
    const toutes = (cles || Object.keys(proprietes))
      .filter((k) => !k.startsWith('_') && proprietes[k] !== null && proprietes[k] !== undefined && proprietes[k] !== '' && k !== 'photo');
    const entete = `<p class="nature vecteur">VECTEUR · un objet, ${toutes.length} attribut(s)</p>`;
    const lignes = toutes
      .slice(0, 30)
      .map((k) => {
        let v = proprietes[k];
        if (typeof v === 'object') v = JSON.stringify(v);
        const lien = /^https?:\/\//.test(String(v));
        return `<tr><td>${echapper(k)}</td><td>${lien ? `<a href="${echapper(v)}" target="_blank" rel="noopener">lien</a>` : echapper(v)}</td></tr>`;
      }).join('');
    const photo = proprietes.photo && /^https?:\/\//.test(proprietes.photo)
      ? `<img src="${echapper(proprietes.photo)}" alt="">` : '';
    new maplibregl.Popup({ maxWidth: '300px' })
      .setLngLat(e.lngLat)
      .setHTML(`<div class="popup">${entete}<h3>${echapper(titre)}</h3><table>${lignes}</table>${photo}</div>`)
      .addTo(carte);
  }

  function curseurCliquable(calque) {
    carte.on('mouseenter', calque, () => { carte.getCanvas().style.cursor = 'pointer'; });
    carte.on('mouseleave', calque, () => { carte.getCanvas().style.cursor = ''; });
  }

  // --- Réglages ---------------------------------------------------------------
  async function chargerConfig() {
    const defaut = { titre: 'Géoportail communal', auteur: '', couleur_limite: '#d81b60', couleur_points: '#1565c0', couches_wmts: [] };
    const texte = await telecharger(FICHIERS.config).catch(() => null);
    if (texte === null) {
      controle('config', 'erreur', `<code>${FICHIERS.config}</code>`, await messageAbsent(FICHIERS.config));
      return defaut;
    }
    const { donnees, erreur } = lireJSON(texte);
    if (erreur) {
      controle('config', 'erreur', `<code>${FICHIERS.config}</code>`, 'Erreur de syntaxe JSON : voir le message sur la carte.');
      bandeauErreur(`Erreur dans ${FICHIERS.config}`, erreur);
      return defaut;
    }
    controle('config', 'ok', `<code>${FICHIERS.config}</code>`, 'Réglages lus.');
    return { ...defaut, ...donnees };
  }

  // --- Couches WMTS déclarées dans geoportail.json ------------------------------
  function ajouterWMTS(config) {
    const liste = Array.isArray(config.couches_wmts) ? config.couches_wmts : [];
    liste.forEach((c, i) => {
      const cle = `wmts${i}`;
      const nom = c.nom || `Couche WMTS ${i + 1}`;
      const url = String(c.url || '').trim();
      const titre = `WMTS : ${echapper(nom)}`;
      if (!/^https:\/\//.test(url)) {
        controle(cle, 'erreur', titre, 'L’adresse (<code>url</code>) doit commencer par <code>https://</code>.');
        return;
      }
      if (!url.includes('{z}') || !url.includes('{x}') || !url.includes('{y}')) {
        controle(cle, 'erreur', titre, 'L’adresse doit contenir <code>{z}</code>, <code>{x}</code> et <code>{y}</code> (modèle de tuiles WMTS).');
        return;
      }
      if (/\/(2056|21781)\//.test(url)) {
        controle(cle, 'erreur', titre, 'Cette adresse utilise la grille MN95 (2056). La carte web a besoin de la grille Web Mercator : remplacez <code>/2056/</code> par <code>/3857/</code>.');
        return;
      }
      const id = `wmts-${i}`;
      // Zoom maximal servi par la couche ; au-delà, MapLibre agrandit les tuiles de ce niveau.
      // Les cartes historiques (zeitreihen) de swisstopo s'arrêtent au niveau 18.
      const zoomMax = Number.isFinite(Number(c.zoom_max)) && c.zoom_max !== null && c.zoom_max !== ''
        ? Number(c.zoom_max) : (url.includes('ch.swisstopo.zeitreihen') ? 18 : 19);
      carte.addSource(id, { type: 'raster', tiles: [url], tileSize: 256, maxzoom: zoomMax, attribution: c.source || '© swisstopo' });
      carte.addLayer({ id, type: 'raster', source: id, paint: { 'raster-opacity': c.opacite ?? 1 } });
      ajouterCoucheListe({
        id, nom, couleur: '#90a4ae', calques: [id], opacite: true, proprieteOpacite: 'raster-opacity',
        valeurOpacite: c.opacite ?? 1, visible: c.visible !== false,
      });
      controle(cle, 'ok', titre, `Couche ajoutée. Si la carte reste vide à cet endroit, l’adresse est sans doute fausse.`);
      let signale = false;
      carte.on('error', (e) => {
        if (!signale && e.sourceId === id) {
          signale = true;
          controle(cle, 'avertissement', titre, 'Des tuiles n’ont pas pu être chargées : vérifiez l’identifiant de la couche, la date (<code>current</code>) et l’extension (<code>.jpeg</code> ou <code>.png</code>).');
        }
      });
    });
  }

  // --- Carte nationale (GeoTIFF) ---------------------------------------------------
  async function ajouterCarteNationale() {
    const cle = 'carte';
    const titre = `<code>${FICHIERS.carte}</code>`;
    controle(cle, 'attente', titre, 'Lecture…');
    const buffer = await telecharger(FICHIERS.carte, 'binaire').catch(() => null);
    if (!buffer) { controle(cle, 'erreur', titre, await messageAbsent(FICHIERS.carte)); return; }
    if (buffer.byteLength > 25e6) {
      controle(cle, 'avertissement', titre, `Fichier très lourd (${(buffer.byteLength / 1e6).toFixed(0)} Mo) : découpez plus petit ou compressez (DEFLATE).`);
    }
    try {
      const r = await lireGeoTIFF(buffer);
      carte.addSource('carte', { type: 'image', url: r.url, coordinates: r.coins });
      carte.addLayer({ id: 'carte', type: 'raster', source: 'carte', paint: { 'raster-opacity': 0.85, 'raster-fade-duration': 0 } });
      ajouterCoucheListe({ id: 'carte', nom: 'Carte nationale (extrait)', couleur: '#c9a66b', calques: ['carte'], opacite: true, proprieteOpacite: 'raster-opacity', valeurOpacite: 0.85 });
      controle(cle, 'ok', titre, `${r.resume}. ${r.remarques.join(' ')}`);
      interrogerRaster = r.interroger;
      if (!empriseCommune) {
        const xs = r.coins.map((c) => c[0]); const ys = r.coins.map((c) => c[1]);
        empriseCommune = [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]];
      }
    } catch (e) {
      controle(cle, 'erreur', titre, echapper(e.message));
    }
  }

  // --- Couches vectorielles -----------------------------------------------------
  function tailleTexte(texte) {
    const o = new Blob([texte]).size;
    return o > 1e6 ? `${(o / 1e6).toFixed(1)} Mo` : `${Math.max(1, Math.round(o / 1e3))} Ko`;
  }

  async function lireVecteur(cle, chemin, types) {
    const titre = `<code>${chemin}</code>`;
    const texte = await telecharger(chemin).catch(() => null);
    if (texte === null) { controle(cle, 'erreur', titre, await messageAbsent(chemin)); return null; }
    const { donnees, erreur } = lireJSON(texte);
    if (erreur) { controle(cle, 'erreur', titre, `JSON invalide. ${echapper(erreur.split('\n')[0])}`); return null; }
    try {
      const r = preparerGeoJSON(donnees, types);
      if (r.geojson.features.length === 0) {
        controle(cle, 'erreur', titre, `Aucun objet de type ${types.join(' ou ')} dans le fichier.`);
        return null;
      }
      return { ...r, titre, taille: tailleTexte(texte) };
    } catch (e) {
      controle(cle, 'erreur', titre, echapper(e.message));
      return null;
    }
  }

  async function ajouterLimite(config) {
    const r = await lireVecteur('limite', FICHIERS.limite, ['Polygon', 'MultiPolygon']);
    if (!r) return;
    donneesOSM = donneesOSM || estOSM(r.geojson);
    const couleur = config.couleur_limite;
    carte.addSource('limite', { type: 'geojson', data: r.geojson });
    carte.addLayer({ id: 'limite-masque', type: 'fill', source: 'limite', paint: { 'fill-color': couleur, 'fill-opacity': 0.06 } });
    carte.addLayer({ id: 'limite', type: 'line', source: 'limite', paint: { 'line-color': couleur, 'line-width': 3, 'line-dasharray': [3, 1.5] } });
    ajouterCoucheListe({ id: 'limite', nom: 'Limite communale', couleur, calques: ['limite-masque', 'limite'] });
    empriseCommune = emprise(r.geojson);
    const nom = r.geojson.features[0].properties && r.geojson.features[0].properties.name;
    controle('limite', r.remarques.length ? 'avertissement' : 'ok', r.titre,
      [`${r.geojson.features.length} polygone(s)${nom ? ` – ${echapper(nom)}` : ''}, ${r.taille}.`, ...r.remarques].join(' '));
  }

  async function ajouterBatiments() {
    const r = await lireVecteur('batiments', FICHIERS.batiments, ['Polygon', 'MultiPolygon']);
    if (!r) return;
    donneesOSM = donneesOSM || estOSM(r.geojson);
    const s = calculerHauteurs(r.geojson);
    carte.addSource('batiments', { type: 'geojson', data: r.geojson });
    carte.addLayer({
      id: 'batiments', type: 'fill-extrusion', source: 'batiments',
      paint: {
        'fill-extrusion-color': ['interpolate', ['linear'], ['get', '_h'], 0, '#ffffcc', 10, '#fd8d3c', 20, '#e31a1c', 30, '#800026'],
        'fill-extrusion-height': ['get', '_h'],
        'fill-extrusion-base': 0,
        'fill-extrusion-opacity': 0.9,
      },
    });
    ajouterCoucheListe({ id: 'batiments', nom: 'Bâtiments', couleur: '#fd8d3c', calques: ['batiments'], opacite: true, proprieteOpacite: 'fill-extrusion-opacity', valeurOpacite: 0.9 });
    document.getElementById('legende').hidden = false;
    carte.on('click', 'batiments', (e) => {
      const p = e.features[0].properties;
      const adresse = [p['addr:street'], p['addr:housenumber']].filter(Boolean).join(' ');
      const titre = p.name || adresse || 'Bâtiment';
      popup(e, `${titre} – ${Number(p._h).toFixed(1)} m`, p);
    });
    curseurCliquable('batiments');

    const n = r.geojson.features.length;
    const details = [`${n} bâtiments, ${r.taille}.`];
    if (s.attribut === n) details.push('Tous ont un attribut <code>hauteur</code>. 👍');
    else if (s.attribut > 0) details.push(`${s.attribut} avec <code>hauteur</code>, ${n - s.attribut} sans (hauteur estimée).`);
    else details.push(`Aucun attribut <code>hauteur</code> : hauteurs estimées (${s.etages} d’après le nombre d’étages, ${s.defaut} à ${HAUTEUR_PAR_DEFAUT} m par défaut). Calculez-les avec les données lidar !`);
    if (s.negatif > 0) details.push(`${s.negatif} hauteur(s) inférieure(s) à 2 m ramenée(s) à 2 m.`);
    const etat = (r.remarques.length || s.attribut < n) ? 'avertissement' : 'ok';
    controle('batiments', etat, r.titre, [...details, ...r.remarques].join(' '));
  }

  async function ajouterPoints(config) {
    const r = await lireVecteur('points', FICHIERS.points, ['Point', 'MultiPoint']);
    if (!r) return;
    const couleur = config.couleur_points;
    carte.addSource('points', { type: 'geojson', data: r.geojson });
    carte.addLayer({
      id: 'points', type: 'circle', source: 'points',
      paint: { 'circle-radius': 8, 'circle-color': couleur, 'circle-stroke-color': '#fff', 'circle-stroke-width': 2.5 },
    });
    carte.addLayer({
      id: 'points-noms', type: 'symbol', source: 'points',
      layout: { 'text-field': ['coalesce', ['get', 'nom'], ['get', 'name'], ''], 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'text-offset': [0, 1.3], 'text-anchor': 'top' },
      paint: { 'text-color': '#102a43', 'text-halo-color': '#fff', 'text-halo-width': 2 },
    });
    ajouterCoucheListe({ id: 'points', nom: 'Points d’intérêt', couleur, calques: ['points', 'points-noms'] });
    carte.on('click', 'points', (e) => {
      const p = e.features[0].properties;
      popup(e, p.nom || p.name || 'Point d’intérêt', p);
    });
    curseurCliquable('points');
    const sansNom = r.geojson.features.filter((f) => !(f.properties && (f.properties.nom || f.properties.name))).length;
    const details = [`${r.geojson.features.length} point(s), ${r.taille}.`];
    if (sansNom) details.push(`${sansNom} sans attribut <code>nom</code>.`);
    controle('points', (sansNom || r.remarques.length) ? 'avertissement' : 'ok', r.titre, [...details, ...r.remarques].join(' '));
  }

  // ---------------------------------------------------------------------------
  // Fond de plan, 3D et survol
  // ---------------------------------------------------------------------------
  function initialiserFonds() {
    const select = document.getElementById('fond');
    Object.entries(FONDS).forEach(([cle, f]) => {
      const o = document.createElement('option');
      o.value = cle; o.textContent = f.nom;
      select.appendChild(o);
    });
    select.addEventListener('change', () => {
      const f = FONDS[select.value];
      if (f.url) {
        carte.getSource('fond').setTiles([f.url]);
        carte.setLayoutProperty('fond', 'visibility', 'visible');
      } else {
        carte.setLayoutProperty('fond', 'visibility', 'none');
      }
    });
  }

  let en3D = false;
  let survolActif = false;
  const btn3D = document.getElementById('btn-3d');
  const btnSurvol = document.getElementById('btn-survol');

  function basculer3D() {
    en3D = !en3D;
    btn3D.classList.toggle('actif', en3D);
    btn3D.textContent = en3D ? 'Revenir en 2D' : 'Passer en 3D';
    btnSurvol.disabled = !en3D;
    if (en3D) {
      carte.setTerrain({ source: 'mnt', exaggeration: 1 });
      carte.setLayoutProperty('ombrage', 'visibility', 'visible');
      carte.easeTo({ pitch: 62, bearing: carte.getBearing() || -20, duration: 1500 });
    } else {
      arreterSurvol();
      carte.setTerrain(null);
      carte.setLayoutProperty('ombrage', 'visibility', 'none');
      carte.easeTo({ pitch: 0, bearing: 0, duration: 1000 });
    }
  }

  function tourner() {
    if (!survolActif) return;
    carte.rotateTo(carte.getBearing() + 40, { duration: 4000, easing: (t) => t });
  }

  function demarrerSurvol() {
    survolActif = true;
    btnSurvol.classList.add('actif');
    btnSurvol.textContent = 'Arrêter le survol';
    if (empriseCommune) {
      const c = [(empriseCommune[0][0] + empriseCommune[1][0]) / 2, (empriseCommune[0][1] + empriseCommune[1][1]) / 2];
      carte.easeTo({ center: c, pitch: 65, duration: 1200 });
      carte.once('moveend', tourner);
    } else tourner();
  }

  function arreterSurvol() {
    if (!survolActif) return;
    survolActif = false;
    btnSurvol.classList.remove('actif');
    btnSurvol.textContent = 'Survol';
    carte.stop();
  }

  carte.on('moveend', () => { if (survolActif) tourner(); });

  // Clic hors des objets vecteur : on montre ce que contient un raster à cet endroit
  carte.on('click', (e) => {
    const calquesVecteur = ['batiments', 'points', 'limite'].filter((id) => carte.getLayer(id));
    const objets = carte.queryRenderedFeatures(e.point, { layers: calquesVecteur.filter((id) => id !== 'limite') });
    if (objets.length) return; // un bâtiment ou un point : sa propre fiche s'ouvre

    const carteVisible = carte.getLayer('carte') && carte.getLayoutProperty('carte', 'visibility') !== 'none';
    const pixel = carteVisible && interrogerRaster ? interrogerRaster(e.lngLat) : null;
    let html;
    if (pixel) {
      const [r, v, b] = pixel.rvb;
      const valeur = pixel.palette
        ? `<tr><td>valeur stockée</td><td><b>${pixel.valeurs[0]}</b> (numéro de couleur dans la palette)</td></tr>`
        : `<tr><td>valeur(s) stockée(s)</td><td><b>${pixel.valeurs.map((x) => (Number.isInteger(x) ? x : x.toFixed(2))).join(' · ')}</b></td></tr>`;
      html = `<p class="nature raster">RASTER · un pixel</p>
        <h3>Carte nationale (extrait)</h3>
        <table>
          <tr><td>pixel</td><td>colonne ${pixel.colonne}, ligne ${pixel.ligne}</td></tr>
          ${valeur}
          <tr><td>couleur affichée</td><td><span class="echantillon" style="background:rgb(${r},${v},${b})"></span> R ${r} · V ${v} · B ${b}</td></tr>
          <tr><td>taille du pixel</td><td>${pixel.taillePixel.toFixed(2)} ${pixel.unite} × ${pixel.taillePixel.toFixed(2)} ${pixel.unite}</td></tr>
        </table>
        <p class="remarque">Pas de nom, pas d’attribut : un raster ne connaît que la valeur de chaque pixel. Il ne « sait » pas qu’il y a une maison ou une route ici.</p>`;
    } else {
      const wmts = (carte.getStyle().layers || []).filter((l) => l.id.startsWith('wmts-') && carte.getLayoutProperty(l.id, 'visibility') !== 'none');
      if (!wmts.length) return;
      html = `<p class="nature raster">RASTER · tuile d’image WMTS</p>
        <h3>${echapper(couches.find((c) => c.id === wmts[wmts.length - 1].id)?.nom || 'Couche WMTS')}</h3>
        <p class="remarque">Ici, la carte n’affiche qu’une <b>image</b> envoyée par le serveur de swisstopo, découpée en tuiles de 256 × 256 pixels. Il n’y a aucun objet à interroger.</p>`;
    }
    new maplibregl.Popup({ maxWidth: '300px' }).setLngLat(e.lngLat).setHTML(`<div class="popup">${html}</div>`).addTo(carte);
  });
  ['mousedown', 'touchstart', 'wheel'].forEach((ev) => carte.on(ev, arreterSurvol));

  btn3D.addEventListener('click', basculer3D);
  btnSurvol.addEventListener('click', () => (survolActif ? arreterSurvol() : demarrerSurvol()));
  document.getElementById('btn-cadrer').addEventListener('click', cadrer);

  function cadrer() {
    if (empriseCommune) carte.fitBounds(empriseCommune, { padding: 40, pitch: en3D ? 62 : 0, duration: 1200 });
  }

  // ---------------------------------------------------------------------------
  // Démarrage
  // ---------------------------------------------------------------------------
  carte.on('load', async () => {
    listeControle.innerHTML = '';
    initialiserFonds();
    // Relief ombré (visible en 3D)
    carte.addLayer({
      id: 'ombrage', type: 'hillshade', source: 'mnt_ombrage',
      layout: { visibility: 'none' },
      paint: { 'hillshade-exaggeration': 0.35, 'hillshade-shadow-color': '#3d3d3d' },
    });

    const config = await chargerConfig();
    document.getElementById('titre').textContent = config.titre;
    document.title = config.titre;
    document.getElementById('auteur').textContent = config.auteur ? `Réalisé par ${config.auteur}` : '';

    // Ordre d'empilement : du bas vers le haut
    ajouterWMTS(config);
    await ajouterCarteNationale();
    await ajouterLimite(config);
    await ajouterBatiments();
    await ajouterPoints(config);
    cadrer();

    // Sources affichées en pied de panneau
    const sources = ['Fonds de plan et WMTS : © <a href="https://www.swisstopo.admin.ch" target="_blank" rel="noopener">swisstopo</a>'];
    if (donneesOSM) {
      sources.push('Bâtiments et limite : © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">contributeurs OpenStreetMap</a> (ODbL)');
    }
    sources.push('Relief 3D : Mapzen / AWS Terrain Tiles');
    sources.push('Application : CFGéo B4 – MapLibre GL JS, geotiff.js, proj4js');
    document.getElementById('sources').innerHTML = sources.join('<br>');
  });
})();
