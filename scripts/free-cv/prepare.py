#!/usr/bin/env python3
"""Make the free downloads from HWG's own designed Word CVs.

Usage: python3 -I scripts/free-cv/prepare.py <folder with the HWG_*_CV_Designed.docx and HWG_*_CV_ATS.docx files>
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
    'fresher-cv-format': 'Fresher_CV_Designed',
    'it-fresher-cv-template': 'IT_CV_Designed',
    'higher-study-cv-format': 'StudentSOP_CV_Designed',
    'bank-job-cv-format': 'Banker_CV_Designed',
    'teacher-cv-format': 'Teacher_CV_Designed',
    'accountant-cv-format': 'Accountant_CV_Designed',
    'sales-marketing-cv-format': 'Sales_CV_Designed',
    'ngo-job-cv-format': 'NGO_CV_Designed',
    'office-admin-cv-format': 'Admin_CV_Designed',
    'nurse-cv-format': 'Nurse_CV_Designed',
    'doctor-cv-format': 'Doctor_CV_Designed',
    'civil-engineer-cv-format': 'Civil_CV_Designed',
    'driver-cv-format': 'Driver_CV_Designed',
    'gulf-job-cv-format': 'Gulf_CV_Designed',
    'simple-fresher-cv-format': 'Fresher_CV_ATS',
    'simple-office-cv-format': 'Admin_CV_ATS',
}
OLD, NEW = b'yourname@gmail.com', b'yourname@example.com'

src = Path(sys.argv[1])
out = Path(__file__).resolve().parents[2] / 'public' / 'free-cv'
out.mkdir(parents=True, exist_ok=True)
for slug, name in FILES.items():
    changed = 0
    with zipfile.ZipFile(src / f'HWG_{name}.docx') as a, zipfile.ZipFile(out / f'{slug}.docx', 'w', zipfile.ZIP_DEFLATED) as b:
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
