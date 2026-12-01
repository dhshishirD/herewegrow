#!/usr/bin/env python3
"""Make the free downloads from HWG's own designed Word CVs.

Usage: python3 -I scripts/free-cv/prepare.py <folder with the HWG_*_CV_Designed.docx files>
Then:  bash scripts/free-cv/render.sh

The originals come from Google Drive, HWG/05_Templates/HWG_All_CV_Templates. Two changes only:
the sample e-mail becomes yourname@example.com (the original could be a real mailbox), and the
ZIP's folder entries are dropped. Run the tests afterwards; a new picture must be looked at
before its hash is added to scripts/freeCvPage.test.ts.
"""
import sys
import zipfile
from pathlib import Path

FILES = {
    'fresher-cv-format': 'Fresher',
    'bank-job-cv-format': 'Banker',
    'teacher-cv-format': 'Teacher',
    'it-fresher-cv-template': 'IT',
    'accountant-cv-format': 'Accountant',
    'sales-marketing-cv-format': 'Sales',
    'ngo-job-cv-format': 'NGO',
    'office-admin-cv-format': 'Admin',
    'nurse-cv-format': 'Nurse',
    'gulf-job-cv-format': 'Gulf',
}
OLD, NEW = b'yourname@gmail.com', b'yourname@example.com'

src = Path(sys.argv[1])
out = Path(__file__).resolve().parents[2] / 'public' / 'free-cv'
out.mkdir(parents=True, exist_ok=True)
for slug, name in FILES.items():
    changed = 0
    with zipfile.ZipFile(src / f'HWG_{name}_CV_Designed.docx') as a, zipfile.ZipFile(out / f'{slug}.docx', 'w', zipfile.ZIP_DEFLATED) as b:
        for item in a.infolist():
            if item.is_dir():
                continue
            data = a.read(item)
            if item.filename.endswith('.xml'):
                changed += data.count(OLD)
                data = data.replace(OLD, NEW)
            b.writestr(item.filename, data)
    if not changed:
        sys.exit(f'{slug}: sample e-mail not found, check the file')
    print(slug, 'e-mail replaced', changed)
