"""Regression checks for full beast silhouettes and atlas-neighbor isolation."""
import importlib.util
from pathlib import Path
import unittest
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('tu_tien_art', ROOT / 'tools/import-tu-tien-art.py')
art = importlib.util.module_from_spec(spec)
spec.loader.exec_module(art)


class BeastCropsTest(unittest.TestCase):
    def test_beasts_have_transparent_padding_for_complete_silhouettes(self):
        for index in range(1, 26):
            with self.subTest(beast=index), Image.open(ROOT / f'media/assets/characters/linh_thu/{index}.webp') as image:
                self.assertEqual(image.size, (128, 128))
                bounds = image.convert('RGBA').getchannel('A').getbbox()
                self.assertIsNotNone(bounds)
                self.assertGreaterEqual(bounds[0], 4, 'Subject touches its left crop edge')
                self.assertGreaterEqual(bounds[1], 4, 'Subject touches its top crop edge')
                self.assertLessEqual(bounds[2], 124, 'Subject touches its right crop edge')
                self.assertLessEqual(bounds[3], 124, 'Subject touches its bottom crop edge')

    def test_subject_can_extend_across_a_grid_line_without_taking_its_neighbor(self):
        # The red beast crosses x=16 into the nominal second grid cell.
        # A low-alpha bridge touches a blue neighbor in the next row.
        image = Image.new('RGBA', (32, 32))
        draw = ImageDraw.Draw(image)
        draw.rectangle((2, 3, 20, 12), fill=(255, 0, 0, 255))
        draw.rectangle((8, 16, 23, 27), fill=(0, 0, 255, 255))
        draw.rectangle((10, 13, 10, 15), fill=(255, 0, 0, 100))
        config = {
            'dimensions': [32, 32], 'core_alpha': 240, 'alpha_floor': 8,
            'subjects': [
                {'seeds': [[8, 7]], 'bounds': [0, 0, 25, 18]},
                {'seeds': [[16, 22]], 'bounds': [5, 14, 28, 32]},
            ],
        }
        red, blue = art.beast_subjects(image, config)
        self.assertEqual(red.width, 19, 'The beast extension beyond the grid must survive')
        self.assertEqual(red.getpixel((18, 4)), (255, 0, 0, 255))
        for beast, neighbor_channel in [(red, 2), (blue, 0)]:
            self.assertFalse(any(pixel[neighbor_channel] and pixel[3] > 240 for pixel in beast.getdata()),
                             'A crop contains the opaque body of its neighbor')


if __name__ == '__main__':
    unittest.main()
