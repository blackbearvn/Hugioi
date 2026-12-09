#!/usr/bin/env python3
"""Re-cut archived VFX sheets without resizing their pixels. Requires Pillow.

The old frames split 4x2 sheets at fixed coordinates, sometimes through a
neighboring effect. Find low-alpha seams instead, then place every frame on
one square canvas around its original cell center. Keep detached sparks and
soft glow; clear only the annotated foreign regions and alpha <= 2/255.

python3 tools/clean-vfx-frames.py --preview-dir /tmp/hu-vfx-preview
python3 tools/clean-vfx-frames.py --write
python3 tools/clean-vfx-frames.py --check
"""
import argparse
import hashlib
import json
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / 'asset-sources/effects'
RUNTIME = ROOT / 'media/assets/effects'


def low_alpha_seam(alpha, expected, radius):
    """Return one connected top-to-bottom seam, within a bounded search band."""
    width, height = alpha.size
    lo, hi = max(1, expected - radius), min(width - 1, expected + radius + 1)
    count = hi - lo
    if count <= 0:
        raise ValueError('No room for a separator')
    pixels = alpha.tobytes()
    previous, back = [0.0] * count, []
    for y in range(height):
        current, pointers = [], bytearray(count)
        for j, x in enumerate(range(lo, hi)):
            cost, parent = min((previous[k] + (0.5 if k != j else 0), k)
                               for k in range(max(0, j - 1), min(count, j + 2)))
            opacity = max(0, pixels[y * width + x] - 2)
            current.append(cost + opacity * opacity + (x - expected) ** 2 * 0.02)
            pointers[j] = parent - j + 1
        back.append(pointers)
        previous = current
    j = min(range(count), key=lambda k: previous[k])
    result = [0] * height
    for y in range(height - 1, -1, -1):
        result[y] = lo + j
        j += back[y][j] - 1
    return result


def split_original(source, widths, heights):
    if len(widths) != 4 or len(heights) != 2 or min(*widths, *heights) <= 0:
        raise ValueError('Expected a 4x2 source grid with positive dimensions')
    if source.size != (sum(widths), sum(heights)):
        raise ValueError('Source size differs from its archived grid')
    result, y = [], 0
    for height in heights:
        x = 0
        for width in widths:
            result.append(source.crop((x, y, x + width, y + height)))
            x += width
        y += height
    return result


