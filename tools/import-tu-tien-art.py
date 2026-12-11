#!/usr/bin/env python3
"""Nhập atlas tu tiên; chân dung 128px, kỹ năng chung một atlas WebP 32px.

python3 tools/import-tu-tien-art.py /duong/dan/atlas_chan_dung_tu_tien
Chạy không tham số để dựng lại từ asset-sources/tu_tien_atlas/.
"""
import argparse
from collections import deque
import heapq
import json
from pathlib import Path
import shutil
from PIL import Image, ImageChops, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / 'asset-sources/tu_tien_atlas'
MEDIA = ROOT / 'media/assets'
SOURCES = (
    'atlas_128.png', 'skill_source.webp',
    'linh_thu_real_atlas_5x5_128px.webp', 'linh_thu_real_names_5x5.txt',
    'skill_names_100.txt', 'tuyet_ky_tu_tien_atlas_5x5_128px.webp',
    'tuyet_ky_tu_tien_names_5x5.txt',
)
SKILL_CONFIG = ARCHIVE / 'skill_crops.json'
BEAST_CONFIG = ARCHIVE / 'beast_crops.json'
SKILL_ATLAS = MEDIA / 'ui/skills/skill_atlas.webp'
SKILL_META = ROOT / 'client/assets/skill-atlas.js'



def save(image, target):
    target.parent.mkdir(parents=True, exist_ok=True)
    image.save(target, 'WEBP', lossless=True, method=6, exact=True)
    with Image.open(target) as check:
        if check.convert('RGBA').tobytes() != image.tobytes():
            raise RuntimeError('WebP không trùng pixel: ' + str(target))


def cell(image, index, columns, rows):
    x, y = (index - 1) % columns, (index - 1) // columns
    # Chỉ atlas chân dung dùng lưới chuẩn. Linh thú và kỹ năng có chủ thể
    # tràn khỏi ô; tách theo điểm neo thay vì chặt tại ranh giới lưới.
    box = (round(x * image.width / columns), round(y * image.height / rows),
           round((x + 1) * image.width / columns), round((y + 1) * image.height / rows))
    tile = image.crop(box)
    return tile if tile.size == (128, 128) else tile.resize((128, 128), Image.Resampling.LANCZOS)


def beast_subjects(image, config):
    """Giữ cả phần vượt ô; ngăn thú liền kề dính nhau qua viền alpha mềm."""
    if list(image.size) != config['dimensions']:
        raise ValueError('Kích thước atlas linh thú đã đổi.')
    width, height = image.size
    alpha = image.getchannel('A').tobytes()
    owners = bytearray(len(alpha))
    frontier = []

    def neighbors(at):
        x, y = at % width, at // width
        if x:
            yield at - 1
        if x + 1 < width:
            yield at + 1
        if y:
            yield at - width
        if y + 1 < height:
            yield at + width

    def inside(at, bounds):
        left, top, right, bottom = bounds
        return left <= at % width < right and top <= at // width < bottom

    for label, spec in enumerate(config['subjects'], 1):
        left, top, right, bottom = spec['bounds']
        if not (0 <= left < right <= width and 0 <= top < bottom <= height):
            raise ValueError(f'Giới hạn linh thú {label} nằm ngoài atlas.')
        for x, y in spec['seeds']:
            start = y * width + x
            if not (0 <= x < width and 0 <= y < height and inside(start, spec['bounds'])):
                raise ValueError(f'Điểm neo linh thú {label} nằm ngoài giới hạn.')
            if alpha[start] <= config['core_alpha']:
                raise ValueError(f'Điểm neo linh thú {label} không nằm trên lõi ảnh.')
            pending = [start]
            while pending:
                at = pending.pop()
                if owners[at]:
                    if owners[at] != label:
                        raise ValueError('Hai linh thú dùng chung lõi ảnh; cần sửa điểm neo.')
                    continue
                owners[at] = label
                heapq.heappush(frontier, (-alpha[at], 0, at, label))
                pending.extend(n for n in neighbors(at) if not owners[n]
                               and alpha[n] > config['core_alpha'] and inside(n, spec['bounds']))

    # Ưu tiên vùng đục trước vùng trong mờ để viền hai chủ thể không
    # nối chúng thành một khối như cách lấy thành phần lớn nhất trong ô.
    while frontier:
        opacity, distance, at, label = heapq.heappop(frontier)
        bounds = config['subjects'][label - 1]['bounds']
        for n in neighbors(at):
            if owners[n] or alpha[n] <= config['alpha_floor'] or not inside(n, bounds):
                continue
            owners[n] = label
            heapq.heappush(frontier, (max(opacity, -alpha[n]), distance + 1, n, label))

    for label in range(1, len(config['subjects']) + 1):
        mask = Image.frombytes('L', image.size,
                               bytes(a if owner == label else 0 for a, owner in zip(alpha, owners)))
        bounds = mask.getbbox()
        if not bounds:
            raise ValueError(f'Linh thú {label} rỗng.')
        subject = image.crop(bounds)
        subject.putalpha(mask.crop(bounds))
        yield subject


