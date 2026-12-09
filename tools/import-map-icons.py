#!/usr/bin/env python3
"""Extract the supplied transparent landmark icons without altering their pixels.

Requires Pillow. Run: python3 tools/import-map-icons.py
The original sheet is archived in asset-sources/maps/landmarks.webp.
"""
from pathlib import Path

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'asset-sources/maps/landmarks.webp'
TARGET = ROOT / 'media/assets/maps/icons'

# The sheet has uneven columns. Explicit bounds exclude neighbouring artwork.
CROPS = {
    'province': (606, 7, 697, 77),
    'sect': (7, 8, 79, 77),
    'clan': (695, 80, 768, 142),
    'city': (607, 81, 694, 142),
    'dungeon': (501, 276, 561, 337),
    'gate': (376, 397, 437, 456),
    'hall': (155, 8, 226, 77),
    'library': (303, 8, 346, 78),
    'market': (290, 80, 368, 142),
    'forest': (297, 141, 373, 207),
    'desert': (585, 214, 648, 272),
    'river': (0, 206, 80, 272),
    'lake': (373, 207, 450, 272),
    'field': (2, 144, 80, 205),
    'mine': (508, 337, 575, 395),
    'ruins': (228, 272, 299, 337),
    'peak': (588, 142, 688, 208),
    'snow_peak': (687, 141, 768, 209),
    'town': (152, 81, 226, 142),
    'treasure': (8, 337, 79, 390),
    'alchemy': (305, 336, 370, 395),
    'forge': (164, 337, 225, 395),
    'spirit_stone': (444, 337, 505, 395),
}


def main() -> None:
    TARGET.mkdir(parents=True, exist_ok=True)
    with Image.open(SOURCE) as source:
        if source.size != (768, 512):
            raise ValueError(f'Unexpected landmark sheet size: {source.size}')
        sheet = source.convert('RGBA')
        for name, bounds in CROPS.items():
            tile = sheet.crop(bounds)
            visible = tile.getchannel('A').getbbox()
            if not visible:
                raise ValueError(f'Empty landmark: {name}')
            tile = tile.crop(visible)
            # A transparent fringe keeps the original edge pixels inside the tile.
            icon = Image.new('RGBA', (tile.width + 4, tile.height + 4))
            icon.paste(tile, (2, 2))
            target = TARGET / f'{name}.webp'
            icon.save(target, 'WEBP', lossless=True, exact=True, method=6)
            with Image.open(target) as encoded:
                if encoded.size != icon.size or ImageChops.difference(icon, encoded.convert('RGBA')).getbbox():
                    raise RuntimeError(f'Lossless export differs: {target}')
    print(f'Exported {len(CROPS)} transparent map icons from the supplied sheet.')


if __name__ == '__main__':
    main()
