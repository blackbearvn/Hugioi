#!/usr/bin/env python3
"""Extract supplied animated WebPs into stable, transparent numbered game frames.

Requires Pillow. Run: python3 tools/import-skill-vfx.py [--check]
Originals, checksums and exact frame durations live in asset-sources/effects/ky_nang.
"""
import argparse
import hashlib
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'asset-sources/effects/ky_nang'
TARGET = ROOT / 'media/assets/effects/ky_nang'


def normalize(frames, canvas, padding):
    boxes = [im.getchannel('A').point(lambda x: 255 if x > 8 else 0).getbbox() for im in frames]
    boxes = [box for box in boxes if box]
    if not boxes:
        raise ValueError('Animation has no visible effect')
    box = (max(0, min(b[0] for b in boxes) - 4), max(0, min(b[1] for b in boxes) - 4),
           min(frames[0].width, max(b[2] for b in boxes) + 4),
           min(frames[0].height, max(b[3] for b in boxes) + 4))
    scale = min((canvas - 2 * padding) / (box[2] - box[0]), (canvas - 2 * padding) / (box[3] - box[1]))
    size = (round((box[2] - box[0]) * scale), round((box[3] - box[1]) * scale))
    for frame in frames:
        effect = frame.crop(box).resize(size, Image.Resampling.LANCZOS)
        result = Image.new('RGBA', (canvas, canvas))
        result.paste(effect, ((canvas - size[0]) // 2, canvas - padding - size[1]))
        yield result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    manifest = json.loads((SOURCE / 'manifest.json').read_text())
    total = 0
    for name, info in manifest['animations'].items():
        source = SOURCE / info['source']
        if hashlib.sha256(source.read_bytes()).hexdigest() != info['sha256']:
            raise SystemExit(f'Source checksum mismatch: {source}')
        frames, durations = [], []
        with Image.open(source) as image:
            for index in range(image.n_frames):
                image.seek(index)
                frame = image.convert('RGBA')
                frame.putalpha(frame.getchannel('A').point(lambda x: x if x > 2 else 0))
                frames.append(frame)
                durations.append(image.info['duration'])
        if len(frames) != info['frames'] or durations != info['durations']:
            raise SystemExit(f'Source animation metadata mismatch: {source}')
        expected = set()
        for index, frame in enumerate(normalize(frames, manifest['canvas'], manifest['padding'])):
            target = TARGET / name / f'{index + 1}.webp'
            expected.add(target.name)
            if not args.check:
                target.parent.mkdir(parents=True, exist_ok=True)
                frame.save(target, format='WEBP', lossless=True, exact=True, method=6)
            with Image.open(target) as actual:
                decoded = actual.convert('RGBA')
            if decoded.size != frame.size or decoded.tobytes() != frame.tobytes():
                raise SystemExit(f'Runtime frame differs from normalized original: {target}')
            total += 1
        if {p.name for p in (TARGET / name).iterdir()} != expected:
            raise SystemExit(f'Unexpected runtime frames: {TARGET / name}')
    print(json.dumps({'animations': len(manifest['animations']), 'frames': total, 'verified': True, 'written': not args.check}))


if __name__ == '__main__':
    main()
