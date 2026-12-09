#!/usr/bin/env python3
"""Normalize the supplied Thể tu artwork for the existing player renderer.

Requires Pillow. Originals and portrait crop coordinates are archived under
asset-sources/characters/the_tu. Existing animation frames are preserved.
Run: python3 tools/import-body-player.py [--check]
"""
import argparse
import hashlib
import json
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'asset-sources/characters/the_tu'
TARGET = ROOT / 'media/assets/characters/player/the_tu'


def clean_alpha(image):
    image = image.convert('RGBA')
    image.putalpha(image.getchannel('A').point(lambda value: value if value > 2 else 0))
    return image


def visible_box(images):
    # Ignore invisible export specks when finding the character's actual size.
    boxes = [image.getchannel('A').point(lambda value: 255 if value > 16 else 0).getbbox() for image in images]
    boxes = [box for box in boxes if box]
    if not boxes:
        raise ValueError('Source has no visible character')
    box = (min(b[0] for b in boxes), min(b[1] for b in boxes),
           max(b[2] for b in boxes), max(b[3] for b in boxes))
    image = images[0]
    box = (max(0, box[0] - 2), max(0, box[1] - 2),
           min(image.width, box[2] + 2), min(image.height, box[3] + 2))
    return box


def normalize(image, canvas, anchor, body_height, box=None):
    box = box or visible_box([image])
    body = image.crop(box)
    scale = min(body_height / body.height, (canvas[0] - 32) / body.width)
    body = body.resize((round(body.width * scale), round(body.height * scale)), Image.Resampling.LANCZOS)
    result = Image.new('RGBA', tuple(canvas))
    result.paste(body, (anchor[0] - body.width // 2, anchor[1] - body.height))
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    manifest = json.loads((SOURCE / 'manifest.json').read_text())
    output = {}
    for gender, character in manifest['characters'].items():
        images = {}
        for pose in ['dung_chien', 'thien_dinh']:
            info = character[pose]
            file = SOURCE / info['source']
            if hashlib.sha256(file.read_bytes()).hexdigest() != info['sha256']:
                raise SystemExit(f'Source checksum mismatch: {file}')
            with Image.open(file) as image:
                frames, durations = [], []
                for index in range(image.n_frames):
                    image.seek(index)
                    frames.append(clean_alpha(image))
                    durations.append(image.info.get('duration', 0))
            if len(frames) != info['frames'] or durations != info['durations']:
                raise SystemExit(f'Source animation metadata mismatch: {file}')
            images[pose] = frames[0]
            # One crop and one scale for the entire animation: no breathing-size jitter.
            box = visible_box(frames)
            for index, frame in enumerate(frames):
                output[f'{gender}/{pose}/{index + 1}.webp'] = normalize(
                    frame, manifest['canvas'], manifest['anchor'], manifest['height'][pose], box)
        portrait = images['dung_chien'].crop(tuple(character['portrait_box']))
        output[gender + '/chan_dung.webp'] = ImageOps.fit(portrait, (256, 256), method=Image.Resampling.LANCZOS)
    for relative, image in output.items():
        file = TARGET / relative
        if not args.check:
            file.parent.mkdir(parents=True, exist_ok=True)
            image.save(file, format='WEBP', lossless=True, exact=True, method=6)
        with Image.open(file) as actual:
            decoded = actual.convert('RGBA')
        if decoded.size != image.size or decoded.tobytes() != image.tobytes():
            raise SystemExit(f'Runtime image differs from normalized original: {file}')
    print(json.dumps({'originals': 4, 'runtime_images': len(output), 'verified': True, 'written': not args.check}))


if __name__ == '__main__':
    main()
