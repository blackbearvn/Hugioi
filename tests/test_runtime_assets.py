import importlib.util
from pathlib import Path
import unittest
from PIL import Image

spec = importlib.util.spec_from_file_location('runtime_assets', Path(__file__).resolve().parents[1] / 'tools/optimize-runtime-assets.py')
assets = importlib.util.module_from_spec(spec)
spec.loader.exec_module(assets)


class RuntimeIcons(unittest.TestCase):
    def test_slot_coordinates_select_the_right_cell(self):
        atlas = Image.new('RGBA', (256, 128), 'red')
        atlas.paste((0, 255, 0, 255), (128, 0, 256, 128))
        icon = assets.render_icon(atlas, (128, 0, 128, 128))
        self.assertEqual(icon.size, (128, 128))
        self.assertEqual(icon.getpixel((64, 64)), (0, 255, 0, 255))

    def test_custom_rectangle_keeps_centered_transparent_padding(self):
        atlas = Image.new('RGBA', (128, 128), 'red')
        icon = assets.render_icon(atlas, (0, 0, 64, 128))
        self.assertEqual(icon.getpixel((0, 64))[3], 0)
        self.assertEqual(icon.getpixel((64, 64)), (255, 0, 0, 255))
        self.assertEqual(icon.getpixel((127, 64))[3], 0)

    def test_detail_preserves_native_pixels_and_alpha_without_resampling(self):
        atlas = Image.new('RGBA', (400, 400), (7, 21, 35, 119))
        atlas.putpixel((23, 31), (251, 23, 41, 201))
        detail = assets.render_detail(atlas, (20, 30, 160, 300))
        self.assertEqual(detail.size, (300, 300))
        self.assertEqual(detail.getpixel((0, 1)), (0, 0, 0, 0))
        self.assertEqual(detail.getpixel((73, 1)), (251, 23, 41, 201))
        self.assertEqual(detail.getpixel((70, 0)), (7, 21, 35, 119))


if __name__ == '__main__':
    unittest.main()
