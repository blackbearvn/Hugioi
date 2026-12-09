#!/usr/bin/env python3
"""Convert every PNG under media/assets to pixel-identical lossless WebP."""
from pathlib import Path

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / 'media/assets'


def identical(left: Path, right: Path) -> bool:
    with Image.open(left) as first, Image.open(right) as second:
        if first.size != second.size:
            return False
        return ImageChops.difference(first.convert('RGBA'), second.convert('RGBA')).getbbox() is None


def convert(source: Path) -> None:
    target = source.with_suffix('.webp')
    if target.exists():
        if not identical(source, target):
            raise RuntimeError(f'PNG/WebP collision with different pixels: {source.relative_to(ROOT)}')
        source.unlink()
        return
    temporary = target.with_name(target.stem + '.tmp.webp')
    try:
        with Image.open(source) as image:
            original = image.convert('RGBA')
            original.save(temporary, 'WEBP', lossless=True, exact=True, method=6)
        if not identical(source, temporary):
            raise RuntimeError(f'WebP conversion changed pixels: {source.relative_to(ROOT)}')
        temporary.replace(target)
        source.unlink()
    finally:
        temporary.unlink(missing_ok=True)


def main() -> None:
    files = sorted(ASSETS.rglob('*.png'))
    for source in files:
        convert(source)
    print(f'Converted {len(files)} PNG assets under {ASSETS.relative_to(ROOT)} to lossless WebP.')


if __name__ == '__main__':
    main()
