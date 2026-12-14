#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
bash bench/deploy.sh
cd ..
docker compose cp api/pdf_template.html api:/app/pdf_template.html
docker compose exec -T api python3 - <<'PY'
from weasyprint import HTML
from pathlib import Path
from jinja2 import Template
assert Path('/app/report_templates/fonts/InstrumentSans.ttf').is_file()
html = Template(Path('/app/pdf_template.html').read_text()).render(title='Observation record',aim='Observe cell walls.', date='14 Dec 2026')
doc = HTML(string=html).render()
pdf = doc.write_pdf()
families = ' '.join(str(getattr(f,'family','')) for f in getattr(doc,'fonts',{}).values())
assert pdf.startswith(b'%PDF') and b'InstrumentSans' in (pdf + families.encode()).replace(b' ',b''), 'Check PDF font embedding'
print('AI report PDF and Instrument Sans verified')
PY