def clean_sheet(source, widths, heights, clear_rects=(), alpha_floor=2, padding=6):
    split_original(source, widths, heights)  # Validate before calculating seams.
    if not 0 <= alpha_floor < 255 or padding < 1:
        raise ValueError('Invalid alpha threshold or padding')
    source = source.convert('RGBA').copy()
    width, height = source.size
    alpha = source.getchannel('A')
    draw = ImageDraw.Draw(alpha)
    for x0, y0, x1, y1 in clear_rects:
        if not (0 <= x0 < x1 <= width and 0 <= y0 < y1 <= height):
            raise ValueError('Foreign-region annotation lies outside the source')
        draw.rectangle((x0, y0, x1 - 1, y1 - 1), fill=0)
    alpha = alpha.point(lambda value: value if value > alpha_floor else 0)
    source.putalpha(alpha)
    columns = [sum(widths[:i]) for i in range(5)]
    vertical = [low_alpha_seam(alpha, columns[i], max(8, int(min(widths) * .22)))
                for i in range(1, 4)]
    horizontal = low_alpha_seam(alpha.transpose(Image.Transpose.TRANSPOSE),
                                heights[0], max(8, int(min(heights) * .15)))
    masks, pixels = [bytearray(width * height) for _ in range(8)], alpha.tobytes()
    for y in range(height):
        cuts = [seam[y] for seam in vertical]
        for x in range(width):
            index = y * width + x
            if pixels[index]:
                column = sum(x >= cut for cut in cuts)
                row = int(y >= horizontal[x])
                masks[row * 4 + column][index] = 255

    pieces, relative_bounds = [], []
    transparent = Image.new('RGBA', source.size)
    for i, mask in enumerate(masks):
        isolated = Image.composite(source, transparent,
                                   Image.frombytes('L', source.size, bytes(mask)))
        box = isolated.getchannel('A').getbbox()
        if box is None:
            raise ValueError(f'Frame {i + 1} is empty')
        # Cell centers preserve the existing player's anchor, including the
        # original 443/444-pixel rounding. Do not center each visible bbox.
        anchor = (columns[i % 4] + widths[i % 4] // 2,
                  sum(heights[:i // 4]) + heights[i // 4] // 2)
        relative = (box[0] - anchor[0], box[1] - anchor[1],
                    box[2] - anchor[0], box[3] - anchor[1])
        pieces.append(isolated.crop(box))
        relative_bounds.append(relative)
    half = max(abs(value) for box in relative_bounds for value in box) + padding
    frames = []
    for piece, box in zip(pieces, relative_bounds):
        frame = Image.new('RGBA', (half * 2, half * 2))
        frame.paste(piece, (half + box[0], half + box[1]))
        frames.append(frame)
    # Every retained source pixel belongs to exactly one frame. Cropping must
    # never silently discard particles or resample the glow's alpha gradient.
    retained_alpha = sum(pixels)
    if sum(sum(frame.getchannel('A').tobytes()) for frame in frames) != retained_alpha:
        raise ValueError('Re-cut lost source pixels')
    return frames, {'size': [half * 2, half * 2], 'anchor': [half, half],
                    'retained_alpha': retained_alpha}


def save_webp(image, target):
    """Write lossless RGBA pixels so animation edges and alpha remain exact."""
    target.parent.mkdir(parents=True, exist_ok=True)
    image.save(target, 'WEBP', lossless=True, exact=True, method=6)


def preview(name, before, after, directory):
    cell, tile_height = 152, 176
    sheet = Image.new('RGB', (cell * 8, tile_height * 2 + 28), '#161b24')
    draw = ImageDraw.Draw(sheet)
    draw.text((8, 6), name + ' | BEFORE / AFTER', fill='#efddb2')
    for row, frames in enumerate((before, after)):
        for n, frame in enumerate(frames):
            thumb = frame.copy()
            thumb.thumbnail((cell - 8, cell - 8))
            x, y = n * cell + 4, 28 + row * tile_height
            draw.rectangle((x, y, x + cell - 8, y + cell - 8), fill='#303744')
            sheet.paste(thumb, (x + (cell - 8 - thumb.width) // 2,
                                y + (cell - 8 - thumb.height) // 2), thumb)
            draw.text((x + 4, y + cell - 2), str(n + 1), fill='white')
    target = directory / name
    target.mkdir(parents=True, exist_ok=True)
    sheet.save(target / 'comparison.jpg', quality=95)
    animation = []
    for frame in after:
        thumb = frame.copy()
        thumb.thumbnail((300, 300))
        canvas = Image.new('RGB', (320, 320), '#202732')
        canvas.paste(thumb, ((320 - thumb.width) // 2, (320 - thumb.height) // 2), thumb)
        animation.append(canvas)
    animation[0].save(target / 'animation.gif', save_all=True,
                      append_images=animation[1:], duration=100, loop=0)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    action = parser.add_mutually_exclusive_group()
    action.add_argument('--write', action='store_true', help='Replace runtime frames')
    action.add_argument('--check', action='store_true', help='Check runtime pixels against the archived sources')
    parser.add_argument('--preview-dir', type=Path)
    args = parser.parse_args()
    manifest = json.loads((SOURCES / 'manifest.json').read_text())
    sources = []
    # Validate every source first so a missing or edited archive cannot cause
    # a partial write of otherwise valid groups.
    for name, info in manifest['groups'].items():
        file = SOURCES / info['source']
        if hashlib.sha256(file.read_bytes()).hexdigest() != info['sha256']:
            raise SystemExit(f'Source checksum mismatch: {name}')
        with Image.open(file) as image:
            source = image.convert('RGBA')
        split_original(source, info['column_widths'], info['row_heights'])
        sources.append((name, info, source))
    report, checked = {}, 0
    for name, info, source in sources:
        frames, metadata = clean_sheet(source, info['column_widths'], info['row_heights'],
                                       info['clear_rects'], manifest['alpha_floor'], manifest['padding'])
        for n, frame in enumerate(frames, 1):
            target = RUNTIME / name / f'{n}.webp'
            if args.write:
                temporary = target.with_name(target.stem + '.tmp.webp')
                save_webp(frame, temporary)
                temporary.replace(target)
            if args.check or args.write:
                with Image.open(target) as image:
                    actual = image.convert('RGBA')
                if actual.size != frame.size or actual.tobytes() != frame.tobytes():
                    raise SystemExit(f'Runtime frame differs from source reconstruction: {target}')
                checked += 1
        if args.preview_dir:
            preview(name, split_original(source, info['column_widths'], info['row_heights']),
                    frames, args.preview_dir)
        report[name] = metadata
    if args.preview_dir:
        (args.preview_dir / 'report.json').write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps({'groups': len(report), 'frames': len(report) * 8, 'verified': checked,
                      'written': args.write, 'preview': str(args.preview_dir) if args.preview_dir else None}))


if __name__ == '__main__':
    main()
