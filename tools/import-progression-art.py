#!/usr/bin/env python3
"""Build runtime progression illustrations from the checked-in source art.

Requires Pillow. Run with --stages-only to leave legacy strips and item atlases untouched.
"""
import argparse
from pathlib import Path
import shutil

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'asset-sources/progression'
MEDIA = ROOT / 'media/assets'
STAGE_SIZE = 512

# The seals have uneven vertical gutters; these source-space crops retain the
# complete ornament while excluding the next seal's border. Positions are (row, column).
SEAL_STAGE_CROPS = (
    (76, 0, 228, 251),         # (0, 0): plain yin-yang parchment
    (779, 249, 956, 507),      # (1, 3): blue yin-yang spirit
    (66, 507, 231, 769),       # (2, 0): golden seated figure
    (318, 769, 493, 1024),     # (3, 1): golden celestial seal
    (1003, 1024, 1192, 1286),  # (4, 4): ornate black-and-gold yin-yang
)


def save_lossless(image: Image.Image, target: Path) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    image.save(target, 'WEBP', lossless=True, exact=True, method=6)
    with Image.open(target) as encoded:
        if encoded.size != image.size or ImageChops.difference(image.convert('RGBA'), encoded.convert('RGBA')).getbbox():
            raise RuntimeError(f'Lossless WebP differs from source pixels: {target.relative_to(ROOT)}')


