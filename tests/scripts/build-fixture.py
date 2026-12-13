"""Package an already-sanitized disposable database and allowlisted public media.

Maintenance-only dependency: Pillow. Never accepts a production database directly.
"""
import argparse
import hashlib
import io
import json
import tarfile
from pathlib import Path
from PIL import Image, ImageOps

parser = argparse.ArgumentParser()
parser.add_argument('--database', type=Path, required=True)
parser.add_argument('--allowlist', type=Path, required=True)
parser.add_argument('--source', type=Path, required=True)
parser.add_argument('--extra-media', type=Path)
parser.add_argument('--output', type=Path, required=True)
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)
(args.output / 'database.sql.gz').write_bytes(args.database.read_bytes())
missing = []
with tarfile.open(args.output / 'media.tar.gz', 'w:gz') as archive:
    for name in json.loads(args.allowlist.read_text()):
        source = (args.source / 'sites/default/files' / name).resolve()
        if not source.is_relative_to((args.source / 'sites/default/files').resolve()):
            raise ValueError('Unsafe media path')
        if not source.is_file() and args.extra_media:
            source = args.extra_media / name
        if not source.is_file():
            missing.append(name)
            continue
        content = source.read_bytes()
        if source.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp'):
            with Image.open(source) as image:
                image = ImageOps.exif_transpose(image)
                image.thumbnail((1600, 1600))
                output = io.BytesIO()
                format_name = {'.jpg': 'JPEG', '.jpeg': 'JPEG', '.png': 'PNG', '.webp': 'WEBP'}[source.suffix.lower()]
                if format_name == 'JPEG':
                    image = image.convert('RGB')
                image.save(output, format=format_name, quality=75, optimize=True)
                content = output.getvalue()
        info = tarfile.TarInfo('sites/default/files/' + name)
        info.size = len(content)
        info.mode = 0o644
        archive.addfile(info, io.BytesIO(content))
    licensed = Path('themes/custom/bikeadk/plugins/fslightbox-pro-3.3.4')
    for source in (args.source / licensed).rglob('*'):
        if source.is_file() and source.name != '.DS_Store':
            archive.add(source, arcname=str(source.relative_to(args.source)))
manifest = {'format': 1, 'sanitized': True, 'files': {}, 'missingSourceMedia': missing}
for name in ['database.sql.gz', 'database-d10.sql.gz', 'media.tar.gz']:
    path = args.output / name
    if path.exists():
        if path.stat().st_size >= 95 * 1024 * 1024:
            raise ValueError(f'{name} exceeds the private Git asset size limit')
        manifest['files'][name] = hashlib.sha256(path.read_bytes()).hexdigest()
(args.output / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
print(f'Packaged fixture. Missing source media: {len(missing)}. Review manifest before publishing.')
