#!/usr/bin/env bash
# Construit le site (MkDocs) et les slides (Marp) dans site/.
# Usage : scripts/build.sh          build complet
#         scripts/build.sh --serve  assemble le contenu puis lance mkdocs serve
set -euo pipefail

cd "$(dirname "$0")/.."

MARP_VERSION="4.5.1"
CONTENT=(README.md formats-interfaces assets)

# 1. Assemblage du contenu dans build/docs (MkDocs refuse docs_dir: .)
rm -rf build/docs
mkdir -p build/docs
cp -R "${CONTENT[@]}" build/docs/
# Géoportail d'exemple (exercice 13) : l'application vient du modèle, les données de exemple/
GEO=formats-interfaces/exercices/ex13-geoportail-communal
cp -R "$GEO/modele/index.html" "$GEO/modele/app" "build/docs/$GEO/exemple/"

if [[ "${1:-}" == "--serve" ]]; then
  exec mkdocs serve
fi

# 2. Site MkDocs
mkdocs build --clean

# 3. Slides Marp : chaque slides.md -> slides.html et slides.pdf à côté du README du chapitre
for src in formats-interfaces/*/slides.md; do
  out="site/${src%.md}"
  mkdir -p "$(dirname "$out")"
  npx --yes "@marp-team/marp-cli@${MARP_VERSION}" \
    "$src" -o "$out.html" --html --theme-set marp/theme.css < /dev/null
  # Liens des slides (démos, cours, exercices) : ouverture dans un nouvel onglet,
  # sauf les ancres internes à la présentation (href="#…")
  perl -pi -e 's/<a (?![^>]*\btarget=)(?=[^>]*\bhref="(?!#))/<a target="_blank" rel="noopener" /g' "$out.html"
  # --allow-local-files : le navigateur qui produit le PDF doit lire les images du chapitre
  npx --yes "@marp-team/marp-cli@${MARP_VERSION}" \
    "$src" -o "$out.pdf" --pdf --allow-local-files --html --theme-set marp/theme.css < /dev/null
done

# 4. PDF de chaque page de chapitre (cours.pdf à côté de slides.pdf), imprimé par
#    Chrome headless depuis le site construit, servi en HTTP pour que les démos chargent
CHROME="${CHROME_PATH:-}"
if [[ -z "$CHROME" ]]; then
  for c in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
           google-chrome google-chrome-stable chromium chromium-browser; do
    if command -v "$c" > /dev/null 2>&1 || [[ -x "$c" ]]; then CHROME="$c"; break; fi
  done
fi
if [[ -z "$CHROME" ]]; then
  echo "Chrome introuvable (définir CHROME_PATH) : PDF des pages non générés" >&2
else
  PORT=8765
  python3 -m http.server "$PORT" --bind 127.0.0.1 --directory site > /dev/null 2>&1 &
  SERVER_PID=$!
  trap 'kill "$SERVER_PID" 2> /dev/null || true' EXIT
  sleep 1
  for src in formats-interfaces/*/slides.md; do
    chap="$(dirname "$src")"
    "$CHROME" --headless=new --disable-gpu --no-sandbox --no-pdf-header-footer \
      --virtual-time-budget=15000 --print-to-pdf="site/$chap/cours.pdf" \
      "http://127.0.0.1:$PORT/$chap/" 2> /dev/null
  done
  kill "$SERVER_PID" 2> /dev/null || true
  wait "$SERVER_PID" 2> /dev/null || true
fi

# 5. Données des exercices : un zip par exercice (donnees.zip), et un zip des
#    fichiers de secours (secours.zip) quand l'exercice en a
for dir in formats-interfaces/exercices/*/donnees formats-interfaces/exercices/*/secours; do
  [[ -d "$dir" ]] || continue
  ex="$(dirname "$dir")"
  (cd "$dir" && zip -qr -X "$OLDPWD/site/$ex/$(basename "$dir").zip" . -x ".DS_Store" -x "*.copc.laz")
done

echo "Site construit dans site/"
