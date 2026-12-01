#!/usr/bin/env bash
# PDF, full-size page images (PNG, for download) and small previews (WebP) from the Word files in public/free-cv/.
set -euo pipefail
cd "$(dirname "$0")/../../public/free-cv"
SLUGS=(fresher-cv-format it-fresher-cv-template higher-study-cv-format bank-job-cv-format teacher-cv-format accountant-cv-format sales-marketing-cv-format
  ngo-job-cv-format office-admin-cv-format nurse-cv-format doctor-cv-format civil-engineer-cv-format driver-cv-format gulf-job-cv-format simple-fresher-cv-format simple-office-cv-format)
for s in "${SLUGS[@]}"; do
  f="$s.docx"
  soffice --headless --convert-to pdf "$f" >/dev/null
  pdftoppm -png -r 150 "$s.pdf" "$s-page"
done
python3 -I - "${SLUGS[@]}" <<'PY'
import sys
from PIL import Image
for f in (f'{s}-page-1.png' for s in sys.argv[1:]):
    im = Image.open(f).convert('RGB')
    im.resize((600, round(im.height * 600 / im.width)), Image.LANCZOS).save(f[:-4] + '.webp', 'WEBP', quality=86)
    im.save(f, optimize=True)
PY