def build_beasts(check=False):
    config = json.loads(BEAST_CONFIG.read_text())
    image = Image.open(ARCHIVE / config['file']).convert('RGBA')
    size, padding = config['icon_size'], config['padding']
    for index, subject in enumerate(beast_subjects(image, config), 1):
        subject = ImageOps.contain(subject, (size - 2 * padding, size - 2 * padding), Image.Resampling.LANCZOS)
        tile = Image.new('RGBA', (size, size))
        tile.alpha_composite(subject, ((size - subject.width) // 2, (size - subject.height) // 2))
        target = MEDIA / 'characters/linh_thu' / f'{index}.webp'
        if check:
            with Image.open(target) as stored:
                if stored.size != tile.size or stored.convert('RGBA').tobytes() != tile.tobytes():
                    raise RuntimeError(f'Ảnh linh thú {index} chưa được cắt lại từ nguồn.')
        else:
            save(tile, target)
    print(f'Linh thú: {len(config["subjects"])} ảnh {size}×{size}px, viền trong suốt {padding}px.')


def skill_subjects(image, spec, config):
    """Tách từ điểm neo trên chủ thể, không chia đều atlas có hàng/cột lệch.

    Lõi alpha cao của mỗi chủ thể có nhãn riêng. Nở đồng thời các nhãn
    để giữ viền sáng mềm mà không lấy mảnh ảnh của icon bên cạnh.
    """
    if list(image.size) != spec['dimensions']:
        raise ValueError('Kích thước atlas kỹ năng đã đổi: ' + spec['file'])
    width, height = image.size
    alpha = image.getchannel('A').tobytes()
    owners = bytearray(width * height)
    frontier = deque()

    def neighbors(at):
        x, y = at % width, at // width
        for yy in range(max(0, y - 1), min(height, y + 2)):
            for xx in range(max(0, x - 1), min(width, x + 2)):
                yield yy * width + xx

    for label, seeds in enumerate(spec['seeds'], 1):
        for x, y in seeds:
            if not (0 <= x < width and 0 <= y < height):
                raise ValueError('Điểm neo nằm ngoài atlas.')
            start = y * width + x
            if alpha[start] <= config['core_alpha']:
                raise ValueError(f'Điểm neo không nằm trên chủ thể: {spec["group"]}:{label}')
            pending = [start]
            while pending:
                at = pending.pop()
                if owners[at]:
                    if owners[at] != label:
                        raise ValueError('Hai icon dùng chung lõi ảnh; cần sửa điểm neo.')
                    continue
                owners[at] = label
                frontier.append(at)
                pending.extend(n for n in neighbors(at)
                               if not owners[n] and alpha[n] > config['core_alpha'])

    for _ in range(config['glow_radius']):
        following = deque()
        while frontier:
            at = frontier.popleft()
            for n in neighbors(at):
                if not owners[n] and alpha[n] > config['alpha_floor']:
                    owners[n] = owners[at]
                    following.append(n)
        frontier = following

    bounds = [[width, height, 0, 0] for _ in spec['seeds']]
    for at, label in enumerate(owners):
        if not label:
            continue
        x, y = at % width, at // width
        box = bounds[label - 1]
        box[0], box[1] = min(box[0], x), min(box[1], y)
        box[2], box[3] = max(box[2], x + 1), max(box[3], y + 1)

    for label, box in enumerate(bounds, 1):
        left, top, right, bottom = box
        if left >= right or top >= bottom:
            raise ValueError('Icon kỹ năng rỗng.')
        subject = image.crop(box)
        subject.putalpha(Image.frombytes('L', subject.size, bytes(
            alpha[y * width + x] if owners[y * width + x] == label else 0
            for y in range(top, bottom) for x in range(left, right))))
        yield subject


def build_skill_atlas(check=False):
    config = json.loads(SKILL_CONFIG.read_text())
    size, columns = config['icon_size'], config['columns']
    count = sum(len(spec['seeds']) for spec in config['sources'])
    rows = (count + columns - 1) // columns
    atlas = Image.new('RGBA', (columns * size, rows * size))
    groups, offset = {}, 0
    for spec in config['sources']:
        image = Image.open(ARCHIVE / spec['file']).convert('RGBA')
        groups[spec['group']] = {'offset': offset, 'count': len(spec['seeds'])}
        for subject in skill_subjects(image, spec, config):
            limit = size - 2 * config['padding']
            subject = ImageOps.contain(subject, (limit, limit), Image.Resampling.LANCZOS)
            tile = Image.new('RGBA', (size, size))
            tile.alpha_composite(subject, ((size - subject.width) // 2, (size - subject.height) // 2))
            atlas.paste(tile, ((offset % columns) * size, (offset // columns) * size))
            offset += 1
    metadata = {'file': 'ui/skills/skill_atlas.webp', 'iconSize': size, 'columns': columns,
                'rows': rows, 'count': count, 'groups': groups}
    script = ('/* Sinh bởi tools/import-tu-tien-art.py; không sửa tọa độ bằng tay. */\n'
              'const ATLAS = Object.freeze(' + json.dumps(metadata, ensure_ascii=False, indent=2) + ');\n'
              "export default ATLAS;\nexport { ATLAS as 'module.exports' };\n")
    if check:
        with Image.open(SKILL_ATLAS) as stored:
            if stored.size != atlas.size or stored.convert('RGBA').tobytes() != atlas.tobytes():
                raise RuntimeError('Atlas kỹ năng chưa được dựng lại từ ảnh nguồn.')
        if SKILL_META.read_text() != script:
            raise RuntimeError('Metadata atlas kỹ năng chưa đồng bộ.')
    else:
        save(atlas, SKILL_ATLAS)
        SKILL_META.write_text(script)
        # Hai thư mục chỉ chứa ảnh skill cũ do phiên bản bộ nhập trước tạo ra.
        for legacy in ['thuong', 'tuyet_ky']:
            folder = SKILL_ATLAS.parent / legacy
            if folder.exists():
                for old in folder.glob('*.webp'):
                    if old.stem.isdigit():
                        old.unlink()
                if not any(folder.iterdir()):
                    folder.rmdir()
    print(f'Atlas kỹ năng: {count} icon {size}×{size}px, {atlas.width}×{atlas.height}px (WebP lossless).')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', nargs='?', type=Path, default=ARCHIVE)
    only = parser.add_mutually_exclusive_group()
    only.add_argument('--skills-only', action='store_true', help='Chỉ dựng lại atlas kỹ năng')
    only.add_argument('--beasts-only', action='store_true', help='Chỉ cắt lại ảnh linh thú')
    parser.add_argument('--check', action='store_true', help='Kiểm tra ảnh đã khớp nguồn, không ghi tệp')
    args = parser.parse_args()
    if args.check:
        if not args.beasts_only:
            build_skill_atlas(check=True)
        if not args.skills_only:
            build_beasts(check=True)
        return
    source = args.source.resolve()
    ARCHIVE.mkdir(parents=True, exist_ok=True)
    original_skills = source / '100 Glowing Fantasy Skill Icons.png'
    names = ((SOURCES[1], SOURCES[5]) if args.skills_only
             else (SOURCES[2], SOURCES[3]) if args.beasts_only else SOURCES)
    for name in names:
        if name == SOURCES[1] and not (source / name).is_file() and original_skills.is_file():
            save(Image.open(original_skills).convert('RGBA'), ARCHIVE / name)
            continue
        if not (source / name).is_file():
            raise FileNotFoundError(source / name)
        if source != ARCHIVE:
            shutil.copy2(source / name, ARCHIVE / name)
    if args.beasts_only:
        build_beasts()
        return
    build_skill_atlas()
    if args.skills_only:
        return
    build_beasts()


if __name__ == '__main__':
    main()
