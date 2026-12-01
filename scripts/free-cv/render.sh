#!/usr/bin/env bash
# PDF, full-size page images (PNG, for download) and small previews (WebP) from the Word files in public/free-cv/.
set -euo pipefail
cd "$(dirname "$0")/../../public/free-cv"
for f in *.docx; do
  s="${f%.docx}"
  soffice --headless --convert-to pdf "$f" >/dev/null
  rm -f "$s"-page-*.png "$s"-page-*.webp
  pdftoppm -png -r 150 "$s.pdf" "$s-page"
done
python3 -I - <<'PY'
import glob
from PIL import Image
for f in glob.glob('*-page-*.png'):
    im = Image.open(f).convert('RGB')
    im.resize((600, round(im.height * 600 / im.width)), Image.LANCZOS).save(f[:-4] + '.webp', 'WEBP', quality=82)
    im.convert('P', palette=Image.ADAPTIVE, colors=64).save(f, optimize=True)
PY