def fit_tile(image: Image.Image, size: int = 128, inset: int = 6) -> Image.Image:
    tile = image.convert('RGBA')
    bounds = tile.getchannel('A').getbbox()
    if bounds:
        tile = tile.crop(bounds)
    tile.thumbnail((size - inset * 2, size - inset * 2), Image.Resampling.LANCZOS)
    result = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    result.alpha_composite(tile, ((size - tile.width) // 2, (size - tile.height) // 2))
    return result


def fit_stage(image: Image.Image) -> Image.Image:
    """Center one supplied illustration on a display-sized transparent canvas."""
    tile = image.convert('RGBA')
    # Ignore near-transparent sheet noise only when finding the bounds. Keep the
    # original color and alpha samples, including a four-pixel fringe for glows.
    bounds = tile.getchannel('A').point(lambda alpha: 255 if alpha > 8 else 0).getbbox()
    if not bounds:
        raise ValueError('Progression stage has no visible illustration')
    bounds = (max(0, bounds[0] - 4), max(0, bounds[1] - 4),
              min(tile.width, bounds[2] + 4), min(tile.height, bounds[3] + 4))
    tile = tile.crop(bounds)
    scale = (STAGE_SIZE - 20) / max(tile.size)
    tile = tile.resize((round(tile.width * scale), round(tile.height * scale)), Image.Resampling.LANCZOS)
    result = Image.new('RGBA', (STAGE_SIZE, STAGE_SIZE), (0, 0, 0, 0))
    result.paste(tile, ((STAGE_SIZE - tile.width) // 2, (STAGE_SIZE - tile.height) // 2))
    return result


def export_stages(fire_source: Path, sword_source: Path, charms_source: Path) -> None:
    target = MEDIA / 'effects/progression'
    with Image.open(fire_source) as fire_sheet:
        if fire_sheet.size != (2172, 724):
            raise ValueError(f'Unexpected spirit-fire source size: {fire_sheet.size}')
        for stage in range(5):
            x0, x1 = round(stage * fire_sheet.width / 5), round((stage + 1) * fire_sheet.width / 5)
            tile = fire_sheet.crop((x0, 0, x1, fire_sheet.height))
            save_lossless(fit_stage(tile), target / f'linh_hoa/{stage + 1}.webp')

    with Image.open(sword_source) as sword_sheet:
        sword_sheet = sword_sheet.convert('RGBA')
        if sword_sheet.size != (1536, 1024):
            raise ValueError(f'Unexpected sword-spirit source size: {sword_sheet.size}')
        for row, gender in enumerate(('nam', 'nu')):
            # The five source illustrations are not equal-width columns.
            columns = ((0, 320), (320, 600), (600, 853), (833, 1158), (1158, 1536))
            for stage, (x0, x1) in enumerate(columns):
                tile = sword_sheet.crop((x0, row * 512, x1, (row + 1) * 512))
                # Male stages 3 and 4 have overlapping horizontal bounds. Follow
                # the transparent gap at y=340 to retain both trailing ribbons.
                if gender == 'nam' and stage == 2:
                    tile.paste((0, 0, 0, 0), (833 - x0, 340, tile.width, tile.height))
                elif gender == 'nam' and stage == 3:
                    tile.paste((0, 0, 0, 0), (0, 0, 853 - x0, 340))
                save_lossless(fit_stage(tile), target / f'kiem_linh/{gender}/{stage + 1}.webp')

    with Image.open(charms_source) as charm_sheet:
        if charm_sheet.size != (1223, 1286):
            raise ValueError(f'Unexpected talisman source size: {charm_sheet.size}')
        for stage, bounds in enumerate(SEAL_STAGE_CROPS, 1):
            tile = charm_sheet.crop(bounds)
            if stage == 5:
                # The preceding phoenix's soft lower edge shares the crown's
                # first row. Keep the full crown and clear only its empty sides.
                tile.paste((0, 0, 0, 0), (0, 0, 1088 - bounds[0], 4))
                tile.paste((0, 0, 0, 0), (1112 - bounds[0], 0, tile.width, 4))
            save_lossless(fit_stage(tile), target / f'phu_luc/{stage}.webp')


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--stages-only', action='store_true', help='only rebuild the individual cultivation illustrations')
    args = parser.parse_args()
    icon_source = SOURCE / 'system_icons_5x6.webp'
    fire_source = SOURCE / 'linh_hoa_5_giai_doan.webp'
    sword_source = SOURCE / 'kiem_linh_tien_hoa.webp'
    charms_source = SOURCE / 'phu_luc_25.webp'
    sources = (fire_source, sword_source, charms_source) if args.stages_only else (icon_source, fire_source, sword_source, charms_source)
    for source in sources:
        if not source.is_file():
            raise FileNotFoundError(source)

    export_stages(fire_source, sword_source, charms_source)
    if args.stages_only:
        print('Updated 20 individual cultivation illustrations (512x512); legacy exports unchanged.')
        return

    shutil.copyfile(icon_source, MEDIA / 'ui/icons/system.webp')
    shutil.copyfile(fire_source, MEDIA / 'effects/progression/linh_hoa_atlas.webp')

    with Image.open(sword_source) as sword_sheet:
        sword_sheet = sword_sheet.convert('RGBA')
        if sword_sheet.size != (1536, 1024):
            raise ValueError(f'Unexpected sword-spirit source size: {sword_sheet.size}')
        for row, gender in enumerate(('nam', 'nu')):
            strip = sword_sheet.crop((0, row * 512, 1536, (row + 1) * 512))
            save_lossless(strip, MEDIA / f'effects/progression/kiem_linh_{gender}.webp')

    with Image.open(charms_source) as charm_sheet:
        charm_sheet = charm_sheet.convert('RGBA')
        atlas = Image.new('RGBA', (640, 640), (0, 0, 0, 0))
        for row in range(5):
            y0, y1 = round(row * charm_sheet.height / 5), round((row + 1) * charm_sheet.height / 5)
            for column in range(5):
                x0, x1 = round(column * charm_sheet.width / 5), round((column + 1) * charm_sheet.width / 5)
                tile = fit_tile(charm_sheet.crop((x0, y0, x1, y1)))
                atlas.alpha_composite(tile, (column * 128, row * 128))
        save_lossless(atlas, MEDIA / 'items/phu_luc/chung_02.webp')

    old_stage_tiles = [*(MEDIA / f'effects/progression/linh_hoa_{i:02}.webp' for i in range(1, 6)),
                       *(MEDIA / f'effects/progression/kiem_linh_{gender}_{i:02}.webp'
                         for gender in ('nam', 'nu') for i in range(1, 6))]
    for image in old_stage_tiles:
        image.unlink(missing_ok=True)
    print('Updated system icon sheet, complete cultivation strips, 20 cultivation stages, and 25-item talisman atlas.')


if __name__ == '__main__':
    main()
