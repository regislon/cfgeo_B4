// Démos interactives du cours. Chaque démo est un <div class="demo" data-demo="..."> dans un README.
(function () {
  "use strict";

  // Convention suisse du cours : 1'234'567,89
  function fmt(n, d = 0) {
    const [int, dec] = Math.abs(n).toFixed(d).split(".");
    const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, "'");
    return (n < 0 ? "−" : "") + grouped + (dec ? "," + dec : "");
  }

  function humanSize(bytes) {
    const units = ["octets", "ko", "Mo", "Go", "To", "Po"];
    let i = 0;
    while (bytes >= 1000 && i < units.length - 1) { bytes /= 1000; i++; }
    const d = i === 0 || bytes >= 100 ? 0 : bytes >= 10 ? 1 : 2;
    return fmt(bytes, d) + " " + units[i];
  }

  function el(tag, attrs = {}, children = []) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "text") e.textContent = v;
      else if (k === "html") e.innerHTML = v;
      else e.setAttribute(k, v);
    }
    for (const c of children) e.appendChild(c);
    return e;
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  // ---------------------------------------------------------------- Pixels
  // Affiche une petite image agrandie : valeurs RVB, binaire, coordonnées MN95,
  // et effet de la profondeur de codage (bits par canal).
  async function demoPixels(root) {
    const src = root.dataset.src;
    const x0 = parseFloat(root.dataset.x0), y0 = parseFloat(root.dataset.y0), px = parseFloat(root.dataset.pixel);
    const img = await loadImage(src);
    const w = img.width, h = img.height;
    const off = el("canvas", { width: w, height: h });
    const octx = off.getContext("2d");
    octx.drawImage(img, 0, 0);
    const orig = octx.getImageData(0, 0, w, h);

    const scale = Math.max(1, Math.floor(480 / w));
    const canvas = el("canvas", { width: w * scale, height: h * scale, class: "demo-canvas" });
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    const slider = el("input", { type: "range", min: "1", max: "8", value: "8", step: "1" });
    const bitsLabel = el("span", { class: "demo-strong" });
    const info = el("div", { class: "demo-info", html: "Survolez ou touchez un pixel." });
    const stats = el("div", { class: "demo-stats" });

    let bits = 8, current = orig;

    function quantize() {
      const levels = 2 ** bits;
      const q = new ImageData(new Uint8ClampedArray(orig.data), w, h);
      const step = 255 / (levels - 1);
      for (let i = 0; i < q.data.length; i += 4) {
        for (let c = 0; c < 3; c++) q.data[i + c] = Math.round(Math.round(q.data[i + c] / step) * step);
      }
      current = q;
      octx.putImageData(q, 0, 0);
      ctx.drawImage(off, 0, 0, w * scale, h * scale);
      bitsLabel.textContent = bits + " bit" + (bits > 1 ? "s" : "") + " par canal";
      const colors = 2 ** (3 * bits);
      stats.innerHTML =
        `${fmt(levels)} niveaux par canal · ${fmt(colors)} couleurs possibles · ` +
        `taille brute : ${w} × ${h} pixels × 3 canaux × ${bits} bits = <b>${humanSize((w * h * 3 * bits) / 8)}</b>`;
    }

    function showPixel(evt) {
      const r = canvas.getBoundingClientRect();
      const t = evt.touches ? evt.touches[0] : evt;
      const c = Math.floor(((t.clientX - r.left) / r.width) * w);
      const l = Math.floor(((t.clientY - r.top) / r.height) * h);
      if (c < 0 || l < 0 || c >= w || l >= h) return;
      const i = (l * w + c) * 4;
      // Valeur réellement stockée sur `bits` bits (indice du niveau), puis valeur affichée sur 0-255
      const step = 255 / (2 ** bits - 1);
      const stored = [0, 1, 2].map((k) => Math.round(orig.data[i + k] / step));
      const shown = [0, 1, 2].map((k) => current.data[i + k]);
      const bin = (v) => v.toString(2).padStart(bits, "0");
      const part = (cls, name, k) =>
        `<span class="${cls}">${name} = ${stored[k]}</span> (<code>${bin(stored[k])}</code>` +
        (bits < 8 ? ` → affiché ${shown[k]}` : "") + ")";
      const E = x0 + (c + 0.5) * px, N = y0 - (l + 0.5) * px;
      info.innerHTML =
        `Colonne ${c}, ligne ${l} → centre du pixel en MN95 : E = ${fmt(E, 2)} m, N = ${fmt(N, 2)} m<br>` +
        `${part("demo-r", "R", 0)} · ${part("demo-g", "V", 1)} · ${part("demo-b", "B", 2)}`;
      evt.preventDefault && evt.type === "touchmove" && evt.preventDefault();
    }

    slider.addEventListener("input", () => { bits = parseInt(slider.value, 10); quantize(); });
    canvas.addEventListener("mousemove", showPixel);
    canvas.addEventListener("click", showPixel);
    canvas.addEventListener("touchmove", showPixel, { passive: false });

    root.append(
      canvas,
      info,
      el("label", { class: "demo-row" }, [el("span", { text: "Profondeur de codage : " }), slider, bitsLabel]),
      stats
    );
    quantize();
  }

  // ---------------------------------------------------------------- Compression
  // Recompresse une image dans le navigateur (JPEG ou WebP) et affiche taille et artefacts.
  async function demoCompression(root) {
    const img = await loadImage(root.dataset.src);
    const w = img.width, h = img.height, raw = w * h * 3;

    const srcCanvas = el("canvas", { width: w, height: h });
    srcCanvas.getContext("2d").drawImage(img, 0, 0);

    const left = el("canvas", { width: w, height: h, class: "demo-canvas demo-half" });
    const right = el("canvas", { width: w, height: h, class: "demo-canvas demo-half" });
    const lctx = left.getContext("2d"), rctx = right.getContext("2d");
    lctx.imageSmoothingEnabled = rctx.imageSmoothingEnabled = false;

    const quality = el("input", { type: "range", min: "1", max: "100", value: "75", step: "1" });
    const qLabel = el("span", { class: "demo-strong" });
    const format = el("select", {}, [
      el("option", { value: "image/jpeg", text: "JPEG" }),
      el("option", { value: "image/webp", text: "WebP" }),
    ]);
    const zoom = el("input", { type: "checkbox" });
    const stats = el("div", { class: "demo-stats" });

    let blobUrl = null, compressed = null, busy = false, pending = false;

    function draw() {
      const z = zoom.checked ? 4 : 1;
      const sw = w / z, sh = h / z, sx = (w - sw) / 2, sy = (h - sh) / 2;
      lctx.drawImage(srcCanvas, sx, sy, sw, sh, 0, 0, w, h);
      if (compressed) rctx.drawImage(compressed, sx, sy, sw, sh, 0, 0, w, h);
    }

    function update() {
      if (busy) { pending = true; return; }
      busy = true;
      const q = parseInt(quality.value, 10);
      qLabel.textContent = "qualité " + q;
      srcCanvas.toBlob(async (blob) => {
        if (blobUrl) URL.revokeObjectURL(blobUrl);
        blobUrl = URL.createObjectURL(blob);
        compressed = await loadImage(blobUrl);
        draw();
        const supported = blob.type === format.value;
        const name = supported ? format.options[format.selectedIndex].text : "PNG (format non pris en charge par ce navigateur)";
        stats.innerHTML =
          `Image brute : ${w} × ${h} × 3 octets = ${humanSize(raw)} · ` +
          `${name} : <b>${humanSize(blob.size)}</b> · ratio <b>${fmt(raw / blob.size, 1)}:1</b>`;
        busy = false;
        if (pending) { pending = false; update(); }
      }, format.value, q / 100);
    }

    quality.addEventListener("input", update);
    format.addEventListener("change", update);
    zoom.addEventListener("change", draw);

    root.append(
      el("div", { class: "demo-pair" }, [
        el("figure", {}, [left, el("figcaption", { text: "Original (PNG, sans perte)" })]),
        el("figure", {}, [right, el("figcaption", { text: "Recompressé" })]),
      ]),
      el("label", { class: "demo-row" }, [el("span", { text: "Format : " }), format, el("span", { text: " Qualité : " }), quality, qLabel]),
      el("label", { class: "demo-row" }, [zoom, el("span", { text: " Zoom ×4 au centre (pour voir les artefacts)" })]),
      stats
    );
    update();
  }

  // ---------------------------------------------------------------- Taille
  // Calcule la taille brute d'un raster à partir de l'emprise, du pixel, des bandes et du type.
  function demoTaille(root) {
    const presets = [
      { n: "Fil rouge : SWISSIMAGE, 1 km²", a: 1, r: 0.1, b: 3, t: 1 },
      { n: "Fil rouge : swissALTI3D, 1 km²", a: 1, r: 0.5, b: 1, t: 4 },
      { n: "SWISSIMAGE 10 cm, toute la Suisse", a: 41285, r: 0.1, b: 3, t: 1 },
      { n: "swissALTI3D 0,5 m, toute la Suisse", a: 41285, r: 0.5, b: 1, t: 4 },
      { n: "Sentinel-2, 4 bandes à 10 m, Suisse", a: 41285, r: 10, b: 4, t: 2 },
      { n: "Sentinel-2, 4 bandes, Suisse, 1 an tous les 5 jours", a: 41285 * 73, r: 10, b: 4, t: 2 },
    ];
    const types = [
      { v: 1, n: "Byte / UInt8 (1 octet)" },
      { v: 2, n: "UInt16 / Int16 (2 octets)" },
      { v: 4, n: "Float32 (4 octets)" },
      { v: 8, n: "Float64 (8 octets)" },
    ];
    const preset = el("select", {}, presets.map((p, i) => el("option", { value: i, text: p.n })));
    const area = el("input", { type: "number", min: "0", step: "any", value: "1" });
    const res = el("input", { type: "number", min: "0.01", step: "any", value: "0.1" });
    const bands = el("input", { type: "number", min: "1", step: "1", value: "3" });
    const type = el("select", {}, types.map((t) => el("option", { value: t.v, text: t.n })));
    const out = el("div", { class: "demo-stats" });

    function apply() {
      const p = presets[preset.value];
      area.value = p.a; res.value = p.r; bands.value = p.b; type.value = p.t;
      calc();
    }
    function calc() {
      const a = parseFloat(area.value) || 0, r = parseFloat(res.value) || 1;
      const b = parseInt(bands.value, 10) || 1, t = parseInt(type.value, 10);
      const pixels = (a * 1e6) / (r * r);
      const bytes = pixels * b * t;
      out.innerHTML =
        `${fmt(pixels)} pixels par bande × ${b} bande${b > 1 ? "s" : ""} × ${t} octet${t > 1 ? "s" : ""} = ` +
        `<b>${humanSize(bytes)}</b> non compressés`;
    }
    preset.addEventListener("change", apply);
    [area, res, bands, type].forEach((i) => i.addEventListener("input", calc));

    const row = (label, input, unit = "") =>
      el("label", { class: "demo-row" }, [el("span", { class: "demo-lbl", text: label }), input, el("span", { text: unit })]);
    root.append(
      row("Exemple : ", preset),
      row("Surface : ", area, " km²"),
      row("Taille du pixel : ", res, " m"),
      row("Nombre de bandes : ", bands),
      row("Type de données : ", type),
      out
    );
    apply();
  }

  // ---------------------------------------------------------------- Bibliothèques externes
  // Chargées uniquement sur les pages qui contiennent une démo cartographique.
  const LIBS = {
    maplibreJs: "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js",
    maplibreCss: "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css",
    pmtilesJs: "https://unpkg.com/pmtiles@3.2.1/dist/pmtiles.js",
  };

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve();
      const s = el("script", { src });
      s.onload = resolve;
      s.onerror = () => reject(new Error("impossible de charger " + src));
      document.head.appendChild(s);
    });
  }

  function loadCss(href) {
    if (!document.querySelector(`link[href="${href}"]`)) document.head.appendChild(el("link", { rel: "stylesheet", href }));
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------------------------------------------------------------- PMTiles
  // Carte MapLibre lisant un fichier PMTiles : limites des tuiles affichées,
  // journal des tuiles demandées et des requêtes HTTP partielles, mode ralenti.
  async function demoPmtiles(root) {
    loadCss(LIBS.maplibreCss);
    await loadScript(LIBS.maplibreJs);
    await loadScript(LIBS.pmtilesJs);
    const url = rangeUrl(root.dataset.src);
    const fileSize = parseInt(root.dataset.size || "0", 10);

    const mapDiv = el("div", { class: "demo-map" });
    root.appendChild(mapDiv); // la carte doit être dans la page avant sa création (mesure de la taille)
    const slow = el("input", { type: "checkbox" });
    slow.checked = true;
    const bounds = el("input", { type: "checkbox" });
    bounds.checked = true;
    const zoomInfo = el("span", { class: "demo-strong" });
    const stats = el("div", { class: "demo-stats" });
    const log = el("ol", { class: "demo-log", reversed: "" });
    const reset = el("button", { type: "button", class: "demo-btn", text: "Recommencer" });

    let tiles = 0, requests = 0, bytes = 0;
    const seen = new Set();      // tuiles chargées (z/x/y)
    const pending = new Set();   // tuiles demandées, en attente
    const SLOW_MS = 2000;
    let queue = Promise.resolve();

    function addLog(html) {
      const li = el("li", { html });
      log.prepend(li);
      while (log.children.length > 60) log.lastChild.remove();
    }
    function updateStats() {
      stats.innerHTML =
        `<b>${tiles}</b> tuile${tiles > 1 ? "s" : ""} demandée${tiles > 1 ? "s" : ""} · ` +
        `<b>${requests}</b> requête${requests > 1 ? "s" : ""} HTTP partielle${requests > 1 ? "s" : ""} · ` +
        `<b>${humanSize(bytes)}</b> téléchargés` +
        (fileSize ? ` sur ${humanSize(fileSize)} (${fmt((100 * bytes) / fileSize, 0)} % du fichier)` : "");
    }

    // Source qui journalise chaque lecture d'octets (requête HTTP « Range »)
    class LoggingSource {
      constructor(u) { this.inner = new pmtiles.FetchSource(u); }
      getKey() { return this.inner.getKey(); }
      async getBytes(offset, length, signal, etag) {
        const r = await this.inner.getBytes(offset, length, signal, etag);
        requests++;
        bytes += r.data.byteLength;
        addLog(`<span class="demo-req">HTTP Range</span> octets ${fmt(offset)} – ${fmt(offset + length - 1)} (${humanSize(r.data.byteLength)})`);
        updateStats();
        return r;
      }
    }

    // Un protocole « pmtiles:// » par page ; chaque (re)création de la démo remplace son archive
    const protocol = new pmtiles.Protocol();
    const archive = new pmtiles.PMTiles(new LoggingSource(url));
    protocol.add(archive);
    if (!maplibregl.__cfgeoHandlers) {
      maplibregl.__cfgeoHandlers = new Map();
      maplibregl.addProtocol("pmtiles", async (params, abort) => {
        const m = params.url.match(/\/(\d+)\/(\d+)\/(\d+)$/);
        const h = maplibregl.__cfgeoHandlers.get(params.url.replace(/\/\d+\/\d+\/\d+$/, "")) ||
          maplibregl.__cfgeoHandlers.get(params.url);
        if (m && h) await h.onTile(+m[1], +m[2], +m[3]);
        return (h ? h.protocol : protocol).tile(params, abort);
      });
    }
    maplibregl.__cfgeoHandlers.set("pmtiles://" + url, {
      protocol,
      onTile: async (z, x, y) => {
        const key = `${z}/${x}/${y}`;
        if (!seen.has(key)) { pending.add(key); updateGrid(); }
        // Mode ralenti : les tuiles passent une par une dans une file, une toutes les 2 secondes
        if (slow.checked) {
          const turn = queue.then(() => sleep(SLOW_MS));
          queue = turn;
          await turn;
        }
        pending.delete(key);
        if (!seen.has(key)) {
          seen.add(key);
          tiles++;
          addLog(`<span class="demo-tile">Tuile</span> z ${z} · x ${x} · y ${y}`);
          updateStats();
        }
        updateGrid();
      },
    });

    const header = await archive.getHeader();

    // Grille des tuiles dessinée par nos soins (plus visible que la grille de débogage de MapLibre)
    const lon2x = (lon, z) => Math.floor(((lon + 180) / 360) * 2 ** z);
    const lat2y = (lat, z) => {
      const r = (lat * Math.PI) / 180;
      return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z);
    };
    const x2lon = (x, z) => (x / 2 ** z) * 360 - 180;
    const y2lat = (y, z) => {
      const n = Math.PI - (2 * Math.PI * y) / 2 ** z;
      return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
    };
    let map = null;
    const labels = new Map();
    function updateGrid() {
      if (!map || !map.getSource("grille")) return;
      const show = bounds.checked;
      // Les tuiles vectorielles font 512 px : niveau de tuile = partie entière du zoom, limité au contenu du fichier
      const z = Math.min(header.maxZoom, Math.max(header.minZoom, Math.floor(map.getZoom())));
      const b = map.getBounds();
      const w = Math.max(b.getWest(), header.minLon), e = Math.min(b.getEast(), header.maxLon);
      const s = Math.max(b.getSouth(), header.minLat), n = Math.min(b.getNorth(), header.maxLat);
      const feats = [];
      const keep = new Set();
      if (show && w < e && s < n) {
        for (let x = lon2x(w, z); x <= lon2x(e, z); x++) {
          for (let y = lat2y(n, z); y <= lat2y(s, z); y++) {
            const key = `${z}/${x}/${y}`;
            const etat = seen.has(key) ? "chargee" : pending.has(key) ? "attente" : "vide";
            const [x0, x1, y0, y1] = [x2lon(x, z), x2lon(x + 1, z), y2lat(y, z), y2lat(y + 1, z)];
            feats.push({
              type: "Feature",
              properties: { etat },
              geometry: { type: "Polygon", coordinates: [[[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]] },
            });
            keep.add(key);
            if (!labels.has(key)) {
              const div = el("div", { class: "demo-tile-label" });
              labels.set(key, { div, marker: new maplibregl.Marker({ element: div, anchor: "top-left" }).setLngLat([x0, y0]).addTo(map) });
            }
            const lab = labels.get(key);
            lab.div.textContent = `${key}${etat === "attente" ? " ⏳" : etat === "chargee" ? " ✓" : ""}`;
            lab.div.dataset.etat = etat;
          }
        }
      }
      for (const [key, lab] of labels) if (!keep.has(key)) { lab.marker.remove(); labels.delete(key); }
      map.getSource("grille").setData({ type: "FeatureCollection", features: feats });
    }
    const center = root.dataset.center
      ? root.dataset.center.split(",").map(Number)
      : [(header.minLon + header.maxLon) / 2, (header.minLat + header.maxLat) / 2];
    const startZoom = parseFloat(root.dataset.zoom || "14");

    map = new maplibregl.Map({
      container: mapDiv,
      center,
      zoom: startZoom,
      minZoom: 10,
      maxZoom: 19,
      attributionControl: { compact: true },
      style: {
        version: 8,
        sources: {
          fond: {
            type: "raster",
            tiles: ["https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-grau/default/current/3857/{z}/{x}/{y}.jpeg"],
            tileSize: 256,
            attribution: "© swisstopo",
          },
          fr: { type: "vector", url: "pmtiles://" + url, attribution: "swissBUILDINGS3D, swissTLM3D, OFT © swisstopo" },
          grille: { type: "geojson", data: { type: "FeatureCollection", features: [] } },
        },
        layers: [
          { id: "fond", type: "raster", source: "fond", paint: { "raster-opacity": 0.3 } },
          {
            id: "grille-fond", type: "fill", source: "grille",
            paint: {
              "fill-color": ["match", ["get", "etat"], "chargee", "#2e7d32", "attente", "#ff9800", "#000000"],
              "fill-opacity": ["match", ["get", "etat"], "chargee", 0.15, "attente", 0.35, 0],
            },
          },
          { id: "commune", type: "line", source: "fr", "source-layer": "commune", paint: { "line-color": "#6a3d9a", "line-width": 2, "line-dasharray": [3, 2] } },
          { id: "routes", type: "line", source: "fr", "source-layer": "routes", paint: { "line-color": "#555", "line-width": ["interpolate", ["linear"], ["zoom"], 13, 0.8, 18, 4] } },
          {
            id: "batiments", type: "fill", source: "fr", "source-layer": "batiments",
            paint: {
              "fill-color": ["interpolate", ["linear"], ["coalesce", ["get", "hauteur"], 8], 5, "#fdd49e", 15, "#ef6548", 30, "#990000"],
              "fill-outline-color": "#7f0000",
            },
          },
          { id: "arrets", type: "circle", source: "fr", "source-layer": "arrets_tp", paint: { "circle-radius": 6, "circle-color": "#2166ac", "circle-stroke-color": "#fff", "circle-stroke-width": 2 } },
          { id: "tuile", type: "line", source: "fr", "source-layer": "tuile", paint: { "line-color": "#00796b", "line-width": 3 } },
          { id: "grille-liseré", type: "line", source: "grille", paint: { "line-color": "#ffffff", "line-width": 8 } },
          {
            id: "grille-bord", type: "line", source: "grille",
            paint: {
              "line-color": ["match", ["get", "etat"], "attente", "#e65100", "chargee", "#2e7d32", "#c62828"],
              "line-width": 4,
            },
          },
        ],
      },
    });
    map.on("load", updateGrid);
    map.on("moveend", updateGrid);
    // Attribution repliée au départ (MapLibre l'ouvre par défaut en mode compact)
    map.on("load", () => mapDiv.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show"));
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }));

    const showZoom = () => { zoomInfo.textContent = "niveau de zoom " + fmt(map.getZoom(), 1); };
    map.on("zoom", showZoom);
    map.on("click", "batiments", (e) => {
      const p = e.features[0].properties;
      new maplibregl.Popup()
        .setLngLat(e.lngLat)
        .setHTML(`<b>${p.genre || "Bâtiment"}</b>${p.nom ? "<br>" + p.nom : ""}<br>hauteur : ${p.hauteur ? fmt(+p.hauteur, 1) + " m" : "?"}`)
        .addTo(map);
    });
    map.on("mouseenter", "batiments", () => { map.getCanvas().style.cursor = "pointer"; });
    map.on("mouseleave", "batiments", () => { map.getCanvas().style.cursor = ""; });
    bounds.addEventListener("change", updateGrid);

    // Recommencer = nouvelle carte et nouvelle archive : le cache est vide, tout est relu
    reset.addEventListener("click", () => {
      map.remove();
      root.querySelectorAll(":scope > :not(.demo-keep)").forEach((n) => n.remove());
      demoPmtiles(root);
    });

    showZoom();
    updateStats();
    root.append(
      el("div", { class: "demo-row" }, [
        el("label", {}, [slow, el("span", { text: " Ralentir (une tuile toutes les 2 s)" })]),
        el("label", {}, [bounds, el("span", { text: " Afficher les limites des tuiles" })]),
        reset,
        zoomInfo,
      ]),
      stats,
      el("details", { class: "demo-details", open: "" }, [el("summary", { text: "Journal : tuiles et requêtes HTTP (la plus récente en haut)" }), log])
    );
  }

  // ---------------------------------------------------------------- Chapitre 1 : outils
  const hex2 = (b) => b.toString(16).toUpperCase().padStart(2, "0");
  const hexBytes = (arr) => Array.from(arr, hex2).join(" ");

  // ---------------------------------------------------------------- Bits
  // Interrupteurs cliquables : un octet (entier) ou trois octets (couleur RVB).
  // data-mode="octet" (défaut) : un octet, sans hexadécimal (section « L'octet »)
  // data-mode="rvb" : un octet ou trois (couleur RVB), avec l'hexadécimal (section « L'hexadécimal »)
  function demoBits(root) {
    const withHex = root.dataset.mode === "rvb";
    const mode = el("select", {}, [
      el("option", { value: "1", text: "Un octet (entier de 0 à 255)" }),
      el("option", { value: "3", text: "Trois octets (couleur RVB)" }),
    ]);
    const preset = el("button", { type: "button", class: "demo-btn", text: "🧵 Pixel du fil rouge (#CCD3E6)" });
    const zero = el("button", { type: "button", class: "demo-btn", text: "Tout à 0" });
    const grid = el("div", { class: "demo-bits" });
    const out = el("div", { class: "demo-stats" });
    const swatch = el("div", { class: "demo-swatch" });
    let bytes = withHex ? [204, 211, 230] : [42];
    if (withHex) mode.value = "3";

    // 42 → « 32 + 8 + 2 »
    const sum = (v) => {
      const t = [];
      for (let i = 7; i >= 0; i--) if ((v >> i) & 1) t.push(2 ** i);
      return t.length > 1 ? t.join(" + ") + " = " : "";
    };

    function render() {
      grid.innerHTML = "";
      const names = bytes.length === 3 ? ["Rouge", "Vert", "Bleu"] : ["Octet"];
      bytes.forEach((val, k) => {
        const row = el("div", { class: "demo-bitrow" }, [el("span", { class: "demo-bitname", text: names[k] })]);
        for (let i = 7; i >= 0; i--) {
          const on = (val >> i) & 1;
          const b = el("button", { type: "button", class: "demo-bit" + (on ? " on" : ""), title: `2^${i} = ${2 ** i}` }, [
            el("span", { class: "demo-bitval", text: on ? "1" : "0" }),
            el("span", { class: "demo-bitw", text: String(2 ** i) }),
          ]);
          b.addEventListener("click", () => { bytes[k] ^= 1 << i; render(); });
          row.appendChild(b);
        }
        row.appendChild(el("span", { class: "demo-bitres", html: withHex ? `= <b>${val}</b> · hexa <b>${hex2(val)}</b>` : `= ${sum(val)}<b>${val}</b>` }));
        grid.appendChild(row);
      });
      if (bytes.length === 3) {
        const [r, g, b] = bytes;
        swatch.style.background = `rgb(${r},${g},${b})`;
        out.innerHTML = `Couleur <b>#${hexBytes(bytes).replace(/ /g, "")}</b> · rgb(${r}, ${g}, ${b}) · 3 octets = 24 bits → ${fmt(2 ** 24)} couleurs possibles`;
      } else {
        const v = bytes[0];
        swatch.style.background = `rgb(${v},${v},${v})`;
        out.innerHTML = `Binaire <b>${v.toString(2).padStart(8, "0")}</b> = décimal <b>${v}</b>` +
          (withHex ? ` = hexa <b>${hex2(v)}</b>` : "") +
          ` · comme niveau de gris : ${v === 0 ? "noir" : v === 255 ? "blanc" : "gris"}`;
      }
    }
    mode.addEventListener("change", () => { bytes = mode.value === "3" ? [204, 211, 230] : [42]; render(); });
    preset.addEventListener("click", () => { mode.value = "3"; bytes = [204, 211, 230]; render(); });
    zero.addEventListener("click", () => { bytes = bytes.map(() => 0); render(); });
    root.append(el("div", { class: "demo-row" }, withHex ? [mode, preset, zero] : [zero]), el("div", { class: "demo-bitwrap" }, [grid, swatch]), out);
    render();
  }

  // ---------------------------------------------------------------- Décoder un octet
  // Un octet tiré au hasard : retrouver sa valeur décimale.
  function demoDecoder(root) {
    const bin8 = (n) => n.toString(2).padStart(8, "0");
    const showW = el("input", { type: "checkbox" });
    // « Octet suivant » n'apparaît qu'après une bonne réponse
    const next = el("button", { type: "button", class: "demo-btn", text: "Octet suivant →", style: "display:none" });
    const row = el("div", { class: "demo-bitrow demo-decoder" });
    const answer = el("input", { type: "text", class: "demo-ex-a", inputmode: "numeric", autocomplete: "off", placeholder: "Valeur décimale" });
    const check = el("button", { type: "button", class: "demo-btn", text: "Vérifier" });
    const showSol = el("button", { type: "button", class: "demo-btn", text: "Voir la solution" });
    const feedback = el("div", { class: "demo-quiz-fb" });
    const score = el("div", { class: "demo-stats", text: "Score : 0 / 0" });
    let n = 67, good = 0, total = 0, done = false; // premier octet : 01000011 = 67

    const SUP = "⁰¹²³⁴⁵⁶⁷";
    const solution = () => {
      const pow = [], t = [];
      for (let i = 7; i >= 0; i--) {
        const bit = (n >> i) & 1;
        pow.push(`${bit}·2${SUP[i]}`);
        if (bit) t.push(2 ** i);
      }
      const img = n === 67 && root.dataset.img67
        ? `<br><img class="demo-decoder-img" src="${root.dataset.img67}" alt="Le chiffre 67 en paysages et cartes" loading="lazy">`
        : "";
      return `${bin8(n)}₍₂₎ = ${pow.join(" + ")}<br>= ${t.join(" + ")} = <b>${n}</b>₍₁₀₎${img}`;
    };
    function render() {
      row.innerHTML = "";
      row.appendChild(el("span", { class: "demo-bitname", text: "Octet" }));
      for (let i = 7; i >= 0; i--) {
        const on = (n >> i) & 1;
        row.appendChild(el("span", { class: "demo-bit" + (on ? " on" : "") }, [
          el("span", { class: "demo-bitval", text: on ? "1" : "0" }),
          el("span", { class: "demo-bitw", text: showW.checked ? String(2 ** i) : "?" }),
        ]));
      }
      row.appendChild(el("span", { class: "demo-bitres", html: "= <b>?</b>" }));
    }
    function newByte() {
      n = 1 + Math.floor(Math.random() * 255);
      done = false;
      answer.value = "";
      answer.classList.remove("demo-ok", "demo-ko");
      feedback.innerHTML = "";
      next.style.display = "none";
      render();
      answer.focus({ preventScroll: true });
    }
    function verify() {
      const v = answer.value.replace(/[\s']/g, "");
      if (!v) return;
      const right = parseInt(v, 10) === n && /^\d+$/.test(v);
      if (!done) { total++; if (right) good++; done = true; }
      answer.classList.toggle("demo-ok", right);
      answer.classList.toggle("demo-ko", !right);
      feedback.innerHTML = right ? `✅ Juste ! ${solution()}` : "❌ Pas tout à fait. Additionnez les poids des bits à 1, ou cochez « Afficher les poids ».";
      if (right) next.style.display = "";
      score.textContent = `Score : ${good} / ${total}`;
    }
    showW.addEventListener("change", render);
    next.addEventListener("click", newByte);
    check.addEventListener("click", verify);
    answer.addEventListener("keydown", (e) => { if (e.key === "Enter") verify(); });
    showSol.addEventListener("click", () => { feedback.innerHTML = `💡 ${solution()}`; });
    root.append(
      el("div", { class: "demo-row" }, [el("label", {}, [showW, el("span", { text: " Afficher les poids (128, 64…)" })])]),
      row,
      el("div", { class: "demo-row" }, [answer, check, showSol, next]),
      feedback,
      score
    );
    render();
  }

  // ---------------------------------------------------------------- Exercices de conversion
  // Générateur d'exercices aléatoires avec vérification et correction détaillée.
  function demoExercices(root) {
    const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const bin8 = (n) => n.toString(2).padStart(8, "0");
    const clean = (str) => str.replace(/[\s'_]/g, "").toUpperCase();

    // Tableau des poids pour un octet
    const weights = (n) => {
      const bits = bin8(n).split("");
      const cells = bits.map((b, i) => 2 ** (7 - i));
      return `<table class="demo-table"><tr><th>Poids</th>${cells.map((w) => `<td>${w}</td>`).join("")}</tr>
        <tr><th>Bit</th>${bits.map((b) => `<td><b>${b}</b></td>`).join("")}</tr>
        <tr><th>Valeur</th>${bits.map((b, i) => `<td>${b === "1" ? cells[i] : "·"}</td>`).join("")}</tr></table>`;
    };
    const divisions = (n) => {
      const rows = [];
      let q = n;
      while (q > 0) { rows.push(`<tr><td>${q} / 2</td><td>${Math.floor(q / 2)}</td><td><b>${q % 2}</b></td></tr>`); q = Math.floor(q / 2); }
      return `<table class="demo-table"><tr><th>Division</th><th>Quotient</th><th>Reste</th></tr>${rows.join("")}</table>
        Lecture des restes de bas en haut : <b>${n.toString(2)}</b>, soit <b>${bin8(n)}</b> sur 8 bits.`;
    };

    const TYPES = {
      b2d: () => {
        const n = rnd(1, 255);
        return {
          q: `Convertissez <b>${bin8(n)}</b>₍₂₎ en décimal.`,
          ok: (r) => parseInt(clean(r), 10) === n,
          sol: `Somme des poids des bits à 1 : ${bin8(n).split("").map((b, i) => (b === "1" ? 2 ** (7 - i) : null)).filter((x) => x !== null).join(" + ")} = <b>${n}</b>${weights(n)}`,
        };
      },
      d2b: () => {
        const n = rnd(1, 255);
        return {
          q: `Convertissez <b>${n}</b>₍₁₀₎ en binaire sur 8 bits.`,
          ok: (r) => /^[01]+$/.test(clean(r)) && parseInt(clean(r), 2) === n,
          sol: divisions(n),
        };
      },
      bits: () => {
        const items = [
          ["les 26 lettres de l'alphabet", 26], ["les 2'136 communes de Suisse", 2136], ["les 26 cantons", 26],
          ["les 7 jours de la semaine", 7], ["les 300 communes vaudoises", 300], ["les 405 bâtiments de la tuile du fil rouge", 405],
          ["les 12 mois de l'année", 12], ["les 1'000 numéros de parcelle d'un domaine de numérotation", 1000],
        ];
        const [label, n] = items[rnd(0, items.length - 1)];
        const k = Math.ceil(Math.log2(n));
        return {
          q: `Combien de bits faut-il au minimum pour attribuer un numéro différent à ${label} (${fmt(n)}) ?`,
          ok: (r) => parseInt(clean(r), 10) === k,
          sol: `Il faut 2<sup>k</sup> ≥ ${fmt(n)} : 2<sup>${k - 1}</sup> = ${fmt(2 ** (k - 1))} ne suffit pas, 2<sup>${k}</sup> = ${fmt(2 ** k)} suffit → <b>${k} bits</b>.`,
        };
      },
      h2d: () => {
        const n = rnd(16, 255);
        const h = hex2(n);
        const d = [parseInt(h[0], 16), parseInt(h[1], 16)];
        return {
          q: `Convertissez l'octet hexadécimal <b>${h}</b> en décimal (par exemple une composante de couleur <code>#${h}${h}${h}</code>).`,
          ok: (r) => parseInt(clean(r), 10) === n,
          sol: `${h[0]} = ${d[0]} et ${h[1]} = ${d[1]} → ${d[0]} × 16 + ${d[1]} = <b>${n}</b>. En binaire : ${d[0].toString(2).padStart(4, "0")} ${d[1].toString(2).padStart(4, "0")}.`,
        };
      },
      d2h: () => {
        const n = rnd(16, 255);
        return {
          q: `Écrivez <b>${n}</b>₍₁₀₎ en hexadécimal (2 chiffres).`,
          ok: (r) => clean(r).replace(/^0X|^#/, "") === hex2(n),
          sol: `${n} = ${Math.floor(n / 16)} × 16 + ${n % 16} → chiffres ${Math.floor(n / 16).toString(16).toUpperCase()} et ${(n % 16).toString(16).toUpperCase()} → <b>${hex2(n)}</b>.`,
        };
      },
    };
    const LABELS = { b2d: "Binaire → décimal", d2b: "Décimal → binaire", bits: "Nombre de bits", h2d: "Hexa → décimal", d2h: "Décimal → hexa" };

    const type = el("select", {}, [el("option", { value: "mix", text: "Mélange" }), ...Object.entries(LABELS).map(([v, t]) => el("option", { value: v, text: t }))]);
    const next = el("button", { type: "button", class: "demo-btn", text: "Nouvel exercice" });
    const question = el("p", { class: "demo-ex-q" });
    const answer = el("input", { type: "text", class: "demo-ex-a", autocomplete: "off", placeholder: "Votre réponse" });
    const check = el("button", { type: "button", class: "demo-btn", text: "Vérifier" });
    const showSol = el("button", { type: "button", class: "demo-btn", text: "Voir la correction" });
    const feedback = el("div", { class: "demo-quiz-fb" });
    const score = el("div", { class: "demo-stats" });
    let ex = null, good = 0, total = 0, done = false;

    function newEx() {
      const keys = Object.keys(TYPES);
      const k = type.value === "mix" ? keys[rnd(0, keys.length - 1)] : type.value;
      ex = TYPES[k]();
      done = false;
      question.innerHTML = `<span class="demo-ex-tag">${LABELS[k]}</span> ${ex.q}`;
      answer.value = "";
      answer.classList.remove("demo-ok", "demo-ko");
      feedback.innerHTML = "";
      answer.focus({ preventScroll: true });
    }
    function verify() {
      if (!ex || !answer.value.trim()) return;
      const right = ex.ok(answer.value);
      if (!done) { total++; if (right) good++; done = true; }
      answer.classList.toggle("demo-ok", right);
      answer.classList.toggle("demo-ko", !right);
      feedback.innerHTML = right ? `✅ Juste ! ${ex.sol}` : `❌ Pas tout à fait. Réessayez ou affichez la correction.`;
      score.textContent = `Score : ${good} / ${total}`;
    }
    next.addEventListener("click", newEx);
    type.addEventListener("change", newEx);
    check.addEventListener("click", verify);
    answer.addEventListener("keydown", (e) => { if (e.key === "Enter") verify(); });
    showSol.addEventListener("click", () => { if (ex) feedback.innerHTML = `💡 ${ex.sol}`; });

    root.append(
      el("div", { class: "demo-row" }, [el("span", { text: "Type : " }), type, next]),
      question,
      el("div", { class: "demo-row" }, [answer, check, showSol]),
      feedback,
      score
    );
    newEx();
    score.textContent = "Score : 0 / 0";
  }

  // ---------------------------------------------------------------- Nombres à virgule
  function demoFloat(root) {
    const input = el("input", { type: "text", value: "2538500.12", inputmode: "decimal" });
    const presets = [
      ["Altitude 433,17 m", "433.17"],
      ["Coordonnée N 1'180'500,12", "1180500.12"],
      ["Coordonnée E 2'538'500,12", "2538500.12"],
    ].map(([t, v]) => {
      const b = el("button", { type: "button", class: "demo-btn", text: "🧵 " + t });
      b.addEventListener("click", () => { input.value = v; calc(); });
      return b;
    });
    const table = el("div");
    function bytesOf(v, size) {
      const buf = new ArrayBuffer(size), dv = new DataView(buf);
      size === 4 ? dv.setFloat32(0, v, true) : dv.setFloat64(0, v, true);
      return new Uint8Array(buf);
    }
    // Valeur représentable voisine (k = +1 ou -1) en Float32 et Float64
    function next32(f, k) {
      const dv = new DataView(new ArrayBuffer(4));
      dv.setFloat32(0, f);
      const sign = f < 0 ? -1 : 1;
      dv.setUint32(0, dv.getUint32(0) + k * sign);
      return dv.getFloat32(0);
    }
    function next64(f, k) {
      const dv = new DataView(new ArrayBuffer(8));
      dv.setFloat64(0, f);
      const sign = f < 0 ? -1n : 1n;
      dv.setBigUint64(0, dv.getBigUint64(0) + BigInt(k) * sign);
      return dv.getFloat64(0);
    }
    // Longueur lisible (le nombre est supposé en mètres)
    function len(x) {
      x = Math.abs(x);
      if (x >= 1) return fmt(x, 2) + " m";
      if (x >= 0.01) return fmt(x * 100, 1) + " cm";
      if (x >= 1e-6) return fmt(x * 1000, x >= 1e-4 ? 2 : 4) + " mm";
      if (x >= 1e-12) return fmt(x * 1e9, 3) + " nanomètre";
      if (x > 0) return fmt(x * 1e12, 3) + " picomètre";
      return "0";
    }
    const num = (x, d) => fmt(x, d);
    function calc() {
      const v = parseFloat(input.value.replace(/'/g, "").replace(",", "."));
      if (!isFinite(v)) { table.textContent = "Saisissez un nombre."; return; }
      const f32 = Math.fround(v);
      const s32 = Math.abs(next32(f32, 1) - f32);
      const s64 = Math.abs(next64(v, 1) - v);
      const dec = s32 >= 1 ? 1 : s32 >= 0.01 ? 3 : 6;
      // Règle graduée : 5 graduations Float32 autour du nombre saisi
      const ticks = [-2, -1, 0, 1, 2].map((k) => (k === 0 ? f32 : k < 0 ? next32(next32(f32, -1), k + 1) : next32(next32(f32, 1), k - 1)));
      const lo = ticks[0], hi = ticks[4];
      const pos = (x) => 10 + (80 * (x - lo)) / (hi - lo); // marge pour les étiquettes
      const ruler = `
        <div class="demo-ruler">
          ${ticks.map((t) => `<div class="demo-tick${t === f32 ? " demo-tick-on" : ""}" style="left:${pos(t)}%"><span>${num(t, dec)}</span></div>`).join("")}
          <div class="demo-mark" style="left:${pos(v)}%"><span>votre nombre<br><b>${num(v, dec + 2)}</b></span></div>
        </div>`;
      table.innerHTML = `
        <p><b>Float32</b> : autour de ce nombre, seules les valeurs de la règle ci-dessous existent, <b>espacées de ${len(s32)}</b>.
        Votre nombre tombe entre deux graduations : il est <b>arrondi à la plus proche</b>, ${num(f32, dec)}.</p>
        <p>Pourquoi cet espacement ? Votre nombre est compris entre <b>${num(2 ** Math.floor(Math.log2(Math.abs(v) || 1)), 0)}</b> et <b>${num(2 ** (Math.floor(Math.log2(Math.abs(v) || 1)) + 1), 0)}</b> :
        dans cette plage, un Float32 ne dispose que de 8'388'608 graduations (2<sup>23</sup>), soit une tous les ${len(s32)}. Plus le nombre est grand, plus la plage est large et plus les graduations s'écartent.</p>
        ${ruler}
        <table class="demo-table">
          <tr><th></th><th>Float32 (4 octets)</th><th>Float64 (8 octets)</th></tr>
          <tr><td>Valeur réellement stockée</td><td><b>${num(f32, dec)}</b></td><td><b>${num(v, 6)}</b>…</td></tr>
          <tr><td>Espacement des graduations</td><td class="${s32 >= 0.01 ? "demo-bad" : ""}">${len(s32)}</td><td>${len(s64)}</td></tr>
          <tr><td>Erreur d'arrondi (au pire la moitié de l'espacement)</td><td class="${Math.abs(f32 - v) >= 0.01 ? "demo-bad" : ""}">${len(f32 - v)}</td><td>moins de ${len(s64 / 2)}</td></tr>
          <tr><td>Les octets écrits dans le fichier</td><td><code>${hexBytes(bytesOf(v, 4))}</code></td><td><code>${hexBytes(bytesOf(v, 8))}</code></td></tr>
        </table>
        <p>${Math.abs(f32 - v) >= 0.01
          ? `⚠️ En <b>Float32</b>, ce nombre perd <b>${len(f32 - v)}</b> : inacceptable pour une coordonnée. En <b>Float64</b>, les graduations sont espacées de ${len(s64)} : l'arrondi est invisible.`
          : `✅ En <b>Float32</b>, l'arrondi (${len(f32 - v)}) est négligeable pour ce nombre : 4 octets suffisent.`}</p>`;
    }
    input.addEventListener("input", calc);
    root.append(el("label", { class: "demo-row" }, [el("span", { text: "Nombre : " }), input]), el("div", { class: "demo-row" }, presets), table);
    calc();
  }

  // ---------------------------------------------------------------- Unités
  function demoUnites(root) {
    const input = el("input", { type: "number", min: "0", step: "1", value: "65004150" });
    const presets = [
      ["🧵 Tuile SWISSIMAGE", 65004150],
      ["🧵 GeoPackage du fil rouge", 438272],
      ["Disque « 1 To »", 1e12],
      ["Clé USB « 64 Go »", 64e9],
    ].map(([t, v]) => {
      const b = el("button", { type: "button", class: "demo-btn", text: t });
      b.addEventListener("click", () => { input.value = v; calc(); });
      return b;
    });
    const out = el("div");
    function calc() {
      const n = Math.max(0, parseFloat(input.value) || 0);
      const si = ["ko", "Mo", "Go", "To"].map((u, i) => [u, n / 1000 ** (i + 1)]);
      const bi = ["Kio", "Mio", "Gio", "Tio"].map((u, i) => [u, n / 1024 ** (i + 1)]);
      const cell = ([u, v]) => `<td>${v >= 0.01 ? fmt(v, v < 10 ? 2 : 1) : "&lt; 0,01"} ${u}</td>`;
      out.innerHTML = `
        <table class="demo-table">
          <tr><th>Décimal (SI) — fabricants, macOS</th>${si.map(cell).join("")}</tr>
          <tr><th>Binaire (CEI) — Windows (affiché « ko, Mo, Go »)</th>${bi.map(cell).join("")}</tr>
        </table>
        <p>${fmt(n)} octets = ${fmt(n * 8)} bits</p>`;
    }
    input.addEventListener("input", calc);
    root.append(el("label", { class: "demo-row" }, [el("span", { text: "Taille en octets : " }), input]), el("div", { class: "demo-row" }, presets), out);
    calc();
  }

  // ---------------------------------------------------------------- Texte
  function demoTexte(root) {
    const input = el("input", { type: "text", value: "Yverdon-les-Bains, Faïencerie", class: "demo-wide" });
    const out = el("div");
    const latin1 = (str) => {
      const b = [];
      for (const ch of str) { const c = ch.codePointAt(0); b.push(c < 256 ? c : null); }
      return b;
    };
    function chips(str, encode) {
      return Array.from(str).map((ch) => {
        const bytes = encode(ch);
        const bad = bytes.some((x) => x === null);
        const multi = bytes.length > 1;
        return `<span class="demo-chip${bad ? " demo-chip-bad" : multi ? " demo-chip-multi" : ""}"><span class="demo-chip-c">${ch === " " ? "␣" : ch}</span><span class="demo-chip-b">${bad ? "??" : bytes.map(hex2).join(" ")}</span></span>`;
      }).join("");
    }
    function calc() {
      const str = input.value;
      const utf8 = new TextEncoder().encode(str);
      const lat = latin1(str);
      const ascii = Array.from(str).map((ch) => (ch.codePointAt(0) < 128 ? ch.codePointAt(0) : null));
      const nOk = (a) => a.filter((x) => x !== null).length;
      const asciiBad = ascii.some((x) => x === null), latBad = lat.some((x) => x === null);
      // Lecture avec le mauvais codage : octets UTF-8 interprétés comme du Windows-1252/Latin-1
      const moji = new TextDecoder("windows-1252").decode(utf8);
      const back = latBad ? null : new TextDecoder("utf-8").decode(new Uint8Array(lat));
      out.innerHTML = `
        <p><b>ASCII</b> : ${asciiBad ? "<span class='demo-bad'>impossible (caractères hors ASCII en rouge)</span>" : nOk(ascii) + " octets"}</p>
        <div class="demo-chips">${chips(str, (c) => [c.codePointAt(0) < 128 ? c.codePointAt(0) : null])}</div>
        <p><b>Latin-1 / Windows-1252</b> : ${latBad ? "<span class='demo-bad'>impossible pour certains caractères</span>" : lat.length + " octets"}</p>
        <div class="demo-chips">${chips(str, (c) => latin1(c))}</div>
        <p><b>UTF-8</b> : ${utf8.length} octets (en bleu : caractères sur plusieurs octets)</p>
        <div class="demo-chips">${chips(str, (c) => Array.from(new TextEncoder().encode(c)))}</div>
        <p>⚠️ Texte UTF-8 lu comme du Windows-1252 : <b class="demo-bad">${moji}</b></p>
        ${back !== null ? `<p>⚠️ Texte Latin-1 lu comme de l'UTF-8 : <b class="demo-bad">${back}</b></p>` : ""}`;
    }
    input.addEventListener("input", calc);
    root.append(el("label", { class: "demo-row" }, [el("span", { text: "Texte : " }), input]), out);
    calc();
  }

  // ---------------------------------------------------------------- Lecture UTF-8 pas à pas
  // Animation : le logiciel lit les octets un par un. Les premiers bits de chaque octet
  // (0, 110, 1110, 11110 ou 10) disent s'il s'agit d'une lettre entière, du début d'une
  // lettre sur plusieurs octets ou de la suite de la lettre en cours.
  // Mode « Latin-1 » : chaque octet est une lettre, d'où le mojibake (« FaÃ¯encerie »).
  function demoUtf8(root) {
    const PRESETS = [
      ["Faïencerie", "🧵 Faïencerie (ï sur 2 octets)"],
      ["Genève", "Genève (è sur 2 octets)"],
      ["Prix : 5 €", "Prix : 5 € (€ sur 3 octets)"],
      ["Bus 🚌", "Bus 🚌 (émoji sur 4 octets)"],
    ];
    const KINDS = {
      ascii: { pfx: 1, n: 1, label: "lettre entière" },
      lead2: { pfx: 3, n: 2, label: "début, 2 octets" },
      lead3: { pfx: 4, n: 3, label: "début, 3 octets" },
      lead4: { pfx: 5, n: 4, label: "début, 4 octets" },
      cont: { pfx: 2, n: 0, label: "suite" },
    };
    const LEGEND = [
      ["ascii", "0xxxxxxx", "lettre complète sur <b>1 octet</b> (ASCII)"],
      ["lead2", "110xxxxx", "<b>début</b> d'une lettre sur <b>2 octets</b>"],
      ["lead3", "1110xxxx", "début d'une lettre sur 3 octets"],
      ["lead4", "11110xxx", "début d'une lettre sur 4 octets (maximum)"],
      ["cont", "10xxxxxx", "<b>suite</b> de la lettre en cours, jamais une lettre seule"],
    ];
    const kindOf = (b) =>
      b < 0x80 ? "ascii" : (b & 0xe0) === 0xc0 ? "lead2" : (b & 0xf0) === 0xe0 ? "lead3" : (b & 0xf8) === 0xf0 ? "lead4" : "cont";
    const bin8 = (b) => b.toString(2).padStart(8, "0");
    const binHtml = (b, kind) => {
      const s = bin8(b), p = KINDS[kind].pfx;
      return `<span class="u8-pfx">${s.slice(0, p)}</span><span class="u8-data">${s.slice(p)}</span>`;
    };
    const showCh = (ch) => (ch === " " ? "␣" : esc(ch));

    const select = el("select", {}, PRESETS.map(([v, t]) => el("option", { value: v, text: t })));
    const modeU = el("input", { type: "radio", name: "u8-mode-" + Math.random().toString(36).slice(2), value: "utf8", checked: "" });
    const modeL = el("input", { type: "radio", name: modeU.name, value: "latin1" });
    const play = el("button", { type: "button", class: "demo-btn", text: "▶ Lire" });
    const prev = el("button", { type: "button", class: "demo-btn", text: "← Étape précédente" });
    const next = el("button", { type: "button", class: "demo-btn", text: "Étape suivante →" });
    const reset = el("button", { type: "button", class: "demo-btn", text: "↺ Recommencer" });
    const bytesRow = el("div", { class: "u8-bytes" });
    const explain = el("div", { class: "u8-explain" });
    const out = el("div", { class: "u8-out" });
    const legend = el("table", { class: "demo-table u8-legend" });

    let bytes = [], steps = [], s = -1, timer = null;
    const mode = () => (modeL.checked ? "latin1" : "utf8");

    function buildSteps() {
      const st = [];
      if (mode() === "latin1") {
        const dec = new TextDecoder("windows-1252");
        bytes.forEach((b, i) => {
          const ch = dec.decode(new Uint8Array([b]));
          st.push({ i, kind: kindOf(b), emit: ch, group: [i],
            text: `Octet <code>${hex2(b)}</code> : en Latin-1, <b>chaque octet est une lettre</b>, sans regarder les premiers bits → « <b>${showCh(ch)}</b> »` +
              (b >= 0x80 ? " ⚠️ ce n'est pas la bonne lettre !" : "") });
        });
        return st;
      }
      let i = 0;
      while (i < bytes.length) {
        const b = bytes[i], k = kindOf(b);
        if (k === "ascii") {
          const ch = String.fromCharCode(b);
          st.push({ i, kind: k, emit: ch, group: [i],
            text: `Octet <code>${hex2(b)}</code> = ${binHtml(b, k)} : commence par <b>0</b> → lettre complète sur <b>1 octet</b> → « <b>${showCh(ch)}</b> »` });
          i++;
        } else if (k === "cont") {
          // octet de suite isolé : impossible dans un texte UTF-8 valide
          st.push({ i, kind: k, emit: "�", group: [i],
            text: `Octet <code>${hex2(b)}</code> commence par <b>10</b>, mais aucune lettre n'est en cours : erreur → « � »` });
          i++;
        } else {
          const n = KINDS[k].n, grp = [];
          for (let j = 0; j < n; j++) grp.push(i + j);
          st.push({ i, kind: k, emit: null, group: grp,
            text: `Octet <code>${hex2(b)}</code> = ${binHtml(b, k)} : commence par <b>${"1".repeat(n)}0</b> → <b>début</b> d'une lettre sur <b>${n} octets</b>. ` +
              `Le lecteur ne s'arrête pas là : il doit prendre aussi ${n === 2 ? "l'octet suivant" : `les ${n - 1} octets suivants`}.` });
          for (let j = 1; j < n; j++) {
            const bj = bytes[i + j];
            let text = `Octet <code>${hex2(bj)}</code> = ${binHtml(bj, "cont")} : commence par <b>10</b> → <b>suite</b> de la lettre en cours (octet ${j + 1} sur ${n}).`;
            let emit = null;
            if (j === n - 1) {
              const parts = grp.map((x, m) => bin8(bytes[x]).slice(KINDS[m === 0 ? k : "cont"].pfx));
              const cp = parseInt(parts.join(""), 2);
              emit = String.fromCodePoint(cp);
              text += `<br>La lettre est complète. On enlève les étiquettes et on colle les bits restants : ` +
                parts.map((p) => `<span class="u8-data">${p}</span>`).join(" + ") +
                ` = ${parts.join("")}₍₂₎ = ${fmt(cp)} = numéro Unicode U+${cp.toString(16).toUpperCase().padStart(4, "0")} → « <b>${showCh(emit)}</b> »`;
            }
            st.push({ i: i + j, kind: "cont", emit, group: grp, text });
          }
          i += n;
        }
      }
      return st;
    }

    function render() {
      const cur = s >= 0 ? steps[s] : null;
      const latin = mode() === "latin1";
      // Octets lus jusqu'ici, et appartenance à une lettre sur plusieurs octets
      const multi = new Set();
      steps.slice(0, s + 1).forEach((st) => { if (st.group.length > 1) st.group.forEach((g) => multi.add(g)); });
      bytesRow.innerHTML = "";
      bytes.forEach((b, idx) => {
        const read = cur && idx <= cur.i;
        const k = kindOf(b);
        let cls = "u8-cell";
        if (!read) cls += cur && cur.group.includes(idx) ? " u8-wait" : " u8-todo";
        if (read && multi.has(idx)) cls += " u8-multi";
        if (cur && idx === cur.i) cls += " u8-cur";
        bytesRow.appendChild(el("div", { class: cls }, [
          el("div", { class: "u8-hex", text: hex2(b) }),
          el("div", { class: "u8-bin", html: latin ? bin8(b) : binHtml(b, k) }),
          el("div", { class: "u8-tag", text: read ? (latin ? "1 lettre" : KINDS[k].label) : "" }),
        ]));
      });
      // Lettres obtenues, avec leurs octets
      out.innerHTML = "<b>Texte lu :</b>";
      steps.slice(0, s + 1).forEach((st, k) => {
        if (st.emit === null) return;
        out.appendChild(el("span", { class: "demo-chip" + (st.group.length > 1 ? " demo-chip-multi" : latin && bytes[st.i] >= 0x80 ? " demo-chip-bad" : "") + (k === s ? " u8-new" : "") }, [
          el("span", { class: "demo-chip-c", html: showCh(st.emit) }),
          el("span", { class: "demo-chip-b", text: st.group.map((g) => hex2(bytes[g])).join(" ") }),
        ]));
      });
      if (!cur) {
        explain.innerHTML = `Le fichier contient ces <b>${bytes.length} octets</b>. Cliquez sur <b>▶ Lire</b> (ou « Étape suivante ») pour voir comment le logiciel les ${latin ? "lit s'il croit, à tort, que le texte est en Latin-1" : "découpe en lettres"}.`;
      } else {
        let txt = cur.text;
        if (s === steps.length - 1) {
          const nChars = Array.from(select.value).length;
          const result = steps.map((st) => st.emit || "").join("");
          txt += latin
            ? `<br>🏁 Résultat : « <b class="demo-bad">${esc(result)}</b> », ${fmt(bytes.length)} lettres au lieu de ${fmt(nChars)}. Le texte était en UTF-8 : lu en Latin-1, il devient illisible (<i>mojibake</i>).`
            : `<br>🏁 Résultat : « <b>${esc(result)}</b> », ${fmt(nChars)} lettres pour ${fmt(bytes.length)} octets. Aucune ambiguïté : les étiquettes ont dit à chaque fois où commence la lettre suivante.`;
        }
        explain.innerHTML = txt;
      }
      // Légende des étiquettes, ligne de l'octet courant surlignée
      legend.innerHTML = "<tr><th>L'octet commence par…</th><th>Signification en UTF-8</th></tr>" +
        LEGEND.map(([k, pat, txt]) => {
          const on = cur && !latin && cur.kind === k;
          const p = KINDS[k].pfx;
          return `<tr class="${on ? "u8-on" : ""}"><td><code><span class="u8-pfx">${pat.slice(0, p)}</span>${pat.slice(p)}</code></td><td>${txt}</td></tr>`;
        }).join("");
      legend.style.opacity = latin ? "0.4" : "";
      prev.disabled = s < 0;
      next.disabled = s >= steps.length - 1;
    }

    function stop() { clearInterval(timer); timer = null; play.textContent = "▶ Lire"; }
    function step(d) {
      s = Math.max(-1, Math.min(steps.length - 1, s + d));
      render();
      if (s >= steps.length - 1) stop();
    }
    function load() {
      stop();
      bytes = Array.from(new TextEncoder().encode(select.value));
      steps = buildSteps();
      s = -1;
      render();
    }
    play.addEventListener("click", () => {
      if (timer) { stop(); return; }
      if (s >= steps.length - 1) s = -1;
      play.textContent = "⏸ Pause";
      step(1);
      timer = setInterval(() => step(1), 2200);
    });
    next.addEventListener("click", () => { stop(); step(1); });
    prev.addEventListener("click", () => { stop(); step(-1); });
    reset.addEventListener("click", () => { stop(); s = -1; render(); });
    select.addEventListener("change", load);
    modeU.addEventListener("change", load);
    modeL.addEventListener("change", load);

    root.append(
      el("div", { class: "demo-row" }, [el("span", { text: "Texte : " }), select]),
      el("div", { class: "demo-row" }, [
        el("label", {}, [modeU, el("span", { text: " Lire en UTF-8 (le bon codage)" })]),
        el("label", {}, [modeL, el("span", { text: " Lire en Latin-1 (le mauvais codage)" })]),
      ]),
      el("div", { class: "demo-row" }, [play, prev, next, reset]),
      bytesRow, explain, out, legend
    );
    load();
  }

  // ---------------------------------------------------------------- Fichier texte / binaire
  // Les mêmes octets vus par un éditeur de texte, un éditeur hexadécimal et un logiciel qui connaît le format.
  const SHP_HEADER = "00 00 27 0A 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 CE 9E E8 03 00 00 05 00 00 00 70 34 80 D7 3D 5D 43 41 20 75 02 9A 72 01 32 41 58 B1 BF 8C 0E 5F 43 41 00 DE 02 A9 7F 05 32 41 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00";
  const DXF_TEXT = "  0\nPOINT\n  8\n0\n 10\n2538235\n 20\n1180434\n";

  function demoFichier(root) {
    const files = {
      dxf: {
        label: "arrets.dxf (texte)",
        bytes: new TextEncoder().encode(DXF_TEXT),
        fields: [
          [0, 9, "Code 0 → nouvelle entité : POINT", "POINT"],
          [10, 15, "Code 8 → calque", "0"],
          [16, 27, "Code 10 → coordonnée X (écrite en caractères)", "2'538'235"],
          [28, 39, "Code 20 → coordonnée Y (écrite en caractères)", "1'180'434"],
        ],
      },
      shp: {
        label: "batiments.shp (binaire)",
        bytes: Uint8Array.from(SHP_HEADER.split(" "), (h) => parseInt(h, 16)),
        fields: [
          [0, 3, "Code du fichier (entier 32 bits)", "9'994"],
          [24, 27, "Longueur (entier 32 bits, en mots de 2 octets)", "52'894 → 105'788 octets"],
          [28, 31, "Version (entier 32 bits)", "1'000"],
          [32, 35, "Type de géométrie (entier 32 bits)", "5 = polygone"],
          [36, 43, "X min (Float64)", "2'538'107,68"],
          [44, 51, "Y min (Float64)", "1'180'018,60"],
          [52, 59, "X max (Float64)", "2'539'037,10"],
          [60, 67, "Y max (Float64)", "1'181'055,66"],
        ],
      },
    };
    let current = "shp";
    const tabs = el("div", { class: "demo-row" });
    const views = el("div", { class: "demo-views" });
    const textView = el("pre", { class: "demo-pre" });
    const hexView = el("pre", { class: "demo-pre" });
    const specView = el("div");
    views.append(
      el("div", {}, [el("b", { text: "1. Éditeur de texte" }), textView]),
      el("div", {}, [el("b", { text: "2. Éditeur hexadécimal" }), hexView]),
      el("div", {}, [el("b", { text: "3. Logiciel qui connaît le format" }), specView])
    );
    const dec1252 = new TextDecoder("windows-1252");
    function show(i) {
      root.querySelectorAll("[data-i]").forEach((n) => n.classList.toggle("demo-hl", i !== null && n.dataset.i.split(",").includes(String(i))));
    }
    function render() {
      const f = files[current];
      const fieldOf = (pos) => f.fields.findIndex(([a, b]) => pos >= a && pos <= b);
      let txt = "", hx = "";
      f.bytes.forEach((b, pos) => {
        const k = fieldOf(pos);
        let ch = b === 10 ? "↵\n" : dec1252.decode(new Uint8Array([b]));
        if (b !== 10 && (b < 32 || b === 127 || b === 0x81 || b === 0x8d || b === 0x8f || b === 0x90 || b === 0x9d)) ch = "·";
        const attr = k >= 0 ? ` data-i="${k}" class="demo-f"` : "";
        txt += `<span${attr}>${ch.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span>`;
        hx += `<span${attr}>${hex2(b)}</span>` + ((pos + 1) % 8 === 0 ? "\n" : " ");
      });
      textView.innerHTML = txt;
      hexView.innerHTML = hx;
      specView.innerHTML = `<table class="demo-table">${f.fields
        .map(([a, b, what, val], k) => `<tr data-i="${k}" class="demo-f"><td>${a}–${b}</td><td>${what}</td><td><b>${val}</b></td></tr>`)
        .join("")}</table>`;
      root.querySelectorAll(".demo-f").forEach((n) => {
        n.addEventListener("mouseenter", () => show(n.dataset.i));
        n.addEventListener("mouseleave", () => show(null));
      });
      tabs.querySelectorAll("button").forEach((b) => b.classList.toggle("demo-ok", b.dataset.f === current));
    }
    for (const [key, f] of Object.entries(files)) {
      const b = el("button", { type: "button", class: "demo-btn", text: f.label });
      b.dataset.f = key;
      b.addEventListener("click", () => { current = key; render(); });
      tabs.appendChild(b);
    }
    root.append(tabs, views, el("p", { class: "demo-stats", text: "Survolez une zone pour voir les mêmes octets dans les trois vues." }));
    render();
  }

  // ---------------------------------------------------------------- Chapitre 5 : XML et JSON
  const ARRET_KML = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<kml xmlns=\"http://www.opengis.net/kml/2.2\">\n  <Placemark>\n    <name>Yverdon-les-Bains, Faïencerie</name>\n    <description>Bus</description>\n    <Point>\n      <coordinates>6.639541,46.769964</coordinates>\n    </Point>\n  </Placemark>\n</kml>";
  const ARRET_GEOJSON = "{\n  \"type\": \"Feature\",\n  \"properties\": { \"nom\": \"Yverdon-les-Bains, Faïencerie\", \"moyen\": \"Bus\" },\n  \"geometry\": { \"type\": \"Point\", \"coordinates\": [6.639541, 46.769964] }\n}";
  const ARRET_SCHEMA = {
    $schema: "http://json-schema.org/draft-07/schema#",
    title: "Arrêt de transport public (GeoJSON simplifié)",
    type: "object",
    required: ["type", "properties", "geometry"],
    properties: {
      type: { const: "Feature" },
      properties: {
        type: "object",
        required: ["nom", "moyen"],
        properties: {
          nom: { type: "string", minLength: 1 },
          moyen: { enum: ["Bus", "Train", "Tram", "Bateau", "Funiculaire"] },
        },
      },
      geometry: {
        type: "object",
        required: ["type", "coordinates"],
        properties: {
          type: { const: "Point" },
          coordinates: {
            type: "array", minItems: 2, maxItems: 3,
            items: [{ type: "number", minimum: -180, maximum: 180 }, { type: "number", minimum: -90, maximum: 90 }],
          },
        },
      },
    },
  };
  const AJV_URL = "https://cdn.jsdelivr.net/npm/ajv@8.17.1/+esm";
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  // Messages de validation JSON Schema en français (mots-clés les plus courants)
  function frMsg(er) {
    const p = er.params || {};
    switch (er.keyword) {
      case "const": return "doit valoir exactement";
      case "enum": return "valeur non autorisée ; valeurs possibles";
      case "required": return `propriété obligatoire manquante : « ${p.missingProperty} »`;
      case "minItems": return `doit contenir au moins ${p.limit} élément(s)`;
      case "maxItems": return `doit contenir au plus ${p.limit} élément(s)`;
      case "type": return `doit être de type ${p.type}`;
      case "minimum": return `doit être ≥ ${p.limit}`;
      case "maximum": return `doit être ≤ ${p.limit}`;
      case "minLength": return "ne doit pas être vide";
      default: return er.message;
    }
  }

  // Position (ligne, colonne) d'un index dans un texte
  function lineCol(text, pos) {
    const before = text.slice(0, pos).split("\n");
    return [before.length, before[before.length - 1].length + 1];
  }

  // ---------------------------------------------------------------- Éditeur XML / JSON
  function demoEditeur(root) {
    const isXml = root.dataset.format !== "json";
    const initial = isXml ? ARRET_KML : ARRET_GEOJSON;
    const ta = el("textarea", { class: "demo-code", spellcheck: "false", rows: isXml ? "11" : "6" });
    ta.value = initial;
    const badges = el("div", { class: "demo-row" });
    const msg = el("div", { class: "demo-quiz-fb" });
    const tree = el("div", { class: "demo-tree" });
    const breaks = isXml
      ? [
          ["Balise non fermée", (t) => t.replace("</name>", "")],
          ["« & » non échappé", (t) => t.replace("<description>Bus</description>", "<description>Bus & car</description>")],
          ["Attribut sans guillemets", (t) => t.replace('xmlns="http://www.opengis.net/kml/2.2"', "xmlns=http://www.opengis.net/kml/2.2")],
          ["Mauvaise imbrication", (t) => t.replace("</Point>\n  </Placemark>", "</Placemark>\n  </Point>")],
          ["Majuscule", (t) => t.replace("</name>", "</Name>")],
        ]
      : [
          ["Virgule en trop", (t) => t.replace('"moyen": "Bus" }', '"moyen": "Bus", }')],
          ["Guillemet manquant", (t) => t.replace('"nom": "Yverdon', '"nom": Yverdon')],
          ["Type « Pointt »", (t) => t.replace('"Point"', '"Pointt"')],
          ["Latitude supprimée", (t) => t.replace(", 46.769964]", "]")],
          ["Moyen « Avion »", (t) => t.replace('"Bus"', '"Avion"')],
        ];
    const btns = breaks.map(([label, f]) => {
      const b = el("button", { type: "button", class: "demo-btn", text: "Casser : " + label });
      b.addEventListener("click", () => { ta.value = f(ta.value); check(); });
      return b;
    });
    const reset = el("button", { type: "button", class: "demo-btn", text: "Réinitialiser" });
    reset.addEventListener("click", () => { ta.value = initial; check(); });

    let validate = null;
    if (!isXml) {
      import(AJV_URL).then((m) => {
        const Ajv = m.default || m.Ajv;
        validate = new Ajv({ allErrors: true, strict: false }).compile(ARRET_SCHEMA);
        check();
      }).catch(() => { validate = false; check(); });
    }

    const badge = (ok, txt) => `<span class="demo-badge ${ok === null ? "" : ok ? "demo-badge-ok" : "demo-badge-ko"}">${ok === null ? "…" : ok ? "✅" : "❌"} ${txt}</span>`;

    function selectElement(tag, n) {
      const re = new RegExp("<" + tag + "(?=[\\s>/])", "g");
      let m, k = 0;
      while ((m = re.exec(ta.value))) { if (k++ === n) { ta.focus(); ta.setSelectionRange(m.index, m.index + tag.length + 1); return; } }
    }
    function renderTree(doc) {
      const counts = {};
      const walk = (node) => {
        const name = node.nodeName;
        const n = (counts[name] = (counts[name] || 0) + 1) - 1;
        const attrs = [...node.attributes].map((a) => ` <span class="demo-tree-attr">${esc(a.name)}="${esc(a.value)}"</span>`).join("");
        const li = el("li");
        const head = el("span", { class: "demo-tree-el", html: `&lt;${esc(name)}&gt;${attrs}` });
        head.addEventListener("click", (e) => { e.stopPropagation(); selectElement(name, n); });
        li.appendChild(head);
        const kids = el("ul");
        for (const c of node.childNodes) {
          if (c.nodeType === 1) kids.appendChild(walk(c));
          else if (c.nodeType === 3 && c.textContent.trim()) kids.appendChild(el("li", { class: "demo-tree-txt", text: "« " + c.textContent.trim() + " »" }));
        }
        if (kids.children.length) li.appendChild(kids);
        return li;
      };
      tree.innerHTML = "<b>Arbre du document</b> (élément, <span class='demo-tree-attr'>attribut</span>, <span class='demo-tree-txt'>texte</span>) :";
      tree.appendChild(el("ul", { class: "demo-tree-root" }, [walk(doc.documentElement)]));
    }

    function check() {
      const text = ta.value;
      if (isXml) {
        const doc = new DOMParser().parseFromString(text, "application/xml");
        const err = doc.querySelector("parsererror");
        if (err) {
          const raw = (err.textContent || "").replace(/\s+/g, " ").trim();
          // Chrome : « error on line 5 at column 23: … » ; Firefox : « XML Parsing Error: … Line Number 5, Column 23 »
          const m = /error on line (\d+) at column (\d+): ([^]*?)(Below is|$)/i.exec(raw) || /Line Number (\d+), Column (\d+)/i.exec(raw);
          const detail = m ? `ligne ${m[1]}, colonne ${m[2]}${m[3] && !/^\d/.test(m[3]) ? " — " + m[3].trim() : ""}` : raw;
          badges.innerHTML = badge(false, "Bien formé");
          msg.innerHTML = `Erreur de syntaxe XML : <code>${esc(detail.slice(0, 220))}</code>`;
          tree.innerHTML = "<i>Document mal formé : impossible de construire l'arbre. Un logiciel refuserait ce fichier.</i>";
        } else {
          badges.innerHTML = badge(true, "Bien formé");
          msg.innerHTML = "Le document est bien formé : cliquez sur un nœud de l'arbre pour le retrouver dans le texte.";
          renderTree(doc);
        }
        return;
      }
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        const m = /position (\d+)/.exec(e.message);
        const where = m ? ` (ligne ${lineCol(text, +m[1]).join(", colonne ")})` : "";
        badges.innerHTML = badge(false, "Bien formé") + badge(false, "Valide");
        msg.innerHTML = `Erreur de syntaxe JSON${where} : <code>${esc(e.message)}</code>`;
        return;
      }
      if (validate === null) { badges.innerHTML = badge(true, "Bien formé") + badge(null, "Valide (chargement du validateur…)"); msg.textContent = ""; return; }
      if (validate === false) { badges.innerHTML = badge(true, "Bien formé"); msg.textContent = "Validateur indisponible (pas de connexion ?)."; return; }
      const ok = validate(data);
      badges.innerHTML = badge(true, "Bien formé") + badge(ok, "Valide selon le schéma");
      msg.innerHTML = ok
        ? "Le document est bien formé et respecte le schéma."
        : "Bien formé, mais <b>non valide</b> :<ul>" + validate.errors.map((er) => `<li><code>${esc(er.instancePath || "/")}</code> : ${esc(frMsg(er))}${er.params && er.params.allowedValues ? " (" + esc(er.params.allowedValues.join(", ")) + ")" : ""}${er.params && er.params.allowedValue ? " (« " + esc(er.params.allowedValue) + " »)" : ""}</li>`).join("") + "</ul>";
    }
    ta.addEventListener("input", check);
    root.append(ta, badges, msg, el("div", { class: "demo-row" }, [...btns, reset]));
    if (isXml) root.appendChild(tree);
    else root.appendChild(el("details", { class: "demo-details" }, [el("summary", { text: "Le JSON Schema utilisé" }), el("pre", { class: "demo-pre", text: JSON.stringify(ARRET_SCHEMA, null, 2) })]));
    check();
  }

  // ---------------------------------------------------------------- Couleur KML / HTML
  function demoCouleurKml(root) {
    const color = el("input", { type: "color", value: "#0000ff" });
    const alpha = el("input", { type: "range", min: "0", max: "255", value: "115" });
    const kmlIn = el("input", { type: "text", value: "73ff0000", class: "demo-ex-a", maxlength: "8" });
    const swatch = el("div", { class: "demo-swatch demo-checker" }, [el("div", { class: "demo-swatch-fill" })]);
    const out = el("div");
    function show(r, g, b, a) {
      swatch.firstChild.style.background = `rgba(${r},${g},${b},${a / 255})`;
      const html = `#${hex2(r)}${hex2(g)}${hex2(b)}`;
      const kml = `${hex2(a)}${hex2(b)}${hex2(g)}${hex2(r)}`.toLowerCase();
      out.innerHTML = `
        <table class="demo-table">
          <tr><th></th><th>Ordre</th><th>Valeur</th></tr>
          <tr><td>HTML / CSS / QGIS</td><td>rouge · vert · bleu</td><td><code>${html}</code> + opacité ${fmt((100 * a) / 255, 0)} %</td></tr>
          <tr><td><b>KML</b></td><td><b>alpha · bleu · vert · rouge</b></td><td><code><span class="demo-r">${kml.slice(0, 2)}</span>${kml.slice(2, 4)}${kml.slice(4, 6)}${kml.slice(6, 8)}</code></td></tr>
        </table>
        <pre class="demo-pre">&lt;LineStyle&gt;&lt;color&gt;${kml}&lt;/color&gt;&lt;width&gt;4&lt;/width&gt;&lt;/LineStyle&gt;</pre>`;
      return kml;
    }
    function fromPicker() {
      const v = color.value;
      kmlIn.value = show(parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16), +alpha.value);
    }
    function fromKml() {
      const v = kmlIn.value.trim();
      if (!/^[0-9a-fA-F]{8}$/.test(v)) return;
      const [a, b, g, r] = [0, 2, 4, 6].map((i) => parseInt(v.slice(i, i + 2), 16));
      color.value = `#${hex2(r)}${hex2(g)}${hex2(b)}`.toLowerCase();
      alpha.value = a;
      show(r, g, b, a);
    }
    color.addEventListener("input", fromPicker);
    alpha.addEventListener("input", fromPicker);
    kmlIn.addEventListener("input", fromKml);
    root.append(
      el("div", { class: "demo-row" }, [el("span", { text: "Couleur : " }), color, el("span", { text: " Opacité : " }), alpha, swatch]),
      el("div", { class: "demo-row" }, [el("span", { text: "… ou saisissez une couleur KML : " }), kmlIn]),
      out
    );
    fromKml();
  }

  // ---------------------------------------------------------------- GeoJSON sur une carte
  function demoGeojsonCarte(root) {
    lazyDemo(root, "Charger la carte", async () => {
      loadCss(LIBS.maplibreCss);
      await loadScript(LIBS.maplibreJs);
      const wrap = el("div", { class: "demo-split" });
      const ta = el("textarea", { class: "demo-code", spellcheck: "false", rows: "8" });
      ta.value = ARRET_GEOJSON;
      const mapDiv = el("div", { class: "demo-map demo-map-small" });
      wrap.append(ta, mapDiv);
      root.appendChild(wrap);
      const msg = el("div", { class: "demo-quiz-fb" });
      const swap = el("button", { type: "button", class: "demo-btn", text: "⇄ Inverser longitude et latitude" });
      const reset = el("button", { type: "button", class: "demo-btn", text: "Réinitialiser" });
      root.append(el("div", { class: "demo-row" }, [swap, reset]), msg);

      const map = new maplibregl.Map({
        container: mapDiv,
        style: "https://demotiles.maplibre.org/style.json",
        center: [6.6395, 46.77],
        zoom: 13,
        attributionControl: { compact: true },
      });
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }));
      const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false });
      map.on("load", () => {
        mapDiv.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
        map.addSource("swisstopo", {
          type: "raster", tileSize: 256, bounds: [5.9, 45.8, 10.5, 47.8], minzoom: 7,
          tiles: ["https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-farbe/default/current/3857/{z}/{x}/{y}.jpeg"],
          attribution: "© swisstopo",
        });
        map.addLayer({ id: "swisstopo", type: "raster", source: "swisstopo" });
        map.addSource("pt", { type: "geojson", data: JSON.parse(ARRET_GEOJSON) });
        map.addLayer({ id: "pt", type: "circle", source: "pt", paint: { "circle-radius": 9, "circle-color": "#2166ac", "circle-stroke-color": "#fff", "circle-stroke-width": 3 } });
        update(false);
      });
      function update(fly = true) {
        let data;
        try { data = JSON.parse(ta.value); } catch (e) { msg.innerHTML = `❌ JSON mal formé : <code>${esc(e.message)}</code>`; return; }
        const c = data && data.geometry && data.geometry.coordinates;
        if (!Array.isArray(c) || c.length < 2 || typeof c[0] !== "number" || typeof c[1] !== "number") { msg.textContent = "❌ Géométrie illisible : il faut \"coordinates\": [longitude, latitude]."; return; }
        if (Math.abs(c[1]) > 85) { msg.innerHTML = `❌ Latitude ${c[1]} impossible à afficher (valeur hors de −85° à 85°).`; return; }
        map.getSource("pt") && map.getSource("pt").setData(data);
        const inCH = c[0] > 5.9 && c[0] < 10.5 && c[1] > 45.8 && c[1] < 47.8;
        popup.setLngLat(c).setHTML(`<b>${esc((data.properties && data.properties.nom) || "?")}</b><br>lon ${c[0]} · lat ${c[1]}`).addTo(map);
        msg.innerHTML = inCH
          ? "✅ Le point est en Suisse, à Yverdon-les-Bains."
          : `⚠️ Le point n'est plus en Suisse ! Avec <code>[${c[0]}, ${c[1]}]</code>, la longitude vaut ${c[0]}° et la latitude ${c[1]}° : ${Math.abs(c[0] - 46.77) < 1 && Math.abs(c[1] - 6.64) < 1 ? "l'arrêt se retrouve dans la <b>Corne de l'Afrique</b>, entre l'Éthiopie et la Somalie. C'est l'erreur classique de l'ordre [latitude, longitude]." : "vérifiez l'ordre et les valeurs des coordonnées."}`;
        if (fly) map.flyTo({ center: c, zoom: inCH ? 13 : 4, duration: 1500 });
      }
      ta.addEventListener("input", () => update(true));
      swap.addEventListener("click", () => {
        ta.value = ta.value.replace(/"coordinates"\s*:\s*\[\s*([-\d.]+)\s*,\s*([-\d.]+)/, (m, a, b) => `"coordinates": [${b}, ${a}`);
        update(true);
      });
      reset.addEventListener("click", () => { ta.value = ARRET_GEOJSON; update(true); });
    });
  }

  // ---------------------------------------------------------------- Chapitre 6 : normes et interopérabilité
  const DEGRES = {
    norme: ["Norme / standard ouvert", "#2e7d32"],
    communaute: ["Spécification ouverte communautaire", "#1565c0"],
    defacto: ["Standard de fait", "#ef6c00"],
    ferme: ["Format fermé", "#c62828"],
  };
  const CH = "https://regislon.github.io/cfgeo_B4/formats-interfaces/";
  // Dates : uniquement celles qui ont été vérifiées ; sinon champ vide
  const NORMES = [
    ["GeoTIFF", "raster", "OGC", "norme", "spécification 1995 · standard OGC 2019", "02-raster"],
    ["COG", "raster", "OGC", "norme", "standard OGC 2023", "02-raster"],
    ["LAS", "nuage de points", "ASPRS", "norme", "version 1.4 : 2011", "04-3d-nuages-de-points"],
    ["COPC", "nuage de points", "Communauté (Hobu)", "communaute", "version 1.0 : 2021", "04-3d-nuages-de-points"],
    ["E57", "nuage de points", "ASTM (E2807)", "norme", "", "04-3d-nuages-de-points"],
    ["IFC", "BIM", "buildingSMART / ISO 16739", "norme", "", "04-3d-nuages-de-points"],
    ["CityGML", "3D", "OGC", "norme", "1.0 : 2008 · 3.0 : 2021", "04-3d-nuages-de-points"],
    ["3D Tiles", "3D web", "OGC (Community Standard)", "norme", "", "04-3d-nuages-de-points"],
    ["Shapefile", "vecteur", "Esri", "defacto", "description publiée en 1998", "03-vecteur"],
    ["File Geodatabase", "vecteur", "Esri", "ferme", "", "03-vecteur"],
    ["DXF", "vecteur (DAO)", "Autodesk", "defacto", "", "03-vecteur"],
    ["DWG", "vecteur (DAO)", "Autodesk", "ferme", "", "03-vecteur"],
    ["GeoPackage", "vecteur et raster", "OGC", "norme", "standard OGC 2014", "03-vecteur"],
    ["FlatGeobuf", "vecteur", "Communauté", "communaute", "version stable 2020", "03-vecteur"],
    ["GeoParquet", "vecteur", "OGC (groupe de travail)", "communaute", "1.0 : 2023 · normalisation OGC en cours", "03-vecteur"],
    ["PMTiles", "tuiles", "Protomaps (communauté)", "communaute", "", "03-vecteur"],
    ["WKT / WKB", "géométrie", "OGC / ISO 19125", "norme", "", "03-vecteur"],
    ["INTERLIS", "modèle et transfert", "SNV / eCH (Suisse)", "norme", "INTERLIS 1 : 1991 · SN 612030 : 1998", "03-vecteur"],
    ["XML", "langage", "W3C", "norme", "1998", "05-xml-json"],
    ["JSON", "langage", "IETF (RFC 8259) / ECMA", "norme", "", "05-xml-json"],
    ["GML", "vecteur (XML)", "OGC / ISO 19136", "norme", "ISO 19136 : 2007", "05-xml-json"],
    ["KML", "vecteur (XML)", "OGC", "norme", "standard OGC 2008", "05-xml-json"],
    ["GPX", "traces GPS (XML)", "Topografix", "communaute", "", "05-xml-json"],
    ["GeoJSON", "vecteur (JSON)", "IETF (RFC 7946)", "norme", "2016", "05-xml-json"],
    ["JSON-FG", "vecteur (JSON)", "OGC", "norme", "approuvé 2025 · publié 2026", "05-xml-json"],
    ["WMS", "service", "OGC / ISO 19128", "norme", "ISO 19128 : 2005", "08-geoservices"],
    ["WMTS", "service", "OGC", "norme", "", "08-geoservices"],
    ["WFS", "service", "OGC / ISO 19142", "norme", "", "08-geoservices"],
    ["OGC API", "services", "OGC", "norme", "", "08-geoservices"],
    ["STAC", "catalogue", "OGC (Community Standard)", "norme", "approuvé et publié en 2025", "08-geoservices"],
    ["UTF-8", "codage du texte", "IETF (RFC 3629) / Unicode", "norme", "RFC 3629 : 2003", "01-codage-binaire"],
    ["IEEE 754", "nombres à virgule", "IEEE", "norme", "1985", "01-codage-binaire"],
  ];

  function demoNormes(root) {
    const orgs = [...new Set(NORMES.map((n) => n[2].split(/[ /(]/)[0]))].sort((a, b) => a.localeCompare(b, "fr", { sensitivity: "base" }));
    const fOrg = el("select", {}, [el("option", { value: "", text: "Tous les organismes" }), ...orgs.map((o) => el("option", { value: o, text: o }))]);
    const fDeg = el("select", {}, [el("option", { value: "", text: "Tous les degrés" }), ...Object.entries(DEGRES).map(([k, [t]]) => el("option", { value: k, text: t }))]);
    const grid = el("div", { class: "demo-cards" });
    const fiche = el("div", { class: "demo-ifc-info", html: "Cliquez sur un format pour sa fiche." });
    const count = el("span", { class: "demo-stats" });
    function render() {
      grid.innerHTML = "";
      const list = NORMES.filter((n) => (!fOrg.value || n[2].startsWith(fOrg.value)) && (!fDeg.value || n[3] === fDeg.value));
      count.textContent = ` ${list.length} format(s)`;
      list.forEach(([nom, type, org, deg, date, ch]) => {
        const c = el("button", { type: "button", class: "demo-card", style: `border-left-color:${DEGRES[deg][1]}` }, [
          el("b", { text: nom }), el("span", { text: org }),
        ]);
        c.addEventListener("click", () => {
          fiche.innerHTML = `<b>${nom}</b> · ${type}<br>Défini par : <b>${org}</b><br>Degré : <span style="color:${DEGRES[deg][1]};font-weight:700">${DEGRES[deg][0]}</span>` +
            (date ? `<br>Dates : ${date}` : "") + `<br><a href="${CH}${ch}/">Voir le chapitre</a>`;
        });
        grid.appendChild(c);
      });
    }
    fOrg.addEventListener("change", render);
    fDeg.addEventListener("change", render);
    const legend = el("div", { class: "demo-row" }, Object.values(DEGRES).map(([t, col]) =>
      el("span", { class: "demo-legend" }, [el("span", { class: "demo-dot", style: `background:${col}` }), el("span", { text: " " + t })])));
    root.append(el("div", { class: "demo-row" }, [fOrg, fDeg, count]), legend, grid, fiche);
    render();
  }

  // ---------------------------------------------------------------- Trier les formats
  function demoTrier(root) {
    const items = [
      ["GeoPackage", "norme", "Standard ouvert de l'OGC (2014)."],
      ["Shapefile", "defacto", "Défini par Esri seul ; tout le monde l'a adopté parce qu'Esri dominait le marché."],
      ["File Geodatabase", "ferme", "Format d'Esri dont la spécification n'est pas publiée : d'autres logiciels le lisent par rétro-ingénierie."],
      ["GeoJSON", "norme", "Normalisé par l'IETF (RFC 7946)."],
      ["DXF", "defacto", "Défini et documenté par Autodesk ; imposé par la domination d'AutoCAD."],
      ["DWG", "ferme", "Format natif d'AutoCAD, non publié ; lu par d'autres grâce à la rétro-ingénierie."],
      ["FlatGeobuf", "communaute", "Spécification ouverte développée par une communauté de logiciel libre, non normalisée."],
      ["INTERLIS", "norme", "Norme suisse (SNV, eCH), imposée par la législation sur la géoinformation."],
      ["KML", "norme", "Créé par Keyhole/Google, devenu standard OGC en 2008."],
      ["PMTiles", "communaute", "Spécification ouverte publiée par Protomaps, sans organisme de normalisation."],
    ];
    const rows = items.map(([nom, ok, why]) => {
      const sel = el("select", {}, [el("option", { value: "", text: "— choisir —" }), ...Object.entries(DEGRES).map(([k, [t]]) => el("option", { value: k, text: t }))]);
      const fb = el("span", { class: "demo-trier-fb" });
      return { nom, ok, why, sel, fb, row: el("div", { class: "demo-trier-row" }, [el("b", { text: nom }), sel, fb]) };
    });
    const check = el("button", { type: "button", class: "demo-btn", text: "Vérifier" });
    const score = el("div", { class: "demo-stats" });
    check.addEventListener("click", () => {
      let good = 0;
      rows.forEach((r) => {
        const right = r.sel.value === r.ok;
        if (right) good++;
        r.sel.classList.toggle("demo-ok", right);
        r.sel.classList.toggle("demo-ko", !right);
        r.fb.innerHTML = r.sel.value ? (right ? "✅ " : `❌ ${DEGRES[r.ok][0]} — `) + r.why : "";
      });
      score.textContent = `Score : ${good} / ${rows.length}`;
    });
    root.append(el("p", { text: "Classez chaque format selon son degré d'ouverture, puis vérifiez." }), ...rows.map((r) => r.row), el("div", { class: "demo-row" }, [check]), score);
  }

  // ---------------------------------------------------------------- Frise : comment naît un standard
  function demoFrise(root) {
    const FRISES = [
      {
        titre: "JSON-FG (OGC Standard)",
        etapes: [
          ["Rédaction", "Un groupe de travail de l'OGC (Standards Working Group) rédige une extension de GeoJSON."],
          ["2024 · consultation publique", "L'OGC publie le projet (« candidate Standard ») et demande l'avis de tous ; les commentaires sont ouverts jusqu'au 24 juin 2024."],
          ["2 juin 2025 · soumission", "Le texte corrigé est soumis aux membres de l'OGC."],
          ["25 août 2025 · approbation", "Les membres de l'OGC approuvent le standard par un vote."],
          ["30 avril 2026 · publication", "JSON-FG Partie 1 : Core, version 1.0, est publié et librement accessible."],
        ],
      },
      {
        titre: "STAC (OGC Community Standard)",
        etapes: [
          ["Origine", "STAC est développé hors de l'OGC, par une communauté, sur GitHub (radiantearth/stac-spec)."],
          ["2023 · consultation", "L'OGC demande l'avis public sur l'adoption de STAC comme Community Standard."],
          ["2025 · seconde consultation", "Consultation publique sur les projets OGC 25-004 (STAC 1.1.0) et 25-005 (STAC API 1.0.0)."],
          ["9 septembre 2025 · approbation", "Les membres de l'OGC approuvent les deux documents."],
          ["14 octobre 2025 · publication", "STAC devient un OGC Community Standard ; la communauté continue de faire évoluer la spécification."],
        ],
      },
      {
        titre: "Norme ISO (étapes générales)",
        etapes: [
          ["Proposition", "Un membre propose un nouveau sujet (New Work Item Proposal), soumis au vote."],
          ["Projet de travail (WD)", "Un groupe d'experts rédige le texte."],
          ["Projet de comité (CD)", "Le comité technique (p. ex. ISO/TC 211) discute et vote."],
          ["Projet de norme (DIS, FDIS)", "Consultation et vote des organismes nationaux, dont la SNV pour la Suisse."],
          ["Norme internationale (IS)", "La norme est publiée ; elle est payante et révisée périodiquement."],
        ],
      },
    ];
    const tabs = el("div", { class: "demo-row" });
    const line = el("div", { class: "demo-frise" });
    const detail = el("div", { class: "demo-ifc-info" });
    function show(k) {
      const f = FRISES[k];
      tabs.querySelectorAll("button").forEach((b, i) => b.classList.toggle("demo-ok", i === k));
      line.innerHTML = "";
      f.etapes.forEach(([quand, quoi], i) => {
        const step = el("button", { type: "button", class: "demo-step" }, [el("span", { class: "demo-step-n", text: String(i + 1) }), el("span", { text: quand })]);
        step.addEventListener("click", () => {
          line.querySelectorAll(".demo-step").forEach((s) => s.classList.remove("on"));
          step.classList.add("on");
          detail.innerHTML = `<b>${quand}</b><br>${quoi}`;
        });
        line.appendChild(step);
      });
      line.firstChild.click();
    }
    FRISES.forEach((f, k) => {
      const b = el("button", { type: "button", class: "demo-btn", text: f.titre });
      b.addEventListener("click", () => show(k));
      tabs.appendChild(b);
    });
    root.append(tabs, line, detail);
    show(0);
  }

  // ---------------------------------------------------------------- Chapitre 7 : échange de données
  // Interfaces point à point ou format pivot
  function demoPivot(root) {
    const n = el("input", { type: "range", min: "2", max: "12", value: "6" });
    const mode = el("select", {}, [el("option", { value: "p2p", text: "Interfaces point à point" }), el("option", { value: "pivot", text: "Format pivot (INTERLIS)" })]);
    const svgBox = el("div", { class: "demo-pivot" });
    const out = el("div", { class: "demo-stats" });
    const NS = "http://www.w3.org/2000/svg";
    function draw() {
      const k = +n.value, W = 360, c = W / 2, r = 135;
      const pts = Array.from({ length: k }, (_, i) => [c + r * Math.cos((2 * Math.PI * i) / k - Math.PI / 2), c + r * Math.sin((2 * Math.PI * i) / k - Math.PI / 2)]);
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", `0 0 ${W} ${W}`);
      const line = (a, b, cls) => { const l = document.createElementNS(NS, "line"); l.setAttribute("x1", a[0]); l.setAttribute("y1", a[1]); l.setAttribute("x2", b[0]); l.setAttribute("y2", b[1]); l.setAttribute("class", cls); svg.appendChild(l); };
      const node = (p, label, cls) => {
        const g = document.createElementNS(NS, "g");
        const ci = document.createElementNS(NS, "circle"); ci.setAttribute("cx", p[0]); ci.setAttribute("cy", p[1]); ci.setAttribute("r", cls === "hub" ? 30 : 17); ci.setAttribute("class", "demo-pv-" + cls);
        const t = document.createElementNS(NS, "text"); t.setAttribute("x", p[0]); t.setAttribute("y", p[1] + 4); t.setAttribute("text-anchor", "middle"); t.setAttribute("class", "demo-pv-t"); t.textContent = label;
        g.append(ci, t); svg.appendChild(g);
      };
      const p2p = mode.value === "p2p";
      if (p2p) { for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) line(pts[i], pts[j], "demo-pv-l"); }
      else pts.forEach((p) => line(p, [c, c], "demo-pv-l2"));
      if (!p2p) node([c, c], "INTERLIS", "hub");
      pts.forEach((p, i) => node(p, String.fromCharCode(65 + i), "sys"));
      svgBox.innerHTML = "";
      svgBox.appendChild(svg);
      const nb = (k * (k - 1)) / 2;
      out.innerHTML = `${k} systèmes · point à point : <b>${nb}</b> interface${nb > 1 ? "s" : ""} (n×(n−1)/2) · format pivot : <b>${k}</b> interface${k > 1 ? "s" : ""}` +
        `<br>Si le système A change de logiciel : il faut refaire <b>${p2p ? k - 1 : 1}</b> interface${(p2p ? k - 1 : 1) > 1 ? "s" : ""}.`;
    }
    n.addEventListener("input", draw);
    mode.addEventListener("change", draw);
    root.append(el("div", { class: "demo-row" }, [el("span", { text: "Nombre de systèmes : " }), n, mode]), svgBox, out);
    draw();
  }

  // Mini-ETL graphique (style FME) : une chaîne données initiales → transformateurs → résultat,
  // appliquée à cinq bâtiments réels de swissBUILDINGS3D. Recalcul à chaque modification.
  const ETL_SRC = [
    { UUID: "{0FB0172F-593E-4E1C-8817-6E3F36D4C954}", OBJEKTART: "Gebaeude Einzelhaus", NAME_KOMPLETT: "Salle omnisports des Isles", GESAMTHOEHE: null, ZMIN: 430.34, ZMAX: 445.12 },
    { UUID: "{55F72582-2831-41E3-88D5-09900F76CE3F}", OBJEKTART: "Hochhaus", NAME_KOMPLETT: "", GESAMTHOEHE: null, ZMIN: 431.17, ZMAX: 478.51 },
    { UUID: "{B98D6987-7E3B-4D85-AFC1-8ED0E64C92E2}", OBJEKTART: "Im Bau", NAME_KOMPLETT: "", GESAMTHOEHE: null, ZMIN: 430.34, ZMAX: 445.59 },
    { UUID: "{64935DEE-E29A-447C-876B-B2F995EB2F0E}", OBJEKTART: "Gebaeude Einzelhaus", NAME_KOMPLETT: "", GESAMTHOEHE: null, ZMIN: 431.03, ZMAX: 453.10 },
    { UUID: "{AE2C2556-E0A7-4544-A565-C0DE5B354D7D}", OBJEKTART: "Gebaeude Einzelhaus", NAME_KOMPLETT: "", GESAMTHOEHE: null, ZMIN: 430.13, ZMAX: 451.30 },
  ];
  const ETL_GENRES = ["Bâtiment", "Immeuble de grande hauteur", "En construction"];
  // [champ, type, obligatoire, description]
  const ETL_TARGET = [
    ["uuid", "texte", true, "identifiant {XXXXXXXX-…}"],
    ["genre", "liste", true, ETL_GENRES.join(" / ")],
    ["nom", "texte", false, "NULL si inconnu (pas de chaîne vide)"],
    ["hauteur", "nombre", true, "hauteur du bâtiment en m"],
    ["altitude_sol", "nombre", true, "altitude du pied du bâtiment en m"],
  ];
  const ETL_TYPES = {
    rename: { icon: "✎", name: "Renommer", fme: "AttributeRenamer", help: "Change le nom d'un ou plusieurs champs." },
    map: { icon: "⇄", name: "Traduire des valeurs", fme: "ValueMapper", help: "Remplace chaque valeur d'un champ selon une table de correspondance." },
    calc: { icon: "∑", name: "Calculer", fme: "AttributeCreator", help: "Crée un champ à partir d'un calcul sur d'autres champs." },
    nullify: { icon: "∅", name: "Vide → NULL", fme: "NullAttributeMapper", help: "Remplace les chaînes vides d'un champ par NULL." },
    filter: { icon: "⧩", name: "Filtrer", fme: "Tester", help: "Ne laisse passer que les objets qui respectent une condition ; les autres sont écartés." },
  };
  function etlNewNode(type) {
    const cfg = {
      rename: { pairs: [{ from: "", to: "" }] },
      map: { field: "", out: "", table: {} },
      calc: { out: "", a: "", op: "-", b: "" },
      nullify: { field: "" },
      filter: { field: "", cond: "notempty", value: "" },
    }[type];
    return { type, cfg };
  }
  const ETL_ID = Symbol("id");
  function etlRun(node, feats) {
    const c = node.cfg;
    const out = [], drop = [];
    for (const f0 of feats) {
      let f = { ...f0 };
      if (node.type === "rename") {
        const g = {};
        const map = Object.fromEntries(c.pairs.filter((p) => p.from && p.to.trim()).map((p) => [p.from, p.to.trim()]));
        for (const [k, v] of Object.entries(f)) g[map[k] || k] = v;
        g[ETL_ID] = f[ETL_ID];
        f = g;
      } else if (node.type === "map" && c.field && c.field in f) {
        const v = f[c.field];
        const t = c.table[String(v)];
        f[(c.out || "").trim() || c.field] = t !== undefined && t !== "" ? t : v;
      } else if (node.type === "calc" && c.out.trim() && c.a) {
        const a = f[c.a], b = f[c.b];
        let v = null;
        if (c.op === "=") v = a === undefined ? null : a;
        else if (typeof a === "number" && typeof b === "number") v = Math.round((c.op === "-" ? a - b : a + b) * 100) / 100;
        f[c.out.trim()] = v;
      } else if (node.type === "nullify" && c.field && f[c.field] === "") {
        f[c.field] = null;
      } else if (node.type === "filter" && c.field) {
        const v = f[c.field];
        const empty = v === null || v === undefined || v === "";
        const ok = c.cond === "notempty" ? !empty : c.cond === "empty" ? empty : c.cond === "eq" ? String(v) === c.value : String(v) !== c.value;
        if (!ok) { drop.push(f); continue; }
      }
      out.push(f);
    }
    return { out, drop };
  }
  function etlSummary(node) {
    const c = node.cfg;
    const p = {
      rename: () => c.pairs.filter((x) => x.from && x.to).map((x) => `${x.from} → ${x.to}`).join(", "),
      map: () => c.field ? `${c.field}${c.out && c.out !== c.field ? " → " + c.out : ""} (${Object.values(c.table).filter(Boolean).length} valeur(s))` : "",
      calc: () => c.out && c.a ? `${c.out} = ${c.a}${c.op === "=" ? "" : (c.op === "-" ? " − " : " + ") + (c.b || "?")}` : "",
      nullify: () => c.field,
      filter: () => c.field ? `${c.field} ${{ notempty: "non vide", empty: "vide", eq: "= " + c.value, ne: "≠ " + c.value }[c.cond]}` : "",
    }[node.type]();
    return p || "à configurer…";
  }
  function etlValidate(f) {
    const errs = [];
    for (const [name, type, req] of ETL_TARGET) {
      const v = f[name];
      if (v === undefined) { if (req) errs.push(`champ « ${name} » absent`); continue; }
      if (v === null) { if (req) errs.push(`« ${name} » obligatoire mais NULL`); continue; }
      if (v === "") { errs.push(name === "nom" ? "« nom » : chaîne vide, le modèle attend NULL" : `« ${name} » obligatoire mais vide`); continue; }
      if (type === "nombre" && typeof v !== "number") { errs.push(`« ${name} » : texte dans un champ numérique`); continue; }
      if (name === "uuid" && !/^\{[0-9A-F-]{36}\}$/.test(v)) errs.push("« uuid » : pas un identifiant UUID");
      if (name === "genre" && !ETL_GENRES.includes(v)) errs.push(`« genre » : « ${v} » n'est pas une valeur de la liste`);
      if (name === "hauteur" && (v <= 0 || v > 150)) errs.push(`« hauteur » = ${v} m : invraisemblable`);
      if (name === "altitude_sol" && (v < 190 || v > 4700)) errs.push(`« altitude_sol » = ${v} m : hors de la Suisse`);
    }
    return errs;
  }
  function demoEtl(root) {
    let nodes = [];
    let selected = -1;   // nœud configuré
    let inspect = 0;     // flèche inspectée (0 = données initiales)
    let dragFrom = null; // { kind: "new", type } ou { kind: "move", index }

    const show = (v) => (v === null ? "<i>NULL</i>" : v === "" ? "<i>(vide)</i>" : esc(v));
    const mission = el("div", { class: "demo-ifc-info", html:
      "<b>🎯 Mission</b> : livrer les 5 bâtiments sources dans la couche cible <code>batiments</code>, <b>sans en perdre aucun</b>. " +
      "Glissez des transformateurs de la palette dans la chaîne (ou cliquez dessus), configurez-les, et regardez les objets passer." +
      `<table class="demo-table"><tr><th>Champ cible</th><th>Type</th><th></th><th>Contenu attendu</th></tr>${ETL_TARGET.map(([n, t, r, d]) =>
        `<tr><td><code>${n}</code></td><td>${t}</td><td>${r ? "obligatoire" : "facultatif"}</td><td>${esc(d)}</td></tr>`).join("")}</table>` });
    const palette = el("div", { class: "demo-etl-palette" });
    const canvas = el("div", { class: "demo-etl-canvas" });
    const config = el("div", { class: "demo-etl-config" });
    const inspector = el("div", { class: "demo-etl-inspector" });
    const status = el("div", { class: "demo-quiz-fb" });
    const reset = el("button", { type: "button", class: "demo-btn", text: "↺ Recommencer" });

    for (const [type, t] of Object.entries(ETL_TYPES)) {
      const b = el("button", { type: "button", class: "demo-etl-tool", draggable: "true", title: `${t.help} (équivalent FME : ${t.fme})`, html: `<span class="demo-etl-ico">${t.icon}</span> ${t.name}` });
      b.addEventListener("click", () => { nodes.push(etlNewNode(type)); selected = nodes.length - 1; inspect = nodes.length; render(); });
      b.addEventListener("dragstart", (e) => { dragFrom = { kind: "new", type }; e.dataTransfer.setData("text/plain", type); e.dataTransfer.effectAllowed = "copyMove"; });
      palette.append(b);
    }
    reset.addEventListener("click", () => { nodes = []; selected = -1; inspect = 0; render(); });

    function compute() {
      const edges = [ETL_SRC.map((f, i) => ({ ...f, [ETL_ID]: i }))];
      const drops = [];
      nodes.forEach((n) => { const r = etlRun(n, edges[edges.length - 1]); edges.push(r.out); drops.push(r.drop); });
      const last = edges[edges.length - 1];
      const ok = [], ko = [];
      last.forEach((f) => { const e = etlValidate(f); (e.length ? ko : ok).push({ f, e }); });
      return { edges, drops, ok, ko };
    }

    function insertAt(pos) {
      if (!dragFrom) return;
      if (dragFrom.kind === "new") { nodes.splice(pos, 0, etlNewNode(dragFrom.type)); selected = pos; inspect = pos + 1; }
      else {
        const [n] = nodes.splice(dragFrom.index, 1);
        const p = dragFrom.index < pos ? pos - 1 : pos;
        nodes.splice(p, 0, n); selected = p; inspect = p + 1;
      }
      dragFrom = null;
      render();
    }

    function arrow(pos, count, dropCount) {
      const a = el("button", { type: "button", class: "demo-etl-arrow" + (inspect === pos ? " on" : ""), title: "Inspecter les objets à cet endroit de la chaîne",
        html: `<span class="demo-etl-count">${count}</span><span class="demo-etl-line">⟶</span>${dropCount ? `<span class="demo-etl-drop">${dropCount} écarté(s)</span>` : ""}` });
      a.addEventListener("click", () => { inspect = pos; render(); });
      a.addEventListener("dragover", (e) => { e.preventDefault(); a.classList.add("demo-etl-target"); });
      a.addEventListener("dragleave", () => a.classList.remove("demo-etl-target"));
      a.addEventListener("drop", (e) => { e.preventDefault(); insertAt(pos); });
      return a;
    }

    function box(cls, title, sub, extra = []) {
      return el("div", { class: "demo-etl-node " + cls }, [el("div", { class: "demo-etl-title", html: title }), el("div", { class: "demo-etl-sub", html: sub }), ...extra]);
    }

    function fieldSelect(fields, value, onChange, empty = "— champ —") {
      const s = el("select", {}, [el("option", { value: "", text: empty }), ...fields.map((f) => el("option", { value: f, text: f }))]);
      s.value = fields.includes(value) ? value : "";
      s.addEventListener("change", () => onChange(s.value));
      return s;
    }
    function textInput(value, onChange, ph = "") {
      const i = el("input", { type: "text", value, placeholder: ph, size: "14" });
      i.addEventListener("change", () => onChange(i.value));
      return i;
    }

    function renderConfig(res) {
      config.innerHTML = "";
      if (selected < 0 || !nodes[selected]) {
        config.append(el("p", { class: "demo-etl-hint", text: "Cliquez sur un transformateur de la chaîne pour le configurer." }));
        return;
      }
      const node = nodes[selected], c = node.cfg, t = ETL_TYPES[node.type];
      const input = res.edges[selected];
      const fields = [...new Set(input.flatMap((f) => Object.keys(f)))];
      const upd = () => render();
      const head = el("div", { class: "demo-row" }, [el("b", { html: `${t.icon} ${t.name}` }), el("span", { class: "demo-etl-hint", text: `${t.help} FME : ${t.fme}.` })]);
      const del = el("button", { type: "button", class: "demo-btn", text: "✕ Supprimer" });
      del.addEventListener("click", () => { nodes.splice(selected, 1); selected = -1; inspect = Math.min(inspect, nodes.length); render(); });
      const body = el("div", { class: "demo-etl-form" });
      if (node.type === "rename") {
        c.pairs.forEach((p, i) => {
          const rm = el("button", { type: "button", class: "demo-btn", text: "−", title: "Retirer cette ligne" });
          rm.addEventListener("click", () => { c.pairs.splice(i, 1); if (!c.pairs.length) c.pairs.push({ from: "", to: "" }); upd(); });
          body.append(el("div", { class: "demo-row" }, [fieldSelect(fields, p.from, (v) => { p.from = v; upd(); }), el("span", { text: "→" }), textInput(p.to, (v) => { p.to = v; upd(); }, "nouveau nom"), rm]));
        });
        const add = el("button", { type: "button", class: "demo-btn", text: "+ un champ" });
        add.addEventListener("click", () => { c.pairs.push({ from: "", to: "" }); upd(); });
        body.append(add);
      } else if (node.type === "map") {
        body.append(el("div", { class: "demo-row" }, [el("span", { text: "Champ :" }), fieldSelect(fields, c.field, (v) => { c.field = v; c.table = {}; upd(); }),
          el("span", { text: "écrire dans :" }), textInput(c.out, (v) => { c.out = v; upd(); }, c.field || "même champ")]));
        if (c.field) {
          const vals = [...new Set(input.map((f) => f[c.field]).filter((v) => v !== undefined).map(String))];
          const dl = "etl-genres-" + Math.random().toString(36).slice(2);
          body.append(el("datalist", { id: dl }, ETL_GENRES.map((g) => el("option", { value: g }))));
          const tb = el("table", { class: "demo-table" }, [el("tr", { html: "<th>Valeur source</th><th>Valeur cible</th>" })]);
          vals.forEach((v) => {
            const i = el("input", { type: "text", list: dl, value: c.table[v] || "", placeholder: "(inchangée)", size: "24" });
            i.addEventListener("change", () => { c.table[v] = i.value; upd(); });
            tb.append(el("tr", {}, [el("td", { html: v === "" ? "<i>(vide)</i>" : `<code>${esc(v)}</code>` }), el("td", {}, [i])]));
          });
          body.append(tb);
        }
      } else if (node.type === "calc") {
        const op = el("select", {}, [["-", "−"], ["+", "+"], ["=", "(copier)"]].map(([v, x]) => el("option", { value: v, text: x })));
        op.value = c.op;
        op.addEventListener("change", () => { c.op = op.value; upd(); });
        const row = [textInput(c.out, (v) => { c.out = v; upd(); }, "nouveau champ"), el("span", { text: "=" }), fieldSelect(fields, c.a, (v) => { c.a = v; upd(); }), op];
        if (c.op !== "=") row.push(fieldSelect(fields, c.b, (v) => { c.b = v; upd(); }));
        body.append(el("div", { class: "demo-row" }, row));
      } else if (node.type === "nullify") {
        body.append(el("div", { class: "demo-row" }, [el("span", { text: "Champ :" }), fieldSelect(fields, c.field, (v) => { c.field = v; upd(); })]));
      } else if (node.type === "filter") {
        const cond = el("select", {}, [["notempty", "n'est pas vide"], ["empty", "est vide"], ["eq", "est égal à"], ["ne", "est différent de"]].map(([v, x]) => el("option", { value: v, text: x })));
        cond.value = c.cond;
        cond.addEventListener("change", () => { c.cond = cond.value; upd(); });
        const row = [el("span", { text: "Garder si" }), fieldSelect(fields, c.field, (v) => { c.field = v; upd(); }), cond];
        if (c.cond === "eq" || c.cond === "ne") row.push(textInput(c.value, (v) => { c.value = v; upd(); }, "valeur"));
        body.append(el("div", { class: "demo-row" }, row));
      }
      config.append(head, body, el("div", { class: "demo-row" }, [del]));
    }

    function renderInspector(res) {
      const feats = res.edges[inspect] || [];
      const prev = inspect > 0 ? res.edges[inspect - 1] : null;
      const where = inspect === 0 ? "données initiales (sources)" : `après « ${ETL_TYPES[nodes[inspect - 1].type].name} »`;
      const fields = [...new Set(feats.flatMap((f) => Object.keys(f)))];
      let html = `<p><b>🔍 Inspecteur</b> : ${feats.length} objet(s), ${where}. <span class="demo-etl-hint">Les cellules modifiées par cette étape sont surlignées.</span></p>`;
      if (!feats.length) { inspector.innerHTML = html; return; }
      html += `<div class="demo-scroll"><table class="demo-table"><tr>${fields.map((k) => `<th>${esc(k)}</th>`).join("")}</tr>`;
      feats.forEach((f) => {
        const p = prev && prev.find((g) => g[ETL_ID] === f[ETL_ID]);
        html += "<tr>" + fields.map((k) => {
          const changed = p && (!(k in p) || p[k] !== f[k]);
          return `<td class="${changed ? "demo-hl" : ""}">${k in f ? show(f[k]) : ""}</td>`;
        }).join("") + "</tr>";
      });
      inspector.innerHTML = html + "</table></div>";
    }

    function render() {
      const res = compute();
      canvas.innerHTML = "";
      canvas.append(box("demo-etl-reader", "📂 Données initiales", "sources · swissBUILDINGS3D<br><code>Floor</code>"));
      canvas.append(arrow(0, res.edges[0].length, 0));
      nodes.forEach((n, i) => {
        const t = ETL_TYPES[n.type];
        const configured = etlSummary(n) !== "à configurer…";
        const b = box("demo-etl-tr" + (selected === i ? " on" : "") + (configured ? "" : " todo"), `${t.icon} ${t.name}`, esc(etlSummary(n)));
        b.setAttribute("draggable", "true");
        b.setAttribute("tabindex", "0");
        b.addEventListener("click", () => { selected = i; inspect = i + 1; render(); });
        b.addEventListener("keydown", (e) => { if (e.key === "Enter") { selected = i; inspect = i + 1; render(); } });
        b.addEventListener("dragstart", (e) => { dragFrom = { kind: "move", index: i }; e.dataTransfer.setData("text/plain", "move"); });
        canvas.append(b, arrow(i + 1, res.edges[i + 1].length, res.drops[i].length));
      });
      const ok = res.ok.length, ko = res.ko.length;
      canvas.append(box("demo-etl-writer", "💾 Résultat", "données finales · couche<br><code>batiments</code>", [
        el("div", { class: "demo-etl-ports", html: `<span class="demo-etl-ok">✔ ${ok} valide(s)</span><span class="demo-etl-ko">✖ ${ko} rejeté(s)</span>` })]));

      renderConfig(res);
      renderInspector(res);

      const lost = ETL_SRC.length - ok - ko;
      if (ok === ETL_SRC.length) {
        status.innerHTML = "✅ <b>Mission accomplie</b> : 5 objets initiaux, 5 objets finaux valides, 0 rejeté. Votre chaîne fait le même travail que le schema mapping du fil rouge.";
      } else {
        const reasons = {};
        res.ko.forEach(({ e }) => e.forEach((x) => (reasons[x] = (reasons[x] || 0) + 1)));
        status.innerHTML = `<b>Bilan du résultat</b> : ${ok} / ${ETL_SRC.length} objets valides` +
          (lost ? ` · ⚠️ <b>${lost} objet(s) perdu(s)</b> en route (un filtre les a écartés : comptez toujours avant / après !)` : "") +
          (ko ? `<ul>${Object.entries(reasons).map(([r, n]) => `<li>${esc(r)} <span class="demo-etl-hint">(${n} objet${n > 1 ? "s" : ""})</span></li>`).join("")}</ul>` : "");
      }
    }

    root.append(mission, el("p", { html: "<b>Palette</b> <span class=\"demo-etl-hint\">(glisser sur une flèche de la chaîne, ou cliquer pour ajouter à la fin)</span>" }), palette,
      canvas, status, config, inspector, el("div", { class: "demo-row" }, [reset]));
    render();
  }

  // Simulateur d'incompatibilités
  function demoIncompat(root) {
    const tabs = el("div", { class: "demo-row" });
    const body = el("div");
    const cases = {
      "Texte → numérique": () => {
        const data = ["12", "12a", "K-045", "7", "12b"];
        const strat = el("select", {}, [
          el("option", { value: "direct", text: "Conversion directe en entier" }),
          el("option", { value: "digits", text: "Ne garder que les chiffres" }),
          el("option", { value: "keep", text: "Entier + champ texte « numero_original »" }),
        ]);
        const out = el("div");
        const runIt = () => {
          const rows = data.map((d) => {
            if (strat.value === "direct") { const ok = /^\d+$/.test(d); return [d, ok ? d : "ERREUR", ok ? "" : "pas un entier", ""]; }
            const digits = (d.match(/\d+/) || [""])[0];
            return [d, digits || "ERREUR", digits ? "" : "aucun chiffre", strat.value === "keep" ? d : ""];
          });
          const counts = {};
          rows.forEach((r) => { counts[r[1]] = (counts[r[1]] || 0) + 1; });
          out.innerHTML = `<table class="demo-table"><tr><th>Numéro source (texte)</th><th>Numéro cible (entier)</th><th>Problème</th>${strat.value === "keep" ? "<th>numero_original</th>" : ""}</tr>` +
            rows.map(([a, b, pb, keep]) => {
              const dup = b !== "ERREUR" && counts[b] > 1 && strat.value !== "keep";
              const msg = pb || (dup ? "doublon : information perdue" : "");
              return `<tr><td>${a}</td><td class="${msg ? "demo-cell-ko" : "demo-cell-ok"}">${b}</td><td>${msg}</td>${strat.value === "keep" ? `<td>${keep}</td>` : ""}</tr>`;
            }).join("") + "</table>" +
            (strat.value === "keep" ? "<p>✅ Le numéro d'origine est conservé dans un champ texte supplémentaire : aucune information perdue.</p>" : "<p>❌ Des chambres deviennent impossibles à distinguer ou à transférer.</p>");
        };
        strat.addEventListener("change", runIt);
        body.append(el("p", { text: "Numéros de chambres d'un cadastre des conduites, à transférer dans un système qui n'accepte que des entiers." }), el("div", { class: "demo-row" }, [el("span", { text: "Stratégie : " }), strat]), out);
        runIt();
      },
      "Identifiants PFP3": () => {
        const data = [["Yverdon-les-Bains", "VD0100000001", "1234"], ["Yverdon-les-Bains", "VD0100000001", "1235"], ["Grandson", "VD0200000005", "1234"], ["Orbe", "VD0300000002", "1234"]];
        const key = el("select", {}, [el("option", { value: "num", text: "Identifiant = numéro seul" }), el("option", { value: "comp", text: "Identifiant = domaine de numérotation + numéro" })]);
        const out = el("div");
        const runIt = () => {
          const ids = data.map((d) => (key.value === "num" ? d[2] : `${d[1]} / ${d[2]}`));
          const counts = {};
          ids.forEach((i) => { counts[i] = (counts[i] || 0) + 1; });
          out.innerHTML = `<table class="demo-table"><tr><th>Commune</th><th>Domaine</th><th>Numéro</th><th>Identifiant dans la base centrale</th></tr>` +
            data.map((d, i) => `<tr><td>${d[0]}</td><td>${d[1]}</td><td>${d[2]}</td><td class="${counts[ids[i]] > 1 ? "demo-cell-ko" : "demo-cell-ok"}">${ids[i]}${counts[ids[i]] > 1 ? " (doublon !)" : ""}</td></tr>`).join("") + "</table>" +
            (key.value === "num" ? "<p>❌ Le numéro 1234 existe dans trois communes : impossible d'en faire un identifiant à l'échelle du canton.</p>" : "<p>✅ Le couple domaine + numéro est unique partout. <i>Valeurs fictives.</i></p>");
        };
        key.addEventListener("change", runIt);
        body.append(el("p", { text: "Points fixes PFP3 de plusieurs communes agrégés dans une base cantonale." }), el("div", { class: "demo-row" }, [key]), out);
        runIt();
      },
      "Polyligne → surface": () => {
        const w = el("input", { type: "range", min: "0", max: "14", value: "0" });
        const lab = el("span", { class: "demo-strong" });
        const box = el("div", { class: "demo-pivot" });
        const runIt = () => {
          const width = +w.value;
          lab.textContent = width ? ` tampon de ${width / 2} m de part et d'autre de l'axe` : " (axe seul, comme dans swissTLM3D)";
          box.innerHTML = `<svg viewBox="0 0 360 200">
            <path d="M10,120 L120,118 L180,95 L230,60 L350,40 M180,95 L200,190" class="demo-pv-mo"/>
            <path d="M10,112 L118,110 L170,90 L225,52 L350,32 L350,48 L236,68 L196,96 L212,190 L188,190 L172,104 L122,126 L10,128 Z" class="demo-pv-surf"/>
            <path d="M10,120 L120,118 L180,95 L230,60 L350,40 M180,95 L200,190" class="demo-pv-axe" style="stroke-width:${Math.max(1.5, width * 1.1)};stroke-opacity:${width ? 0.55 : 1}"/>
            <text x="12" y="20" class="demo-pv-t2">gris : surface de route mesurée (MO) · bleu : axe ${width ? "+ tampon" : ""}</text></svg>`;
        };
        w.addEventListener("input", runIt);
        body.append(el("p", { text: "La route est une ligne (axe) dans swissTLM3D, une surface dans la couverture du sol de la MO. Élargissez l'axe par un tampon : la forme ne correspond jamais exactement, surtout au carrefour." }),
          el("div", { class: "demo-row" }, [el("span", { text: "Largeur : " }), w, lab]), box);
        runIt();
      },
    };
    Object.keys(cases).forEach((name, i) => {
      const b = el("button", { type: "button", class: "demo-btn", text: name });
      b.addEventListener("click", () => { tabs.querySelectorAll("button").forEach((x) => x.classList.toggle("demo-ok", x === b)); body.innerHTML = ""; cases[name](); });
      tabs.appendChild(b);
      if (i === 0) setTimeout(() => b.click(), 0);
    });
    root.append(tabs, body);
  }

  // Exercice Normat en ligne : table de correspondance des valeurs
  const NORMAT_TGT = ["Activités touristiques", "Agricole", "Agricole protégée", "Agricole spécialisée", "Aire forestière", "Aéroport / aérodrome", "Centre de localité (zone village)", "Domaine publique", "Extraction et dépôt de matériaux", "Ferroviaire", "Habitation faible densité", "Habitation forte densité", "Habitation moyenne densité", "Habitation très faible densité", "Hameau", "Industrielle", "Installations (para-) publiques", "Intermédiaire", "Militaire", "Naturelle protégée", "Options", "Para-agricole", "Piste de ski", "Site construit protégé", "Sport et loisirs", "Verdure", "Viticole", "Viticole protégée"];
  // Mapping « proposé par une IA » : [source, proposition, juste ?, valeur correcte, explication]
  const NORMAT_IA = [
    ["Zone agricole 16 LAT", "Agricole", true, "Agricole", "Correspondance directe."],
    ["Zone d'habitation de forte densité 15 LAT", "Habitation moyenne densité", false, "Habitation forte densité", "La valeur « Habitation forte densité » existe dans Normat 1 : l'IA a changé le sens."],
    ["Zone d'aérodrome 18 LAT", "Aéroport / aérodrome", true, "Aéroport / aérodrome", "Correspondance directe."],
    ["Zone viticole protégée 16 LAT", "Viticole", false, "Viticole protégée", "Normat 1 a une valeur « Viticole protégée » : en choisissant « Viticole », on perd la protection."],
    ["Zone militaire 18 LAT", "Zone militaire", false, "Militaire", "« Zone militaire » n'existe pas dans Normat 1 : l'IA a inventé une valeur. La bonne valeur est « Militaire »."],
    ["Zone ferroviaire 15 LAT", "Ferroviaire", true, "Ferroviaire", "Correspondance directe."],
    ["Zone de verdure 15 LAT", "Naturelle protégée", false, "Verdure", "Contresens : une zone de verdure (parc, espace vert en zone à bâtir) n'est pas une zone naturelle protégée. Normat 1 a la valeur « Verdure »."],
    ["Zone affectée à des besoins publics 15 LAT", "Installations (para-) publiques", true, "Installations (para-) publiques", "Correspondance juste, même si les libellés diffèrent."],
    ["Zone d'extraction et de dépôt de matériaux 18 LAT", "Industrielle", false, "Extraction et dépôt de matériaux", "Normat 1 a une valeur exacte : « Extraction et dépôt de matériaux »."],
    ["Zone de site construit protégé 17 LAT", "Site construit protégé", true, "Site construit protégé", "Correspondance directe."],
    ["Alignement", "Domaine publique", false, "∅", "Un alignement est une ligne (limite des constructions le long d'une route), pas une zone : il n'a pas d'équivalent dans TYPE_PRINCIPAL."],
    ["Zone de protection de la nature et du paysage 17 LAT", "Naturelle protégée", true, "Naturelle protégée", "Correspondance juste."],
  ];

  function demoNormat(root) {
    const KEY = "cfgeo-normat-ia-v1";
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { saved = {}; }
    const label = (t) => (t === "∅" ? "(aucune correspondance)" : t);
    const rows = NORMAT_IA.map(([src, prop], i) => {
      const name = "normat-ia-" + i;
      const rOk = el("input", { type: "radio", name, value: "ok" });
      const rKo = el("input", { type: "radio", name, value: "ko" });
      const sel = el("select", {}, [el("option", { value: "", text: "— valeur correcte ? —" }), el("option", { value: "∅", text: "(aucune correspondance)" }), ...NORMAT_TGT.map((t) => el("option", { value: t, text: t }))]);
      const fb = el("td", { class: "demo-normat-fb", colspan: "3" });
      const st = saved[i] || {};
      if (st.v === "ok") rOk.checked = true;
      if (st.v === "ko") rKo.checked = true;
      sel.value = st.c || "";
      const tr = el("tr", {}, [
        el("td", { text: src }),
        el("td", {}, [el("b", { text: prop })]),
        el("td", { class: "demo-normat-verdict" }, [el("label", {}, [rOk, document.createTextNode(" Juste")]), el("label", {}, [rKo, document.createTextNode(" Faux")]), el("br"), sel]),
      ]);
      const trFb = el("tr", { class: "demo-normat-fbrow", hidden: "" }, [fb]);
      const sync = () => { sel.disabled = !rKo.checked; save(); clear(); };
      [rOk, rKo].forEach((r) => r.addEventListener("change", sync));
      sel.addEventListener("change", () => { save(); clear(); });
      sel.disabled = !rKo.checked;
      return { rOk, rKo, sel, fb, tr, trFb };
    });
    function save() {
      const st = {};
      rows.forEach((r, i) => { st[i] = { v: r.rOk.checked ? "ok" : r.rKo.checked ? "ko" : "", c: r.sel.value }; });
      try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* stockage indisponible */ }
    }
    const score = el("div", { class: "demo-quiz-fb" });
    function clear() { rows.forEach((r) => { r.fb.textContent = ""; r.tr.className = ""; r.trFb.className = "demo-normat-fbrow"; r.trFb.hidden = true; }); score.textContent = ""; }
    const check = el("button", { type: "button", class: "demo-btn", text: "Vérifier mes réponses" });
    const reset = el("button", { type: "button", class: "demo-btn", text: "Recommencer" });
    check.addEventListener("click", () => {
      let good = 0, todo = 0;
      rows.forEach((r, i) => {
        const [, prop, ok, correct, why] = NORMAT_IA[i];
        r.trFb.hidden = false;
        if (!r.rOk.checked && !r.rKo.checked) { todo++; r.tr.className = ""; r.trFb.className = "demo-normat-fbrow"; r.fb.textContent = "↑ À traiter"; return; }
        let right, msg;
        if (ok) {
          right = r.rOk.checked;
          msg = right ? "✔ Juste. " + why : "✘ La proposition « " + prop + " » était juste. " + why;
        } else if (r.rOk.checked) {
          right = false; msg = "✘ La proposition est fausse. " + why;
        } else {
          right = r.sel.value === correct;
          msg = right ? "✔ Bien vu. " + why : (r.sel.value ? "✘ Oui, c'est faux, mais la bonne valeur est « " + label(correct) + " ». " : "✘ Oui, c'est faux : choisissez la valeur correcte. ") + (r.sel.value ? why : "");
        }
        if (right) good++;
        r.tr.className = r.trFb.className = "demo-normat-fbrow " + (right ? "demo-cell-ok" : "demo-cell-ko-row");
        r.tr.className = right ? "demo-cell-ok" : "demo-cell-ko-row";
        r.fb.textContent = msg;
      });
      score.innerHTML = `<b>${good} / ${rows.length}</b> lignes correctement contrôlées` + (todo ? ` · ${todo} ligne(s) pas encore traitée(s)` : "") + (good === rows.length ? " · bravo, la table est prête à être enregistrée." : "");
    });
    reset.addEventListener("click", () => { rows.forEach((r) => { r.rOk.checked = false; r.rKo.checked = false; r.sel.value = ""; r.sel.disabled = true; }); save(); clear(); });
    const table = el("div", { class: "demo-scroll demo-normat" }, [el("table", { class: "demo-table" }, [
      el("tr", { html: "<th>vd_Designation (Normat 2)</th><th>Proposition de l'IA (Normat 1)</th><th>Votre avis (si faux : valeur correcte)</th>" }),
      ...rows.flatMap((r) => [r.tr, r.trFb]),
    ])]);
    root.append(table, el("div", { class: "demo-row" }, [check, reset]), score);
  }

  // ---------------------------------------------------------------- Quiz
  const QUIZZES = {
    geoservices: [
      {
        q: "Quel service calcule une nouvelle image pour chaque requête, sur l'emprise exacte demandée ?",
        a: ["WMS", "WMTS", "WFS", "STAC"], ok: 0,
        e: "Le WMS dessine l'image à la demande (GetMap avec BBOX, WIDTH, HEIGHT). Le WMTS renvoie des tuiles précalculées, le WFS des objets vectoriels, STAC un catalogue.",
      },
      {
        q: "Dans l'URL …/ch.swisstopo.pixelkarte-farbe/default/current/3857/15/16987/11555.jpeg (la tuile d’Yverdon), que représente 16987 ?",
        a: ["Le niveau de zoom", "La colonne de la tuile (TileCol, x)", "La ligne de la tuile (TileRow, y)", "L'année de la carte"], ok: 1,
        e: "Sur geo.admin.ch, l'ordre est niveau / colonne / ligne : {z}/{x}/{y}. Le modèle d'URL du GetCapabilities fait foi.",
      },
      {
        q: "Qu'est-ce qui permet de lire un fichier GeoParquet ou COG sur un simple serveur web, sans serveur cartographique ?",
        a: ["Une connexion très rapide", "Les requêtes HTTP partielles et l'organisation interne du fichier (index, blocs)", "Un plugin installé sur le serveur", "La compression ZIP"], ok: 1,
        e: "Le client lit d'abord l'index (en-tête ou pied du fichier), puis demande seulement les plages d'octets utiles (range requests).",
      },
      {
        q: "Comment Overture Maps diffuse-t-il sa carte du monde ?",
        a: ["Par un WMS et un WFS", "Par une API payante", "Uniquement par des fichiers GeoParquet sur un stockage cloud", "Par des fichiers Shapefile zippés"], ok: 2,
        e: "Ni WMS, ni WFS, ni API : des fichiers GeoParquet sur Amazon S3 et Azure, que l'on interroge avec DuckDB, GDAL, QGIS ou un navigateur.",
      },
      {
        q: "Avec DuckDB, la requête SELECT avg(height) FROM batiments télécharge…",
        a: ["tout le fichier", "seulement la colonne height (et les métadonnées du fichier)", "seulement la première ligne", "rien : DuckDB devine le résultat"], ok: 1,
        e: "Parquet stocke les données par colonnes : DuckDB lit le pied du fichier, puis seulement les blocs de la colonne height, soit quelques centaines de ko sur 6,7 Mo.",
      },
      {
        q: "Dans quel cas un géoservice (WFS, OGC API) reste-t-il préférable à des fichiers cloud-native ?",
        a: ["Pour de gros volumes stables", "Quand les données changent souvent et que l'accès doit être contrôlé par utilisateur", "Pour réduire les coûts au minimum", "Pour faire des analyses SQL"], ok: 1,
        e: "Le serveur peut appliquer des droits fins et servir la dernière version de chaque objet ; un fichier se republie en bloc et son accès est « tout ou rien ».",
      },
    ],
    echange: [
      {
        q: "Combien d'interfaces faut-il pour relier 8 systèmes deux à deux (point à point) ?",
        a: ["8", "16", "28", "64"], ok: 2,
        e: "n×(n−1)/2 = 8×7/2 = 28. Avec un format pivot, il n'en faut que 8.",
      },
      {
        q: "Dans le fil rouge, l'attribut GESAMTHOEHE de swissBUILDINGS3D est vide. Quelle règle a-t-on appliquée ?",
        a: ["Supprimer l'attribut", "Mettre une constante de 10 m", "Calculer la hauteur à partir de la géométrie 3D", "Copier l'altitude du sol"], ok: 2,
        e: "Hauteur = altitude maximale − altitude minimale de la géométrie 3D : un attribut manquant peut parfois être dérivé d'autres données.",
      },
      {
        q: "Traduire « Hochhaus » en « Immeuble de grande hauteur » relève de quel niveau d'interopérabilité ?",
        a: ["Technique", "Syntaxique", "Sémantique", "Juridique"], ok: 2,
        e: "Il s'agit de donner le même sens aux valeurs : c'est le niveau sémantique, au cœur du schema mapping.",
      },
      {
        q: "Plusieurs désignations sources sont associées à une même valeur cible. Quelle est la conséquence ?",
        a: ["Aucune", "Une perte d'information : on ne peut plus revenir à la valeur d'origine", "Une erreur de syntaxe", "Un doublon d'identifiants"], ok: 1,
        e: "Un regroupement (n → 1) simplifie le modèle cible, mais la distinction entre les valeurs sources est perdue.",
      },
      {
        q: "Pourquoi tester une interface sur un jeu de données réduit ?",
        a: ["Pour économiser de l'espace disque", "Pour la déboguer rapidement, en incluant les cas particuliers", "Parce que les outils ETL sont limités", "Ce n'est pas recommandé"], ok: 1,
        e: "Un extrait représentatif, contenant les cas particuliers, permet d'itérer vite avant le transfert complet.",
      },
      {
        q: "Le même numéro de PFP3 existe dans plusieurs communes. Comment la MO garantit-elle un identifiant unique ?",
        a: ["En renumérotant tous les points", "Avec le couple domaine de numérotation + numéro", "En ajoutant les coordonnées au numéro", "Ce n'est pas possible"], ok: 1,
        e: "Le domaine de numérotation (NBIdent) délimite la zone où le numéro doit être unique ; le couple des deux est unique partout.",
      },
      {
        q: "Qu'est-ce qu'une mise à jour incrémentale ?",
        a: ["Retransmettre tout le jeu de données", "Ne transmettre que les objets créés, modifiés ou supprimés depuis la dernière livraison", "Compresser le fichier", "Changer de format pivot"], ok: 1,
        e: "INTERLIS 2 le permet grâce à des identifiants stables des objets (TID) et des corbeilles (BID).",
      },
    ],
    interop: [
      {
        q: "Deux systèmes échangent des fichiers GeoPackage sans erreur, mais l'un appelle « Hochhaus » ce que l'autre appelle « immeuble ». Quel niveau d'interopérabilité pose problème ?",
        a: ["Technique", "Syntaxique", "Sémantique", "Juridique"], ok: 2,
        e: "Les fichiers sont lus correctement (technique et syntaxe OK), mais le sens des valeurs diffère : c'est la sémantique, réglée par des modèles de données et des listes de valeurs.",
      },
      {
        q: "Le shapefile est lu par tous les SIG. Est-ce un exemple d'interopérabilité au sens strict ?",
        a: ["Oui, puisque tout le monde le lit", "Non, c'est un standard de fait : Esri seul en fixe les règles", "Non, c'est un format fermé", "Oui, c'est une norme ISO"], ok: 1,
        e: "Un standard de fait permet de communiquer, mais dépend d'un acteur dominant. L'interopérabilité repose sur un standard ouvert, comme GeoPackage.",
      },
      {
        q: "Quel texte désigne INTERLIS comme langage de description des modèles de géodonnées en Suisse ?",
        a: ["La LGéo, art. 1", "L'OGéo-swisstopo, art. 5", "La norme ISO 19136", "Le règlement d'eCH"], ok: 1,
        e: "La LGéo exige des modèles (art. 5), l'OGéo prescrit les modèles minimaux et un langage normalisé (art. 9 et 10), et l'OGéo-swisstopo (art. 5) désigne INTERLIS (SN 612030 ou eCH-0031).",
      },
      {
        q: "Les géodonnées de swisstopo sont en données ouvertes. Que faut-il faire pour les réutiliser dans un rapport ?",
        a: ["Rien du tout", "Payer une licence", "Mentionner la source (© swisstopo)", "Demander une autorisation écrite"], ok: 2,
        e: "Les données ouvertes de swisstopo sont gratuites et réutilisables, à condition de mentionner la source.",
      },
      {
        q: "Une norme CEN a-t-elle la même portée qu'une norme ISO pour la Suisse ?",
        a: ["Oui, toutes deux sont des recommandations", "Non : la SNV doit reprendre les normes CEN", "Non : les normes ISO sont obligatoires, pas les CEN", "La Suisse n'est pas concernée"], ok: 1,
        e: "Membre du CEN, la SNV doit adopter les normes CEN, alors que les normes ISO sont des recommandations.",
      },
      {
        q: "Qu'est-ce qu'un « Community Standard » de l'OGC, comme STAC ou 3D Tiles ?",
        a: ["Un standard rédigé par l'ISO", "Une spécification née hors de l'OGC, largement adoptée, puis approuvée par ses membres", "Un format fermé", "Un brouillon sans valeur"], ok: 1,
        e: "L'OGC reconnaît ainsi des spécifications développées par des communautés : STAC a été approuvé en septembre 2025 et publié en octobre 2025.",
      },
      {
        q: "Un fichier GeoPackage (format ouvert) contient des données de clients. Peut-on le publier librement ?",
        a: ["Oui, le format est ouvert", "Non : format ouvert ≠ données libres, il faut le droit de diffuser les données", "Oui, s'il est zippé", "Oui, si on le convertit en GeoJSON"], ok: 1,
        e: "Le format et la licence sont deux questions distinctes : c'est le niveau juridique de l'interopérabilité.",
      },
    ],
    xmljson: [
      {
        q: "Combien d'éléments racines un document XML bien formé peut-il avoir ?",
        a: ["Aucun", "Exactement un", "Au moins deux", "Autant qu'on veut"], ok: 1,
        e: "Un document XML a toujours un seul élément racine qui contient tous les autres (par exemple &lt;kml&gt;).",
      },
      {
        q: "Un fichier XML contient <code>&lt;nom&gt;Bus &amp; car&lt;/nom&gt;</code>. Est-il bien formé ?",
        a: ["Oui", "Non : le « & » doit s'écrire &amp;", "Non : il manque un attribut", "Oui, mais seulement en UTF-8"], ok: 1,
        e: "Les caractères réservés &lt; et &amp; doivent être remplacés par des entités : <code>&amp;lt;</code> et <code>&amp;amp;</code>.",
      },
      {
        q: "Un GeoJSON contient \"type\": \"Pointt\". Que dira un vérificateur ?",
        a: ["Mal formé", "Bien formé mais non valide", "Bien formé et valide", "Le fichier est binaire"], ok: 1,
        e: "La syntaxe JSON est correcte (bien formé), mais « Pointt » n'est pas un type de géométrie autorisé par le schéma (non valide).",
      },
      {
        q: "Dans quel ordre GeoJSON écrit-il les coordonnées ?",
        a: ["[latitude, longitude]", "[longitude, latitude]", "[Nord, Est] en MN95", "Au choix, avec le membre « crs »"], ok: 1,
        e: "RFC 7946 : toujours WGS84, longitude d'abord. Le membre « crs » est obsolète depuis 2016.",
      },
      {
        q: "Quelle couleur correspond au code KML ff0000ff ?",
        a: ["Bleu opaque", "Rouge opaque", "Rouge transparent", "Vert opaque"], ok: 1,
        e: "KML = aabbggrr : alpha ff (opaque), bleu 00, vert 00, rouge ff. C'est du rouge opaque, soit #ff0000 en HTML.",
      },
      {
        q: "Quel format de ce chapitre peut conserver des coordonnées MN95 de manière standard ?",
        a: ["KML", "GPX", "GML", "GeoJSON (RFC 7946)"], ok: 2,
        e: "GML déclare son système de coordonnées (srsName) ; INTERLIS et JSON-FG le permettent aussi. KML, GPX et GeoJSON imposent le WGS84.",
      },
      {
        q: "À quoi sert un schéma XSD ou un JSON Schema ?",
        a: ["À compresser le fichier", "À décrire la structure attendue pour vérifier qu'un document est valide", "À afficher le fichier sur une carte", "À choisir l'encodage des caractères"], ok: 1,
        e: "Le schéma décrit les éléments ou propriétés autorisés, leur type et leur ordre : c'est l'équivalent d'un modèle de données.",
      },
    ],
    codage: [
      {
        q: "Combien de valeurs différentes peut-on coder avec un octet ?",
        a: ["8", "255", "256", "1'024"], ok: 2,
        e: "Un octet = 8 bits → 2⁸ = 256 valeurs, de 0 à 255.",
      },
      {
        q: "La couleur d'un pixel s'écrit #CCD3E6. Que vaut la composante rouge en décimal ?",
        a: ["204", "211", "230", "12"], ok: 0,
        e: "Le premier octet, CC, vaut 12 × 16 + 12 = 204.",
      },
      {
        q: "Combien d'octets occupe le mot « Faïencerie » codé en UTF-8 ?",
        a: ["10", "11", "20", "Impossible en UTF-8"], ok: 1,
        e: "10 caractères, dont le « ï » qui occupe 2 octets en UTF-8 (C3 AF) : 11 octets.",
      },
      {
        q: "Un fichier affiche « GenÃ¨ve » au lieu de « Genève ». Que s'est-il passé ?",
        a: ["Le fichier est corrompu", "Un texte UTF-8 a été lu avec un autre codage (Latin-1)", "Le fichier est binaire", "Le nom est mal orthographié dans la source"], ok: 1,
        e: "Les 2 octets UTF-8 du « è » ont été interprétés comme 2 caractères Latin-1. Pour un shapefile, c'est souvent le fichier .cpg qui manque.",
      },
      {
        q: "Pourquoi ne faut-il pas stocker des coordonnées MN95 en Float32 ?",
        a: ["Le Float32 n'accepte pas les nombres négatifs", "Un Float32 occupe trop de place", "Avec environ 7 chiffres significatifs, la précision tombe à 25 cm vers 2'500'000", "Le Float32 n'existe pas dans les SIG"], ok: 2,
        e: "Une coordonnée MN95 a déjà 7 chiffres avant la virgule : en Float32, deux valeurs voisines sont séparées de 25 cm. On utilise le Float64.",
      },
      {
        q: "Vous ouvrez un fichier .shp dans le Bloc-notes : il affiche des symboles incompréhensibles. Le fichier est-il abîmé ?",
        a: ["Oui, il faut le retélécharger", "Non : c'est un fichier binaire, ses octets sont des nombres et non des caractères", "Oui, son encodage est faux", "Non, mais il faut l'ouvrir en UTF-8"], ok: 1,
        e: "Un fichier binaire n'est pas fait pour être lu comme du texte. QGIS, qui connaît la spécification du Shapefile, le lit parfaitement.",
      },
      {
        q: "Un disque vendu « 1 To » apparaît comme « 931 Go » dans Windows. Pourquoi ?",
        a: ["Une partie est réservée au système", "Windows compte en puissances de 2 : ce sont 931 Gio", "Le disque est défectueux", "Le fabricant a menti"], ok: 1,
        e: "10¹² octets / 2³⁰ ≈ 931 Gio. Rien n'a disparu : c'est une question d'unité.",
      },
    ],
    "formats-vecteur": [
      {
        q: "Vous envoyez un plan de situation à un bureau d'architectes qui travaille avec AutoCAD.",
        a: ["DXF", "GeoPackage", "GeoParquet", "PMTiles"], ok: 0,
        e: "DXF est le format d'échange du monde DAO/CAO. Attention : il ne transmet ni système de coordonnées, ni vraie table d'attributs.",
      },
      {
        q: "Vous transmettez à un collègue les couches d'un projet QGIS (bâtiments, routes, arrêts) pour qu'il continue le travail.",
        a: ["Shapefile", "GeoPackage", "KML", "CSV"], ok: 1,
        e: "Un seul fichier, plusieurs couches, système de coordonnées inclus, aucune limite sur les noms de champs : GeoPackage est le format de travail courant.",
      },
      {
        q: "Un développeur web veut afficher une cinquantaine d'arrêts de bus sur la carte de son site, en JavaScript.",
        a: ["GML", "INTERLIS", "GeoJSON", "File Geodatabase"], ok: 2,
        e: "GeoJSON est lu nativement par les navigateurs et les bibliothèques web. Pour un petit jeu de données, sa lourdeur n'est pas un problème.",
      },
      {
        q: "Vous livrez au canton des données de la mensuration officielle.",
        a: ["GeoPackage", "DXF", "Shapefile", "INTERLIS"], ok: 3,
        e: "Pour les géodonnées de base en Suisse, la législation impose un modèle de données décrit en INTERLIS et un transfert dans ce format.",
      },
      {
        q: "Vous voulez publier une carte web interactive des 3 millions de bâtiments de Suisse, sans installer de serveur cartographique.",
        a: ["GeoJSON", "PMTiles", "KML", "GeoPackage"], ok: 1,
        e: "PMTiles contient des tuiles vectorielles prêtes à afficher, lues par morceaux sur un simple serveur web. Rappel : ce sont des données pour l'affichage, simplifiées selon le zoom.",
      },
      {
        q: "Un analyste veut calculer la surface bâtie moyenne par commune sur ces 3 millions de bâtiments, avec des requêtes SQL.",
        a: ["GeoParquet", "PMTiles", "KML", "DXF"], ok: 0,
        e: "GeoParquet stocke les données par colonnes et compressées : idéal pour l'analyse de gros volumes avec DuckDB, Python ou d'autres outils de données.",
      },
      {
        q: "Un client veut visualiser le tracé de sa randonnée dans Google Earth.",
        a: ["GeoParquet", "KML / KMZ", "INTERLIS", "FlatGeobuf"], ok: 1,
        e: "KML est le format natif de Google Earth (standard OGC). Les coordonnées doivent être en WGS84.",
      },
      {
        q: "Votre partenaire utilise un ancien logiciel qui ne lit que « le format SIG classique ».",
        a: ["Shapefile", "GeoParquet", "PMTiles", "GeoPackage"], ok: 0,
        e: "Le Shapefile reste le plus petit dénominateur commun. Pensez à envoyer tous les fichiers (.shp, .shx, .dbf, .prj, .cpg) et vérifiez les noms de champs (10 caractères).",
      },
    ],
  };

  function demoQuiz(root) {
    const qs = QUIZZES[root.dataset.quiz] || [];
    let answered = 0, good = 0;
    const score = el("div", { class: "demo-stats" });
    const showScore = () => {
      score.innerHTML = answered < qs.length
        ? `Réponses : ${answered} / ${qs.length}`
        : `<b>Score : ${good} / ${qs.length}</b>${good === qs.length ? " — parfait !" : ""}`;
    };
    qs.forEach((item, i) => {
      const box = el("div", { class: "demo-quiz-q" });
      const fb = el("div", { class: "demo-quiz-fb" });
      const btns = item.a.map((label, k) => {
        const b = el("button", { type: "button", class: "demo-btn", text: label });
        b.addEventListener("click", () => {
          if (box.dataset.done) return;
          box.dataset.done = "1";
          answered++;
          const right = k === item.ok;
          if (right) good++;
          b.classList.add(right ? "demo-ok" : "demo-ko");
          btns[item.ok].classList.add("demo-ok");
          fb.innerHTML = (right ? "✅ " : "❌ ") + item.e;
          showScore();
        });
        return b;
      });
      box.append(el("p", { html: `<b>${i + 1}.</b> ${item.q}` }), el("div", { class: "demo-row" }, btns), fb);
      root.appendChild(box);
    });
    root.appendChild(score);
    showScore();
  }

  // ---------------------------------------------------------------- 3D : outils communs
  const THREE_URL = "https://unpkg.com/three@0.180.0/build/three.module.min.js";
  const WEBIFC_URL = "https://unpkg.com/web-ifc@0.0.77/web-ifc-api.js";
  const WEBIFC_WASM = "https://unpkg.com/web-ifc@0.0.77/";

  // Bouton « Charger » : les bibliothèques 3D et les données ne sont téléchargées qu'à la demande
  function lazyDemo(root, label, start) {
    const btn = el("button", { type: "button", class: "demo-btn demo-load", text: label });
    const status = el("span", { class: "demo-stats" });
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      status.textContent = " Chargement…";
      try { await start(status); btn.remove(); status.remove(); }
      catch (e) { status.textContent = " Erreur : " + e.message; btn.disabled = false; }
    });
    root.append(el("div", { class: "demo-row" }, [btn, status]));
  }

  // Scène three.js minimale avec rotation (glisser), zoom (molette) et déplacement (clic droit ou Maj + glisser)
  function makeViewer(THREE, container, { up = "z" } = {}) {
    const canvasBox = el("div", { class: "demo-3d" });
    container.appendChild(canvasBox);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    canvasBox.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4f6f6);
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100000);
    if (up === "z") camera.up.set(0, 0, 1);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x888888, 2.2));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(1, -1, 2);
    scene.add(sun);

    const target = new THREE.Vector3();
    let radius = 100, theta = -Math.PI / 4, phi = Math.PI / 3.2;
    function place() {
      const s = Math.sin(phi);
      const off = up === "z"
        ? new THREE.Vector3(radius * s * Math.cos(theta), radius * s * Math.sin(theta), radius * Math.cos(phi))
        : new THREE.Vector3(radius * s * Math.cos(theta), radius * Math.cos(phi), radius * s * Math.sin(theta));
      camera.position.copy(target).add(off);
      camera.lookAt(target);
    }
    function resize() {
      const w = canvasBox.clientWidth, h = canvasBox.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    let drag = null;
    const dom = renderer.domElement;
    dom.addEventListener("contextmenu", (e) => e.preventDefault());
    dom.addEventListener("pointerdown", (e) => {
      drag = { x: e.clientX, y: e.clientY, pan: e.button === 2 || e.shiftKey, moved: false };
      dom.setPointerCapture(e.pointerId);
    });
    dom.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
      drag.x = e.clientX; drag.y = e.clientY;
      if (drag.pan) {
        const k = radius / dom.clientHeight;
        const right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0);
        const upv = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1);
        target.addScaledVector(right, -dx * k).addScaledVector(upv, dy * k);
      } else {
        theta -= dx * 0.008;
        phi = Math.min(Math.PI / 2 - 0.02, Math.max(0.05, phi - dy * 0.008));
      }
      place();
    });
    dom.addEventListener("pointerup", (e) => { viewer.lastClickMoved = drag && drag.moved; drag = null; dom.releasePointerCapture(e.pointerId); });
    dom.addEventListener("wheel", (e) => {
      e.preventDefault();
      radius = Math.max(1, radius * (e.deltaY > 0 ? 1.12 : 0.89));
      place();
    }, { passive: false });
    new ResizeObserver(resize).observe(canvasBox);
    const viewer = {
      THREE, scene, camera, renderer, dom,
      fit(box) {
        box.getCenter(target);
        radius = box.getSize(new THREE.Vector3()).length() * 0.9;
        camera.near = radius / 1000; camera.far = radius * 20;
        camera.updateProjectionMatrix();
        place();
      },
    };
    resize();
    place();
    renderer.setAnimationLoop(() => renderer.render(scene, camera));
    return viewer;
  }

  // ---------------------------------------------------------------- Nuage de points LAS
  const LAS_CLASSES = {
    1: ["Non classé", "#9e9e9e"], 2: ["Sol", "#a1887f"], 3: ["Végétation", "#43a047"], 6: ["Bâtiments", "#e53935"],
    9: ["Eau", "#1e88e5"], 14: ["Lignes électriques", "#fdd835"], 15: ["Mâts", "#6d4c41"], 17: ["Ponts", "#8e24aa"],
    26: ["Façades", "#f48fb1"], 27: ["Piliers de ponts", "#4a148c"],
  };
  function demoLas(root) {
    lazyDemo(root, `Charger le nuage de points (${root.dataset.label || "LAS"})`, async (status) => {
      const THREE = await import(THREE_URL);
      status.textContent = " Téléchargement du fichier LAS…";
      const buf = await (await fetch(root.dataset.src)).arrayBuffer();
      const dv = new DataView(buf);
      // En-tête LAS (spécification ASPRS) : positions des champs en octets
      const sig = String.fromCharCode(...new Uint8Array(buf, 0, 4));
      const ver = `${dv.getUint8(24)}.${dv.getUint8(25)}`;
      const dataOffset = dv.getUint32(96, true);
      const fmtId = dv.getUint8(104) & 0x3f;
      const recLen = dv.getUint16(105, true);
      const n = dv.getUint32(107, true);
      const sc = [131, 139, 147].map((o) => dv.getFloat64(o, true));
      const of = [155, 163, 171].map((o) => dv.getFloat64(o, true));
      const mx = [179, 195, 211].map((o) => dv.getFloat64(o, true));
      const mn = [187, 203, 219].map((o) => dv.getFloat64(o, true));
      const classOffset = fmtId >= 6 ? 16 : 15;

      const ctr = [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, mn[2]];
      const byClass = new Map();
      const zs = new Float32Array(n), ints = new Uint16Array(n);
      for (let i = 0; i < n; i++) {
        const p = dataOffset + i * recLen;
        const x = dv.getInt32(p, true) * sc[0] + of[0] - ctr[0];
        const y = dv.getInt32(p + 4, true) * sc[1] + of[1] - ctr[1];
        const z = dv.getInt32(p + 8, true) * sc[2] + of[2] - ctr[2];
        const c = dv.getUint8(p + classOffset) & (fmtId >= 6 ? 0xff : 0x1f);
        const key = LAS_CLASSES[c] ? c : 0;
        if (!byClass.has(key)) byClass.set(key, []);
        byClass.get(key).push(x, y, z, i);
        zs[i] = z; ints[i] = dv.getUint16(p + 12, true);
      }
      const zmax = mx[2] - mn[2];
      let imax = 0; for (const v of ints) if (v > imax) imax = v;

      const head = el("table", { class: "demo-table" });
      head.innerHTML = `<tr><th colspan="2">En-tête lu dans le fichier (les 227 premiers octets)</th></tr>
        <tr><td>Signature (octets 0–3)</td><td><code>${sig}</code></td></tr>
        <tr><td>Version LAS</td><td>${ver}</td></tr>
        <tr><td>Format des points</td><td>${fmtId} (${recLen} octets par point)</td></tr>
        <tr><td>Nombre de points</td><td>${fmt(n)}</td></tr>
        <tr><td>Échelle / décalage</td><td>${sc[0]} m · E ${fmt(of[0])} / N ${fmt(of[1])}</td></tr>
        <tr><td>Emprise (MN95)</td><td>E ${fmt(mn[0], 2)} – ${fmt(mx[0], 2)}<br>N ${fmt(mn[1], 2)} – ${fmt(mx[1], 2)}<br>Altitude ${fmt(mn[2], 2)} – ${fmt(mx[2], 2)} m</td></tr>`;

      const viewer = makeViewer(THREE, root);
      const material = new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true });
      const layers = new Map();
      const color = new THREE.Color();
      function colorize(mode) {
        for (const [key, obj] of layers) {
          const arr = obj.geometry.attributes.color.array, ids = obj.userData.ids;
          for (let j = 0; j < ids.length; j++) {
            if (mode === "classe") color.set(key ? LAS_CLASSES[key][1] : "#ff9800");
            else if (mode === "altitude") color.setHSL(0.66 * (1 - zs[ids[j]] / zmax), 0.85, 0.5);
            else { const t = Math.sqrt(ints[ids[j]] / (imax || 1)); color.setRGB(t, t, t); }
            arr[j * 3] = color.r; arr[j * 3 + 1] = color.g; arr[j * 3 + 2] = color.b;
          }
          obj.geometry.attributes.color.needsUpdate = true;
        }
      }
      const box = new THREE.Box3();
      for (const [key, vals] of byClass) {
        const m = vals.length / 4;
        const pos = new Float32Array(m * 3), ids = new Uint32Array(m);
        for (let j = 0; j < m; j++) { pos[j * 3] = vals[j * 4]; pos[j * 3 + 1] = vals[j * 4 + 1]; pos[j * 3 + 2] = vals[j * 4 + 2]; ids[j] = vals[j * 4 + 3]; }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(m * 3), 3));
        g.computeBoundingBox(); box.union(g.boundingBox);
        const pts = new THREE.Points(g, material);
        pts.userData.ids = ids;
        viewer.scene.add(pts);
        layers.set(key, pts);
      }
      viewer.fit(box);

      const mode = el("select", {}, [
        el("option", { value: "classe", text: "Couleur : classe" }),
        el("option", { value: "altitude", text: "Couleur : altitude" }),
        el("option", { value: "intensite", text: "Couleur : intensité du retour" }),
      ]);
      mode.addEventListener("change", () => colorize(mode.value));
      const size = el("input", { type: "range", min: "1", max: "5", step: "0.5", value: "1.6" });
      size.addEventListener("input", () => { material.size = +size.value; });
      const legend = el("div", { class: "demo-row" });
      [...layers.keys()].sort((a, b) => (a || 99) - (b || 99)).forEach((key) => {
        const cb = el("input", { type: "checkbox" });
        cb.checked = true;
        cb.addEventListener("change", () => { layers.get(key).visible = cb.checked; });
        const [name, col] = key ? LAS_CLASSES[key] : ["Autres classes", "#ff9800"];
        legend.appendChild(el("label", { class: "demo-legend" }, [cb, el("span", { class: "demo-dot", style: `background:${col}` }),
          el("span", { text: ` ${key ? key + " " : ""}${name} (${fmt(layers.get(key).userData.ids.length)})` })]));
      });
      root.append(
        el("div", { class: "demo-row" }, [mode, el("span", { text: " Taille des points " }), size]),
        legend,
        el("p", { class: "demo-stats", text: "Glisser : tourner · molette : zoomer · clic droit (ou Maj + glisser) : déplacer. Décochez une classe pour la masquer." }),
        el("details", { class: "demo-details" }, [el("summary", { text: "En-tête du fichier LAS" }), head])
      );
      colorize("classe");
    });
  }

  // ---------------------------------------------------------------- Maquette IFC
  function demoIfc(root) {
    lazyDemo(root, `Charger la maquette IFC (${root.dataset.label || "IFC"})`, async (status) => {
      const THREE = await import(THREE_URL);
      status.textContent = " Chargement de la bibliothèque web-ifc (~6 Mo)…";
      const WebIFC = await import(WEBIFC_URL);
      const api = new WebIFC.IfcAPI();
      api.SetWasmPath(WEBIFC_WASM, true);
      await api.Init();
      status.textContent = " Lecture du fichier IFC…";
      const text = await (await fetch(root.dataset.src)).text();
      const model = api.OpenModel(new TextEncoder().encode(text), { COORDINATE_TO_ORIGIN: true });

      const viewer = makeViewer(THREE, root, { up: "y" });
      const box = new THREE.Box3(), allBox = new THREE.Box3();
      const meshes = [];
      const byType = new Map();
      api.StreamAllMeshes(model, (mesh) => {
        const id = mesh.expressID;
        const type = api.GetNameFromTypeCode(api.GetLineType(model, id));
        const group = new THREE.Group();
        group.userData = { id, type };
        const placed = mesh.geometries;
        for (let i = 0; i < placed.size(); i++) {
          const pg = placed.get(i);
          const geom = api.GetGeometry(model, pg.geometryExpressID);
          const v = api.GetVertexArray(geom.GetVertexData(), geom.GetVertexDataSize());
          const idx = api.GetIndexArray(geom.GetIndexData(), geom.GetIndexDataSize());
          const pos = new Float32Array(v.length / 2), nor = new Float32Array(v.length / 2);
          for (let k = 0, j = 0; k < v.length; k += 6, j += 3) {
            pos[j] = v[k]; pos[j + 1] = v[k + 1]; pos[j + 2] = v[k + 2];
            nor[j] = v[k + 3]; nor[j + 1] = v[k + 4]; nor[j + 2] = v[k + 5];
          }
          const g = new THREE.BufferGeometry();
          g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
          g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
          g.setIndex(new THREE.BufferAttribute(idx, 1));
          const c = pg.color;
          const mat = new THREE.MeshLambertMaterial({ color: new THREE.Color(c.x, c.y, c.z), transparent: c.w < 1, opacity: c.w, side: THREE.DoubleSide });
          const m = new THREE.Mesh(g, mat);
          m.matrix.fromArray(pg.flatTransformation);
          m.matrixAutoUpdate = false;
          m.userData = group.userData;
          group.add(m);
          meshes.push(m);
          geom.delete && geom.delete();
        }
        viewer.scene.add(group);
        group.updateMatrixWorld(true);
        // Cadrage sur le bâtiment lui-même (murs, dalles, toit), pas sur le terrain environnant
        if (/WALL|SLAB|ROOF/i.test(type)) box.expandByObject(group);
        else allBox.expandByObject(group);
        if (!byType.has(type)) byType.set(type, []);
        byType.get(type).push(group);
      });
      viewer.fit(box.isEmpty() ? allBox : box);

      const info = el("div", { class: "demo-ifc-info", html: "Cliquez sur un élément de la maquette." });
      const src = el("pre", { class: "demo-pre demo-ifc-src" });
      const lines = text.split("\n");
      const highlight = new THREE.MeshLambertMaterial({ color: 0xffc107, side: THREE.DoubleSide });
      let selected = [];
      const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
      viewer.dom.addEventListener("click", (e) => {
        if (viewer.lastClickMoved) return;
        const r = viewer.dom.getBoundingClientRect();
        mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(mouse, viewer.camera);
        const hit = ray.intersectObjects(meshes.filter((m) => m.parent.visible), false)[0];
        selected.forEach((m) => { m.material = m.userData.orig; });
        selected = [];
        if (!hit) { info.innerHTML = "Cliquez sur un élément de la maquette."; src.textContent = ""; return; }
        const { id, type } = hit.object.userData;
        hit.object.parent.children.forEach((m) => { m.userData.orig = m.material; m.material = highlight; selected.push(m); });
        const line = api.GetLine(model, id);
        const val = (a) => (a && a.value !== undefined ? a.value : "—");
        info.innerHTML = `<b>${type}</b> · #${id}<br>Nom : <b>${val(line.Name)}</b><br>GlobalId : <code>${val(line.GlobalId)}</code>` +
          (line.PredefinedType ? `<br>Type prédéfini : ${val(line.PredefinedType)}` : "");
        const i = lines.findIndex((l) => l.startsWith(`#${id}=`));
        src.innerHTML = i >= 0
          ? lines.slice(Math.max(0, i - 1), i + 2).map((l, k) => (k === (i > 0 ? 1 : 0) ? `<mark>${l.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</mark>` : l.replace(/&/g, "&amp;").replace(/</g, "&lt;"))).join("\n")
          : "";
      });

      const filters = el("div", { class: "demo-row" });
      [...byType.keys()].sort().forEach((type) => {
        const cb = el("input", { type: "checkbox" });
        cb.checked = !/SPACE|ZONE/.test(type);
        const apply = () => byType.get(type).forEach((g) => { g.visible = cb.checked; });
        cb.addEventListener("change", apply);
        apply();
        filters.appendChild(el("label", { class: "demo-legend" }, [cb, el("span", { text: ` ${type} (${byType.get(type).length})` })]));
      });
      root.append(
        el("p", { class: "demo-stats", text: "Glisser : tourner · molette : zoomer · clic droit (ou Maj + glisser) : déplacer · clic : identifier un élément." }),
        filters,
        info,
        el("p", { html: "<b>La ligne correspondante dans le fichier IFC (texte) :</b>" }),
        src
      );
    });
  }

  // ---------------------------------------------------------------- Chapitre 8 : requêtes WMS / WMTS
  // Construit une requête GetMap sur la tuile du fil rouge et calcule l'adresse d'une tuile WMTS.
  const WMS_LAYERS = [
    ["ch.swisstopo.pixelkarte-farbe", "Carte nationale (couleur)"],
    ["ch.swisstopo.swissimage", "Orthophoto SWISSIMAGE"],
    ["ch.swisstopo.landeskarte-farbe-10", "Carte 1:10 000"],
    ["ch.swisstopo.swisstlm3d-strassen", "Routes swissTLM3D"],
    ["ch.bfs.gebaeude_wohnungs_register", "Bâtiments RegBL"],
  ];
  function demoGetmap(root) {
    const layer = el("select", {}, WMS_LAYERS.map(([v, t]) => el("option", { value: v, text: t })));
    const format = el("select", {}, ["image/png", "image/jpeg"].map((v) => el("option", { value: v, text: v })));
    const size = el("select", {}, ["256", "512"].map((v) => el("option", { value: v, text: v + " px" })));
    size.value = "512";
    const bbox = el("input", { type: "text", value: "2538000,1180000,2539000,1181000", size: "34" });
    const url = el("div", { class: "demo-pre demo-kvp" });
    const img = el("img", { class: "demo-wms-img", alt: "Réponse du WMS" });
    const info = el("div", { class: "demo-stats" });
    function draw() {
      const p = [["SERVICE", "WMS"], ["VERSION", "1.3.0"], ["REQUEST", "GetMap"], ["LAYERS", layer.value], ["STYLES", ""],
        ["CRS", "EPSG:2056"], ["BBOX", bbox.value.replace(/\s/g, "")], ["WIDTH", size.value], ["HEIGHT", size.value], ["FORMAT", format.value]];
      const u = "https://wms.geo.admin.ch/?" + p.map(([k, v]) => `${k}=${encodeURIComponent(v).replace(/%2C/g, ",").replace(/%2F/g, "/").replace(/%3A/g, ":")}`).join("&");
      url.innerHTML = "https://wms.geo.admin.ch/?" + p.map(([k, v]) => `<span class="demo-kvp-k">${k}</span>=<span class="demo-kvp-v">${esc(v.replace(/\s/g, "")) || "<i>(vide)</i>"}</span>`).join("<b>&amp;</b>");
      const t0 = performance.now();
      info.textContent = "Le serveur calcule l'image…";
      img.onload = () => { info.textContent = `Image reçue en ${fmt((performance.now() - t0) / 1000, 1)} s : le serveur l'a dessinée pour cette emprise exacte (${size.value} × ${size.value} pixels, soit ${fmt(1000 / size.value, 2)} m par pixel pour 1 km).`; };
      img.onerror = () => { info.textContent = "Le serveur n'a pas renvoyé d'image : vérifiez la BBOX (xmin,ymin,xmax,ymax en MN95)."; };
      img.src = u;
    }
    [layer, format, size].forEach((s) => s.addEventListener("change", draw));
    bbox.addEventListener("change", draw);
    const open = el("button", { type: "button", class: "demo-btn", text: "↗ Ouvrir l'URL" });
    open.addEventListener("click", () => window.open(img.src, "_blank", "noopener"));

    // WMTS : la tuile qui contient le centre de la tuile du fil rouge
    const lon = 6.6335, lat = 46.7729;
    const z = el("input", { type: "range", min: "8", max: "18", value: "15" });
    const zl = el("b");
    const turl = el("div", { class: "demo-pre demo-kvp" });
    const timg = el("img", { class: "demo-wms-img demo-wmts-img", alt: "Tuile WMTS" });
    function drawTile() {
      const zz = +z.value, n = 2 ** zz;
      const x = Math.floor(((lon + 180) / 360) * n);
      const r = (lat * Math.PI) / 180;
      const y = Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n);
      zl.textContent = zz;
      const side = (40075016.686 * Math.cos(r)) / n;
      turl.innerHTML = `https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-farbe/default/current/3857/<span class="demo-kvp-k">${zz}</span>/<span class="demo-kvp-v">${x}</span>/<span class="demo-kvp-v">${y}</span>.jpeg` +
        `<br><span class="demo-stats">niveau ${zz} : ${fmt(n * n)} tuiles dans le monde · cette tuile couvre environ ${side >= 1000 ? fmt(side / 1000, 1) + " km" : fmt(side) + " m"} de côté</span>`;
      timg.src = `https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-farbe/default/current/3857/${zz}/${x}/${y}.jpeg`;
    }
    z.addEventListener("input", drawTile);

    root.append(
      el("p", { html: "<b>WMS : le serveur dessine une image à la demande</b>" }),
      el("div", { class: "demo-row" }, [el("span", { text: "Couche" }), layer, el("span", { text: "Format" }), format, el("span", { text: "Taille" }), size]),
      el("div", { class: "demo-row" }, [el("span", { text: "BBOX (MN95)" }), bbox, open]),
      url, el("div", { class: "demo-wms" }, [img]), info,
      el("p", { html: "<b>WMTS : on demande une tuile précalculée par son adresse</b> (niveau / colonne / ligne)" }),
      el("div", { class: "demo-row" }, [el("span", { text: "Niveau de zoom" }), z, zl]),
      turl, el("div", { class: "demo-wms" }, [timg])
    );
    draw();
    drawTile();
  }

  // ---------------------------------------------------------------- Chapitre 8 : DuckDB dans le navigateur
  // DuckDB-WASM, avec un compteur des requêtes HTTP partielles faites par son worker.
  const DUCKDB_URL = "https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@1.32.0/+esm";
  // Injecté dans le worker : signale chaque requête HTTP (méthode, plage, octets reçus) par le canal de log.
  const DUCK_PATCH = `(() => {
    const P = XMLHttpRequest.prototype, open = P.open, send = P.send, setH = P.setRequestHeader;
    P.open = function (m, u) { this.__m = m; this.__u = u; this.__r = ""; return open.apply(this, arguments); };
    P.setRequestHeader = function (k, v) { if (/^range$/i.test(k)) this.__r = v; return setH.apply(this, arguments); };
    P.send = function () {
      const out = send.apply(this, arguments);
      try {
        let n = 0;
        if (this.__m !== "HEAD") n = this.response && this.response.byteLength !== undefined ? this.response.byteLength : +(this.getResponseHeader("Content-Length") || 0);
        postMessage({ requestId: 0, type: "LOG", data: { __http: { m: this.__m, u: String(this.__u), r: this.__r, s: this.status, n } } });
      } catch (e) {}
      return out;
    };
  })();`;
  let duckPromise = null;
  function getDuck() {
    if (!duckPromise) {
      duckPromise = (async () => {
        const duckdb = await import(DUCKDB_URL);
        const http = [];
        const logger = { log: (e) => { if (e && e.__http) http.push(e.__http); } };
        const b = await duckdb.selectBundle(duckdb.getJsDelivrBundles());
        const wurl = URL.createObjectURL(new Blob([DUCK_PATCH + `\nimportScripts(${JSON.stringify(b.mainWorker)});`], { type: "text/javascript" }));
        const db = new duckdb.AsyncDuckDB(logger, new Worker(wurl));
        await db.instantiate(b.mainModule, b.pthreadWorker);
        URL.revokeObjectURL(wurl);
        // Lecture par plages d'octets (sinon DuckDB-WASM télécharge le fichier entier)
        await db.open({ filesystem: { forceFullHTTPReads: false, allowFullHTTPReads: true, reliableHeadRequests: false } });
        const conn = await db.connect();
        return { duckdb, db, conn, http };
      })();
      duckPromise.catch(() => { duckPromise = null; });
    }
    return duckPromise;
  }
  async function duckRun(duck, sql, match) {
    const i0 = duck.http.length, t0 = performance.now();
    const r = await duck.conn.query(sql);
    const ms = performance.now() - t0;
    const cols = r.schema.fields.map((f) => f.name);
    const rows = r.toArray().map((row) => cols.map((c) => { const v = row[c]; return typeof v === "bigint" ? Number(v) : v; }));
    const req = duck.http.slice(i0).filter((h) => h.u.includes(match) && h.m !== "HEAD");
    return { cols, rows, ms, req: req.length, bytes: req.reduce((a, h) => a + h.n, 0) };
  }
  function duckCell(v) {
    if (v === null || v === undefined) return "<i>NULL</i>";
    if (typeof v === "number") return Number.isInteger(v) ? fmt(v) : fmt(v, Math.abs(v) >= 100 ? 0 : 1);
    if (typeof v === "object") return esc(JSON.stringify(v.toJSON ? v.toJSON() : v));
    return esc(v);
  }
  function duckTable(res, max = 50) {
    const rows = res.rows.slice(0, max);
    return `<table class="demo-table"><tr>${res.cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr>` +
      rows.map((r) => `<tr>${r.map((v) => `<td class="${typeof v === "number" ? "demo-num" : ""}">${duckCell(v)}</td>`).join("")}</tr>`).join("") +
      "</table>" + (res.rows.length > max ? `<p class="demo-stats">… ${fmt(res.rows.length - max)} lignes de plus non affichées.</p>` : "");
  }

  const DUCK_QUERIES = [
    ["Combien de bâtiments par commune ?",
      "SELECT commune, count(*) AS batiments\nFROM batiments\nGROUP BY commune\nORDER BY batiments DESC\nLIMIT 10;"],
    ["Hauteur moyenne par commune (≥ 1'000 bâtiments)",
      "SELECT commune,\n       count(*) AS batiments,\n       round(avg(height), 1) AS hauteur_moy_m,\n       round(100.0 * count(height) / count(*)) AS pct_avec_hauteur\nFROM batiments\nGROUP BY commune\nHAVING count(*) >= 1000\nORDER BY hauteur_moy_m DESC\nLIMIT 10;"],
    ["Les bâtiments de plus de 50 m (plausibles ?)",
      "SELECT commune, class, height, num_floors, e, n\nFROM batiments\nWHERE height > 50\nORDER BY height DESC\nLIMIT 15;"],
    ["D'où viennent les bâtiments ? (provenance)",
      "SELECT source,\n       count(*) AS batiments,\n       round(100.0 * count(*) / sum(count(*)) OVER (), 1) AS pct,\n       round(100.0 * count(height) / count(*)) AS pct_avec_hauteur\nFROM batiments\nGROUP BY source\nORDER BY batiments DESC;"],
    ["🧵 Fil rouge : la tuile 2538-1180 d'Yverdon",
      "-- centroïde du bâtiment dans la tuile du fil rouge (MN95)\nSELECT coalesce(class, '(non renseigné)') AS class, count(*) AS batiments\nFROM batiments\nWHERE e >= 2538000 AND e < 2539000\n  AND n >= 1180000 AND n < 1181000\nGROUP BY ALL\nORDER BY batiments DESC;"],
    ["Comment le fichier est-il organisé ?",
      "-- métadonnées Parquet : groupes de lignes et taille compressée\nSELECT row_group_id,\n       any_value(row_group_num_rows) AS lignes,\n       min(stats_min) FILTER (WHERE path_in_schema = 'bfs_nummer') AS bfs_min,\n       max(stats_max) FILTER (WHERE path_in_schema = 'bfs_nummer') AS bfs_max,\n       sum(total_compressed_size)::BIGINT AS octets\nFROM parquet_metadata('batiments.parquet')\nGROUP BY row_group_id\nORDER BY row_group_id;"],
  ];

  // GitHub Pages compresse à la volée (gzip) les fichiers binaires demandés par un
  // navigateur, et applique alors les requêtes partielles (Range) au flux compressé :
  // les formats cloud-native deviennent illisibles. Sur le site publié, on lit donc ces
  // fichiers sur raw.githubusercontent.com, qui sert les octets d'origine.
  function rangeUrl(rel) {
    const abs = new URL(rel, location.href).href;
    const m = abs.match(/^https:\/\/regislon\.github\.io\/cfgeo_B4\/(.*)$/);
    return m ? "https://raw.githubusercontent.com/regislon/cfgeo_B4/main/" + m[1] : abs;
  }

  function demoDuckdb(root) {
    const src = rangeUrl(root.dataset.src);
    const fileName = src.split("/").pop();
    lazyDemo(root, "▶ Démarrer DuckDB dans le navigateur", async (status) => {
      status.textContent = " Téléchargement du moteur DuckDB (WebAssembly, environ 10 Mo, une seule fois)…";
      const duck = await getDuck();
      await duck.db.registerFileURL("batiments.parquet", src, duck.duckdb.DuckDBDataProtocol.HTTP, false);
      await duck.conn.query("CREATE OR REPLACE VIEW batiments AS SELECT * FROM 'batiments.parquet'");
      let size = 0;
      try { size = +(await fetch(src, { method: "HEAD" })).headers.get("Content-Length") || 0; } catch (e) {}
      let total = 0;

      const pick = el("select", {}, DUCK_QUERIES.map(([t], i) => el("option", { value: String(i), text: t })));
      const sql = el("textarea", { class: "demo-code", rows: "8", spellcheck: "false" });
      const run = el("button", { type: "button", class: "demo-btn demo-load", text: "▶ Exécuter" });
      const meter = el("div", { class: "demo-duck-meter" });
      const out = el("div", { class: "demo-scroll" });
      pick.addEventListener("change", () => { sql.value = DUCK_QUERIES[+pick.value][1]; exec(); });
      sql.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") exec(); });
      run.addEventListener("click", exec);

      async function exec() {
        run.disabled = true;
        out.innerHTML = "<p class=\"demo-stats\">Requête en cours…</p>";
        try {
          const res = await duckRun(duck, sql.value, fileName);
          total += res.bytes;
          const pct = size ? (100 * res.bytes) / size : 0;
          meter.innerHTML =
            `<div class="demo-duck-bar"><span style="width:${Math.min(100, pct).toFixed(1)}%"></span></div>` +
            `⏱ ${fmt(res.ms / 1000, 2)} s · ${fmt(res.rows.length)} ligne(s) · ` +
            (res.req
              ? `<b>${res.req} requête(s) HTTP partielle(s)</b>, <b>${humanSize(res.bytes)}</b> lus sur ${humanSize(size)} (${fmt(pct, 1)} %)`
              : "<b>aucun téléchargement</b> : les blocs utiles étaient déjà en mémoire (cache)") +
            ` · total depuis le démarrage : ${humanSize(total)}`;
          out.innerHTML = duckTable(res);
        } catch (e) {
          out.innerHTML = `<p class="demo-bad">❌ ${esc(String(e.message || e).replace(/^Error: /, ""))}</p>`;
        }
        run.disabled = false;
      }

      root.append(
        el("p", { class: "demo-stats", html: `Table <code>batiments</code> : ${fmt(216994)} bâtiments vaudois d'Overture Maps (© OpenStreetMap contributors, Microsoft · ODbL). Colonnes : <code>id, subtype, class, height, num_floors, source, commune, bfs_nummer, e, n, surface_m2</code> (e, n = centroïde en MN95).` }),
        el("div", { class: "demo-row" }, [el("span", { text: "Requête :" }), pick]),
        sql,
        el("div", { class: "demo-row" }, [run, el("span", { class: "demo-stats", text: "Modifiez le SQL librement · Ctrl + Entrée pour exécuter" })]),
        meter, out
      );
      sql.value = DUCK_QUERIES[0][1];
      await exec();
    });
  }

  // ---------------------------------------------------------------- Chapitre 8 : Overture en direct
  // Interroge directement un fichier GeoParquet d'Overture (713 Mo) sur Amazon S3, puis affiche les lieux.
  const OVERTURE_PLACES = "https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/release/2026-10-21.0/theme=places/type=place/part-00009-fe90ff49-733f-5fa3-9755-c6cd4438305c-c000.zstd.parquet";
  const OVERTURE_SQL = `SELECT names.primary AS nom,
       basic_category AS categorie,
       sources[1].dataset AS source,
       round((bbox.xmin + bbox.xmax) / 2, 6) AS lon,
       round((bbox.ymin + bbox.ymax) / 2, 6) AS lat
FROM 'https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/release/2026-10-21.0/
      theme=places/type=place/part-00009-….zstd.parquet'
WHERE bbox.xmin BETWEEN 6.62 AND 6.66     -- emprise d'Yverdon-les-Bains
  AND bbox.ymin BETWEEN 46.76 AND 46.79;`;
  function demoOverture(root) {
    lazyDemo(root, "▶ Interroger Overture en direct (Amazon S3)", async (status) => {
      status.textContent = " Chargement de DuckDB et de la carte…";
      loadCss(LIBS.maplibreCss);
      const [duck] = await Promise.all([getDuck(), loadScript(LIBS.maplibreJs)]);
      status.textContent = " Lecture du fichier Overture sur Amazon S3…";
      const sql = OVERTURE_SQL.replace(/'https:[\s\S]*?parquet'/, `'${OVERTURE_PLACES}'`);
      const res = await duckRun(duck, sql, "overturemaps");
      const size = 713205738;
      const meter = el("div", { class: "demo-duck-meter", html:
        `<div class="demo-duck-bar"><span style="width:${Math.max(0.5, (100 * res.bytes) / size).toFixed(2)}%"></span></div>` +
        `⏱ ${fmt(res.ms / 1000, 1)} s · <b>${fmt(res.rows.length)} lieux</b> trouvés · <b>${res.req} requêtes HTTP partielles</b>, <b>${humanSize(res.bytes)}</b> lus sur ${humanSize(size)} (${fmt((100 * res.bytes) / size, 2)} %)` });
      const cats = {};
      res.rows.forEach((r) => { const c = r[1] || "(sans catégorie)"; cats[c] = (cats[c] || 0) + 1; });
      const top = Object.entries(cats).sort((a, b) => b[1] - a[1]).slice(0, 8);
      const srcs = {};
      res.rows.forEach((r) => { const s = r[2] || "?"; srcs[s] = (srcs[s] || 0) + 1; });
      const mapDiv = el("div", { class: "demo-map" });
      root.append(
        el("pre", { class: "demo-pre", text: OVERTURE_SQL }),
        meter, mapDiv,
        el("div", { class: "demo-views" }, [
          el("div", { html: `<b>Catégories les plus fréquentes</b><table class="demo-table">${top.map(([c, n]) => `<tr><td>${esc(c)}</td><td class="demo-num">${fmt(n)}</td></tr>`).join("")}</table>` }),
          el("div", { html: `<b>Provenance (sources[1].dataset)</b><table class="demo-table">${Object.entries(srcs).sort((a, b) => b[1] - a[1]).map(([c, n]) => `<tr><td>${esc(c)}</td><td class="demo-num">${fmt(n)}</td></tr>`).join("")}</table><p class="demo-stats">Licences : CDLA Permissive 2.0, ou Apache 2.0 pour les lieux issus de Foursquare.</p>` }),
        ])
      );
      const fc = { type: "FeatureCollection", features: res.rows.map((r) => ({ type: "Feature", properties: { nom: r[0] || "(sans nom)", cat: r[1] || "", src: r[2] || "" }, geometry: { type: "Point", coordinates: [r[3], r[4]] } })) };
      const map = new maplibregl.Map({ container: mapDiv, style: "https://demotiles.maplibre.org/style.json", center: [6.64, 46.775], zoom: 13.2, attributionControl: { compact: true } });
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }));
      map.on("load", () => {
        map.addSource("swisstopo", { type: "raster", tileSize: 256, bounds: [5.9, 45.8, 10.5, 47.8], minzoom: 7,
          tiles: ["https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-grau/default/current/3857/{z}/{x}/{y}.jpeg"], attribution: "© swisstopo" });
        map.addLayer({ id: "swisstopo", type: "raster", source: "swisstopo" });
        map.addSource("emprise", { type: "geojson", data: { type: "Feature", geometry: { type: "Polygon", coordinates: [[[6.62, 46.76], [6.66, 46.76], [6.66, 46.79], [6.62, 46.79], [6.62, 46.76]]] } } });
        map.addLayer({ id: "emprise", type: "line", source: "emprise", paint: { "line-color": "#c62828", "line-width": 2, "line-dasharray": [2, 2] } });
        map.addSource("lieux", { type: "geojson", data: fc, attribution: "© Overture Maps Foundation" });
        map.addLayer({ id: "lieux", type: "circle", source: "lieux", paint: { "circle-radius": 4, "circle-color": "#00796b", "circle-stroke-color": "#fff", "circle-stroke-width": 1 } });
        map.fitBounds([[6.62, 46.76], [6.66, 46.79]], { padding: 20, duration: 0 });
        const popup = new maplibregl.Popup({ closeButton: false });
        map.on("click", "lieux", (e) => { const p = e.features[0].properties; popup.setLngLat(e.lngLat).setHTML(`<b>${esc(p.nom)}</b><br>${esc(p.cat)}<br><small>source : ${esc(p.src)}</small>`).addTo(map); });
        map.on("mouseenter", "lieux", () => (map.getCanvas().style.cursor = "pointer"));
        map.on("mouseleave", "lieux", () => (map.getCanvas().style.cursor = ""));
      });
    });
  }

  // ---------------------------------------------------------------- Chapitre 2 : indices spectraux Sentinel-2
  // Extrait swissEO S2-SR v200 du 12.07.2025 (12 × 11 km autour d'Yverdon, 10 m, MN95).
  // Deux images WebP sans perte : RVB = (B4, B3, B2), PIR-SWIR = (B8, B11, B12).
  // Chaque octet code une réflectance en racine carrée (niveaux plus serrés pour les faibles valeurs, l'eau) :
  // r = ((v − 1) / 254)² × 0,65 ; v = 0 = pas de donnée.
  const S2 = {
    w: 1200, h: 1100, e0: 2533000, n0: 1186500, px: 10, rmax: 0.65,
    // coins (lon, lat) : haut-gauche, haut-droit, bas-droit, bas-gauche
    coins: [[6.560538, 46.826264], [6.717799, 46.827366], [6.719124, 46.728421], [6.562151, 46.727321]],
  };
  const PAL = {
    veg: [[0, "#2c5aa0"], [0.18, "#d9d4c7"], [0.36, "#e8d98a"], [0.55, "#a6d96a"], [0.75, "#4daf4a"], [1, "#00582a"]],
    eau: [[0, "#8c510a"], [0.35, "#dfc27d"], [0.5, "#f5f5f5"], [0.7, "#6baed6"], [1, "#08306b"]],
    humid: [[0, "#8c510a"], [0.4, "#f6e8c3"], [0.6, "#c7eae5"], [1, "#01665e"]],
    bati: [[0, "#1a9850"], [0.45, "#d9ef8b"], [0.6, "#f7f7f7"], [0.8, "#fc8d59"], [1, "#b2182b"]],
    feu: [[0, "#67000d"], [0.3, "#fc9272"], [0.5, "#fff5eb"], [0.75, "#74c476"], [1, "#00441b"]],
    libre: [[0, "#440154"], [0.25, "#3b528b"], [0.5, "#21918c"], [0.75, "#5ec962"], [1, "#fde725"]],
  };
  const IDX = [
    { id: "ndvi", g: "Végétation", nom: "NDVI", long: "Normalized Difference Vegetation Index", f: "(B8 − B4) / (B8 + B4)",
      fn: (b) => (b.B8 - b.B4) / (b.B8 + b.B4), min: -0.2, max: 0.9, pal: "veg",
      bandes: "PIR (B8) et rouge (B4)",
      txt: "L'indice de végétation le plus utilisé. Une feuille en bonne santé <b>absorbe le rouge</b> pour la photosynthèse et <b>réfléchit fortement le proche infrarouge</b>. Plus la différence est grande, plus la végétation est dense et vigoureuse.",
      lire: "Forêts et cultures en croissance en vert foncé (> 0,6), champs moissonnés et ville en beige (0,1 à 0,3). Sur le lac, rouge et PIR sont tous deux très faibles : le NDVI reste proche de 0 à −0,1 (gris-bleu) et devient bruité." },
    { id: "gndvi", g: "Végétation", nom: "GNDVI", long: "Green NDVI", f: "(B8 − B3) / (B8 + B3)",
      fn: (b) => (b.B8 - b.B3) / (b.B8 + b.B3), min: -0.2, max: 0.9, pal: "veg",
      bandes: "PIR (B8) et vert (B3)",
      txt: "Variante du NDVI où le rouge est remplacé par le <b>vert</b>. Le vert est sensible à la <b>teneur en chlorophylle</b> : l'indice sature moins sur les cultures très denses et sert au suivi de la fertilisation (azote).",
      lire: "Image proche du NDVI, avec des contrastes plus marqués entre cultures denses." },
    { id: "evi", g: "Végétation", nom: "EVI", long: "Enhanced Vegetation Index", f: "2,5 × (B8 − B4) / (B8 + 6 × B4 − 7,5 × B2 + 1)",
      fn: (b) => 2.5 * (b.B8 - b.B4) / (b.B8 + 6 * b.B4 - 7.5 * b.B2 + 1), min: -0.2, max: 0.9, pal: "veg",
      bandes: "PIR (B8), rouge (B4) et bleu (B2)",
      txt: "NDVI « amélioré » : la bande <b>bleue</b> corrige une partie des effets de l'atmosphère, et les coefficients réduisent l'influence du sol. L'EVI <b>sature moins</b> que le NDVI dans les forêts et cultures très denses.",
      lire: "Les forêts denses se distinguent mieux des cultures qu'avec le NDVI." },
    { id: "savi", g: "Végétation", nom: "SAVI", long: "Soil Adjusted Vegetation Index", f: "1,5 × (B8 − B4) / (B8 + B4 + 0,5)",
      fn: (b) => 1.5 * (b.B8 - b.B4) / (b.B8 + b.B4 + 0.5), min: -0.2, max: 0.9, pal: "veg",
      bandes: "PIR (B8) et rouge (B4), avec L = 0,5",
      txt: "NDVI corrigé de l'influence du <b>sol nu</b>, grâce à une constante L (ici 0,5). Utile là où la végétation est <b>clairsemée</b> : jeunes cultures, régions sèches, chantiers.",
      lire: "Valeurs plus basses que le NDVI ; les champs peu couverts ressortent plus nettement." },
    { id: "ndwi", g: "Eau", nom: "NDWI", long: "Normalized Difference Water Index (McFeeters)", f: "(B3 − B8) / (B3 + B8)",
      fn: (b) => (b.B3 - b.B8) / (b.B3 + b.B8), min: -0.8, max: 0.8, pal: "eau",
      bandes: "vert (B3) et PIR (B8)",
      txt: "Détecte l'<b>eau libre</b> : l'eau réfléchit un peu de vert mais <b>absorbe presque tout le proche infrarouge</b>. L'indice est positif sur l'eau et négatif sur la végétation.",
      lire: "Le lac de Neuchâtel, la Thièle et les canaux en bleu ; la végétation en brun." },
    { id: "mndwi", g: "Eau", nom: "MNDWI", long: "Modified NDWI", f: "(B3 − B11) / (B3 + B11)",
      fn: (b) => (b.B3 - b.B11) / (b.B3 + b.B11), min: -0.8, max: 0.8, pal: "eau",
      bandes: "vert (B3) et infrarouge moyen SWIR (B11, pixel 20 m)",
      txt: "Variante du NDWI avec l'<b>infrarouge moyen</b> (SWIR) au lieu du PIR. Elle sépare mieux l'<b>eau</b> des <b>zones bâties</b>, que le NDWI confond parfois.",
      lire: "Eau en bleu, bâti nettement négatif. Les pixels de 20 m de la bande B11 sont visibles en zoomant." },
    { id: "ndmi", g: "Humidité", nom: "NDMI", long: "Normalized Difference Moisture Index (aussi appelé LSWI)", f: "(B8 − B11) / (B8 + B11)",
      fn: (b) => (b.B8 - b.B11) / (b.B8 + b.B11), min: -0.5, max: 0.6, pal: "humid",
      bandes: "PIR (B8) et SWIR (B11, pixel 20 m)",
      txt: "Mesure la <b>teneur en eau de la végétation</b> : l'eau contenue dans les feuilles absorbe l'infrarouge moyen. Sert au suivi du <b>stress hydrique</b> et des sécheresses (forêts, cultures).",
      lire: "Forêts et cultures irriguées en vert-bleu, champs secs et moissonnés en brun." },
    { id: "ndbi", g: "Bâti", nom: "NDBI", long: "Normalized Difference Built-up Index", f: "(B11 − B8) / (B11 + B8)",
      fn: (b) => (b.B11 - b.B8) / (b.B11 + b.B8), min: -0.6, max: 0.3, pal: "bati",
      bandes: "SWIR (B11, pixel 20 m) et PIR (B8)",
      txt: "Met en évidence les <b>zones bâties</b> : toits, routes et sols minéraux réfléchissent davantage l'infrarouge moyen que le proche infrarouge. Limite : les <b>sols nus</b> (champs moissonnés) réagissent comme le bâti.",
      lire: "Ville d'Yverdon et zones industrielles en rouge, mais aussi certains champs nus : à comparer avec les vraies couleurs." },
    { id: "nbr", g: "Feu", nom: "NBR", long: "Normalized Burn Ratio", f: "(B8 − B12) / (B8 + B12)",
      fn: (b) => (b.B8 - b.B12) / (b.B8 + b.B12), min: -0.5, max: 0.8, pal: "feu",
      bandes: "PIR (B8) et SWIR (B12, pixel 20 m)",
      txt: "Indice des <b>surfaces brûlées</b> : après un incendie, le PIR chute et l'infrarouge moyen augmente. On compare une image avant et après le feu (dNBR) pour cartographier la gravité.",
      lire: "Pas d'incendie à Yverdon : l'indice montre ici surtout l'opposition végétation (vert) / sol nu et bâti (orange)." },
  ];
  const COMPO = [
    { id: "vc", nom: "Vraies couleurs (B4, B3, B2)", txt: "Les trois bandes visibles dans les canaux rouge, vert et bleu de l'écran : l'image ressemble à une photo.", c: (b) => [b.B4 / 0.2, b.B3 / 0.2, b.B2 / 0.2] },
    { id: "fc", nom: "Fausses couleurs (B8, B4, B3)", txt: "Le proche infrarouge dans le canal rouge : la végétation vigoureuse apparaît en rouge vif.", c: (b) => [b.B8 / 0.5, b.B4 / 0.2, b.B3 / 0.2] },
    { id: "swir", nom: "Infrarouge moyen (B12, B8, B4)", txt: "Le SWIR dans le canal rouge : sols nus et bâti en rose-brun, végétation en vert, eau en noir.", c: (b) => [b.B12 / 0.35, b.B8 / 0.5, b.B4 / 0.2] },
  ];
  const BANDES = ["B2", "B3", "B4", "B8", "B11", "B12"];

  // Formules approchées de swisstopo : WGS84 → MN95 (précision métrique)
  function wgsVersMn95(lon, lat) {
    const p = (lat * 3600 - 169028.66) / 10000, l = (lon * 3600 - 26782.5) / 10000;
    return [
      2600072.37 + 211455.93 * l - 10938.51 * l * p - 0.36 * l * p * p - 44.54 * l * l * l,
      1200147.07 + 308807.95 * p + 3745.25 * l * l + 76.63 * p * p - 194.56 * l * l * p + 119.79 * p * p * p,
    ];
  }

  function rampe(stops) {
    const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const lut = new Uint8ClampedArray(256 * 3);
    for (let i = 0; i < 256; i++) {
      const t = i / 255;
      let k = 0;
      while (k < stops.length - 2 && t > stops[k + 1][0]) k++;
      const [t0, c0] = stops[k], [t1, c1] = stops[k + 1];
      const u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
      const a = hex(c0), b = hex(c1);
      for (let j = 0; j < 3; j++) lut[i * 3 + j] = a[j] + (b[j] - a[j]) * u;
    }
    return lut;
  }

  async function lireBandes(urlRvb, urlPir) {
    const lire = async (url) => {
      const blob = await (await fetch(url)).blob();
      const bmp = await createImageBitmap(blob, { premultiplyAlpha: "none", colorSpaceConversion: "none" });
      const c = el("canvas", { width: S2.w, height: S2.h });
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(bmp, 0, 0);
      return ctx.getImageData(0, 0, S2.w, S2.h).data;
    };
    const [a, b] = await Promise.all([lire(urlRvb), lire(urlPir)]);
    const n = S2.w * S2.h;
    const out = {};
    BANDES.forEach((nom) => (out[nom] = new Float32Array(n)));
    const src = [["B4", a, 0], ["B3", a, 1], ["B2", a, 2], ["B8", b, 0], ["B11", b, 1], ["B12", b, 2]];
    for (const [nom, d, o] of src) {
      const t = out[nom];
      for (let i = 0; i < n; i++) { const v = d[i * 4 + o]; t[i] = v === 0 ? NaN : ((v - 1) / 254) ** 2 * S2.rmax; }
    }
    return out;
  }

  function demoIndices(root) {
    lazyDemo(root, "Charger l'image Sentinel‑2 et la carte (2,5 Mo)", async () => {
      loadCss(LIBS.maplibreCss);
      const [bd] = await Promise.all([lireBandes(root.dataset.rvb, root.dataset.pir), loadScript(LIBS.maplibreJs)]);
      const n = S2.w * S2.h;

      // ---- Contrôles
      const sel = el("select", { "aria-label": "Indice ou composition affichée" });
      const groupes = {};
      for (const ix of IDX) {
        if (!groupes[ix.g]) { groupes[ix.g] = el("optgroup", { label: ix.g }); sel.appendChild(groupes[ix.g]); }
        groupes[ix.g].appendChild(el("option", { value: ix.id, text: `${ix.nom} – ${ix.long}` }));
      }
      const og = el("optgroup", { label: "Compositions colorées" });
      COMPO.forEach((c) => og.appendChild(el("option", { value: c.id, text: c.nom })));
      sel.appendChild(og);
      const ol = el("optgroup", { label: "À vous" });
      ol.appendChild(el("option", { value: "libre", text: "Formule libre (calculatrice raster)" }));
      sel.appendChild(ol);

      const formule = el("input", { type: "text", spellcheck: "false", size: "34", value: "(B8 - B4) / (B8 + B4)", "aria-label": "Formule" });
      const formuleRow = el("div", { class: "demo-row" }, [el("span", { text: "Formule :" }), formule, el("small", { text: "bandes B2 B3 B4 B8 B11 B12, opérateurs + − × ÷ ( )" })]);
      formuleRow.style.display = "none";
      const opac = el("input", { type: "range", min: "0", max: "100", value: "85", "aria-label": "Opacité" });
      const fond = el("select", { "aria-label": "Fond de carte" });
      fond.append(el("option", { value: "swissimage", text: "Orthophoto SWISSIMAGE" }), el("option", { value: "pixelkarte-grau", text: "Carte nationale (gris)" }));
      root.append(
        el("div", { class: "demo-row" }, [el("span", { text: "Afficher :" }), sel]),
        formuleRow,
        el("div", { class: "demo-row" }, [el("span", { text: "Opacité :" }), opac, el("span", { text: "Fond :" }), fond]),
      );
      const info = el("div", { class: "demo-info demo-idx-info" });
      const legende = el("canvas", { class: "demo-idx-leg", width: "400", height: "14" });
      const legTxt = el("div", { class: "demo-idx-legtxt" });
      const legNote = el("div", { class: "demo-idx-legtxt" });
      const legBox = el("div", { class: "demo-idx-legbox" }, [legende, legTxt, legNote]);
      const mapDiv = el("div", { class: "demo-map" });
      const lecture = el("div", { class: "demo-stats demo-idx-val", text: "Cliquez sur la carte pour lire les valeurs d'un pixel." });
      root.append(info, legBox, mapDiv, lecture);

      // ---- Rendu de l'image calculée
      const cv = el("canvas", { width: S2.w, height: S2.h });
      const ctx = cv.getContext("2d");
      const img = ctx.createImageData(S2.w, S2.h);
      const px = {};
      let valeurs = new Float32Array(n), courant = null, urlCourante = null;

      function pixel(i) { for (const b of BANDES) px[b] = bd[b][i]; return px; }

      function compilerLibre(txt) {
        const t = txt.replace(/,/g, ".").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
        if (!/^[\sB0-9.+\-*/()]+$/.test(t)) throw new Error("caractère non autorisé");
        const bandes = t.match(/B\d+/g) || [];
        const inc = bandes.find((b) => !BANDES.includes(b));
        if (inc) throw new Error(`bande ${inc} non disponible`);
        if (/B(?!\d)/.test(t)) throw new Error("bande incomplète");
        const f = new Function("b", "return (" + t.replace(/B(\d+)/g, "b.B$1") + ");");
        f(pixel(0));
        return f;
      }

      function plage(v) {
        const ech = [];
        for (let i = 0; i < n; i += 37) if (Number.isFinite(v[i])) ech.push(v[i]);
        ech.sort((a, b) => a - b);
        if (!ech.length) return [0, 1];
        const lo = ech[Math.floor(ech.length * 0.02)], hi = ech[Math.floor(ech.length * 0.98)];
        return lo === hi ? [lo - 1, hi + 1] : [lo, hi];
      }

      function dessiner() {
        const id = sel.value, d = img.data;
        const compo = COMPO.find((c) => c.id === id);
        formuleRow.style.display = id === "libre" ? "" : "none";
        if (compo) {
          courant = { compo };
          for (let i = 0; i < n; i++) {
            const b = pixel(i);
            if (Number.isNaN(b.B4)) { d[i * 4 + 3] = 0; continue; }
            const [r, g, bl] = compo.c(b);
            d[i * 4] = 255 * Math.sqrt(Math.min(1, r)); d[i * 4 + 1] = 255 * Math.sqrt(Math.min(1, g)); d[i * 4 + 2] = 255 * Math.sqrt(Math.min(1, bl)); d[i * 4 + 3] = 255;
          }
          info.innerHTML = `<b>${compo.nom}</b><br>${compo.txt}`;
          legBox.style.display = "none";
        } else {
          let ix = IDX.find((x) => x.id === id);
          if (id === "libre") {
            let f;
            try { f = compilerLibre(formule.value); formule.classList.remove("demo-ko"); }
            catch (e) { formule.classList.add("demo-ko"); info.innerHTML = `❌ Formule invalide : ${esc(e.message)}`; return; }
            ix = { nom: "Formule libre", f: formule.value, fn: f, pal: "libre", libre: true,
              txt: "Comme la <i>Calculatrice raster</i> de QGIS : chaque pixel du résultat est calculé à partir des réflectances des bandes au même endroit. L'échelle des couleurs s'adapte aux valeurs obtenues (2 % à 98 %)." };
          }
          for (let i = 0; i < n; i++) valeurs[i] = ix.fn(pixel(i));
          const [mn, mx] = ix.libre ? plage(valeurs) : [ix.min, ix.max];
          const lut = rampe(PAL[ix.pal]);
          for (let i = 0; i < n; i++) {
            const v = valeurs[i];
            if (Number.isNaN(bd.B4[i])) { d[i * 4 + 3] = 0; continue; }
            // division par zéro ou résultat infini (réflectances nulles, p. ex. l'eau dans le SWIR) : gris
            if (!Number.isFinite(v)) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 110; d[i * 4 + 3] = 255; continue; }
            const k = Math.max(0, Math.min(255, Math.round(((v - mn) / (mx - mn)) * 255))) * 3;
            d[i * 4] = lut[k]; d[i * 4 + 1] = lut[k + 1]; d[i * 4 + 2] = lut[k + 2]; d[i * 4 + 3] = 255;
          }
          courant = { ix, mn, mx };
          info.innerHTML = `<b>${ix.nom}</b>${ix.long ? ` <small>(${ix.long})</small>` : ""}<br><code>${esc(ix.f)}</code>${ix.bandes ? ` · bandes : ${ix.bandes}` : ""}<br>${ix.txt}${ix.lire ? `<br>🧵 <i>${ix.lire}</i>` : ""}`;
          legBox.style.display = "";
          const lg = legende.getContext("2d");
          for (let x = 0; x < legende.width; x++) {
            const k = Math.round((x / (legende.width - 1)) * 255) * 3;
            lg.fillStyle = `rgb(${lut[k]},${lut[k + 1]},${lut[k + 2]})`;
            lg.fillRect(x, 0, 1, legende.height);
          }
          const f2 = (v) => fmt(v, Math.abs(mx - mn) < 5 ? 2 : 0);
          legTxt.innerHTML = `<span>${f2(mn)}</span><span>${f2((mn + mx) / 2)}</span><span>${f2(mx)}</span>`;
          let nInf = 0;
          for (let i = 0; i < n; i += 7) if (!Number.isFinite(valeurs[i])) nInf++;
          legNote.textContent = nInf ? "Gris : pas de valeur (division par zéro, quand les deux bandes valent 0, par exemple l'eau dans l'infrarouge moyen)." : "";
        }
        ctx.putImageData(img, 0, 0);
        cv.toBlob((blob) => pousser(URL.createObjectURL(blob)));
      }

      // Une seule mise à jour d'image à la fois : MapLibre annule sinon le chargement précédent
      let occupe = false, suivante = null;
      function pousser(url) {
        const src = map.getSource("s2");
        if (!src) { ajouterCouche(url); return; }
        if (occupe) { if (suivante) URL.revokeObjectURL(suivante); suivante = url; return; }
        occupe = true;
        const fin = () => {
          clearTimeout(garde); map.off("sourcedata", surDonnees); occupe = false;
          if (urlCourante && urlCourante !== url) URL.revokeObjectURL(urlCourante);
          urlCourante = url;
          if (suivante) { const u = suivante; suivante = null; pousser(u); }
        };
        const surDonnees = (e) => { if (e.sourceId === "s2" && e.sourceDataType === "metadata") fin(); };
        const garde = setTimeout(fin, 3000);
        map.on("sourcedata", surDonnees);
        src.updateImage({ url, coordinates: S2.coins });
      }

      // ---- Carte
      const tuiles = (couche) => [`https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.${couche}/default/current/3857/{z}/{x}/{y}.jpeg`];
      const map = new maplibregl.Map({
        container: mapDiv,
        style: { version: 8, sources: { fond: { type: "raster", tiles: tuiles("swissimage"), tileSize: 256, maxzoom: 19, attribution: "© swisstopo" } },
          layers: [{ id: "fond", type: "raster", source: "fond" }] },
        bounds: [[6.5605, 46.7273], [6.7192, 46.8274]],
        maxZoom: 18.5,
        attributionControl: { compact: false, customAttribution: "Sentinel‑2 : swissEO S2‑SR (Copernicus)" },
      });
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }));
      map.addControl(new maplibregl.ScaleControl({ unit: "metric" }));
      root._map = map; // pour le débogage depuis la console
      let pret = false, enAttente = null;
      function ajouterCouche(url) {
        if (!pret) { enAttente = url; return; }
        urlCourante = url;
        map.addSource("s2", { type: "image", url, coordinates: S2.coins });
        map.addLayer({ id: "s2", type: "raster", source: "s2", paint: { "raster-opacity": opac.value / 100, "raster-resampling": "nearest", "raster-fade-duration": 0 } });
      }
      map.on("load", () => {
        pret = true;
        if (enAttente) ajouterCouche(enAttente);
      });
      const popup = new maplibregl.Popup({ closeButton: true, maxWidth: "260px" });
      map.on("click", (e) => {
        const [E, N] = wgsVersMn95(e.lngLat.lng, e.lngLat.lat);
        const c = Math.floor((E - S2.e0) / S2.px), r = Math.floor((S2.n0 - N) / S2.px);
        if (c < 0 || r < 0 || c >= S2.w || r >= S2.h) { popup.remove(); lecture.textContent = "Hors de l'extrait Sentinel‑2."; return; }
        const i = r * S2.w + c, b = pixel(i);
        const refl = BANDES.map((k) => `${k} ${fmt(b[k], 3)}`).join(" · ");
        let html = `<b>E ${fmt(E)} · N ${fmt(N)}</b><br><small>réflectances : ${refl}</small>`;
        if (courant && courant.ix) {
          const v = valeurs[i];
          html = `<b>${esc(courant.ix.nom)} = ${Number.isFinite(v) ? fmt(v, 3) : "—"}</b><br>` + html;
        }
        popup.setLngLat(e.lngLat).setHTML(html).addTo(map);
        lecture.innerHTML = html.replace(/<br>/g, " · ");
      });
      opac.addEventListener("input", () => map.getLayer("s2") && map.setPaintProperty("s2", "raster-opacity", opac.value / 100));
      fond.addEventListener("change", () => {
        map.removeLayer("fond");
        if (map.getLayer("s2")) map.removeLayer("s2");
        map.removeSource("fond");
        map.addSource("fond", { type: "raster", tiles: tuiles(fond.value), tileSize: 256, maxzoom: 19, attribution: "© swisstopo" });
        map.addLayer({ id: "fond", type: "raster", source: "fond" });
        if (map.getSource("s2")) map.addLayer({ id: "s2", type: "raster", source: "s2", paint: { "raster-opacity": opac.value / 100, "raster-resampling": "nearest", "raster-fade-duration": 0 } });
      });
      sel.addEventListener("change", dessiner);
      let tempo;
      formule.addEventListener("input", () => { clearTimeout(tempo); tempo = setTimeout(dessiner, 350); });
      dessiner();
    });
  }

  const demos = {
    pixels: demoPixels, indices: demoIndices, compression: demoCompression, taille: demoTaille, pmtiles: demoPmtiles, quiz: demoQuiz,
    bits: demoBits, decoder: demoDecoder, float: demoFloat, unites: demoUnites, texte: demoTexte, utf8: demoUtf8, fichier: demoFichier, exercices: demoExercices,
    las: demoLas, ifc: demoIfc,
    editeur: demoEditeur, couleurkml: demoCouleurKml, geojsoncarte: demoGeojsonCarte,
    normes: demoNormes, trier: demoTrier, frise: demoFrise,
    pivot: demoPivot, etl: demoEtl, incompat: demoIncompat, normat: demoNormat,
    getmap: demoGetmap, duckdb: demoDuckdb, overture: demoOverture,
  };

  function init() {
    document.querySelectorAll(".demo[data-demo]").forEach((root) => {
      if (root.dataset.ready) return;
      root.dataset.ready = "1";
      const f = demos[root.dataset.demo];
      if (f) Promise.resolve(f(root)).catch((e) => { root.textContent = "Démo indisponible : " + e; });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
