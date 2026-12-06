"""Pack reviewed bookmark frames without changing a fallback's era/time layout.

Usage: pack.py DIST LAYOUTS RENDERS ID [ID ...]
RENDERS contains ERA-ID-MODE.png from the native scene review. Both existing
WebP and AVIF versions are refreshed; no new format is introduced implicitly.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

dist, layout_file, rendered = map(Path, sys.argv[1:4])
layouts = json.loads(layout_file.read_text())
reports = []
for name in sys.argv[4:]:
    spec = layouts[name]
    destination = dist / spec['file']
    width, height = Image.open(destination).size
    columns, rows = spec['columns'], spec['rows']
    assert width % columns == 0 and height % rows == 0
    cell_size = (width // columns, height // rows)
    assert abs(cell_size[0] / cell_size[1] - 5 / 3) < .005, (name, cell_size)
    assert len(spec['cells']) == columns * rows, name
    sheet = Image.new('RGB', (width, height))
    for index, (era, mode) in enumerate(spec['cells']):
        source = rendered / f'{era}-{name}-{mode}.png'
        frame = Image.open(source).convert('RGB')
        assert abs(frame.width / frame.height - 5 / 3) < .005, source
        frame = frame.resize(cell_size, Image.Resampling.LANCZOS)
        sheet.paste(frame, ((index % columns) * cell_size[0], (index // columns) * cell_size[1]))
    for path in [destination, destination.with_suffix('.avif')]:
        if not path.exists():
            continue
        original_size = Image.open(path).size
        assert original_size[0] % columns == 0 and original_size[1] % rows == 0
        assert abs(original_size[0] / columns / (original_size[1] / rows) - 5 / 3) < .005
        encoded = sheet.resize(original_size, Image.Resampling.LANCZOS)
        expected = np.asarray(encoded, dtype=np.float32)
        if path.suffix == '.webp':
            encoded.save(path, quality=92, method=6)
        else:
            encoded.save(path, quality=87, speed=6)
        with Image.open(path) as decoded:
            decoded.load()
            assert decoded.size == original_size, path
            difference = np.asarray(decoded.convert('RGB'), dtype=np.float32) - expected
            rms = float(np.sqrt(np.mean(difference * difference)))
            assert rms < 9, (path, rms)
        reports.append({'file':str(path.relative_to(dist)), 'size':list(original_size), 'rms':round(rms,4)})
print(json.dumps(reports, indent=2))
