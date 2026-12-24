import unittest
import engine as e


class Validation(unittest.TestCase):
    def test_short(self):
        p = e.plan(100, -1, 55, 2, 4)
        self.assertEqual(p["size"], 27)
        self.assertEqual(e.exit_price(dict(l=95, h=103), p, -1, 0.2), 102.2)
        self.assertIsNone(e.exit_price(dict(l=99, h=101), p, -1, 0.2))

    def test_invalid(self):
        with self.assertRaises(ValueError):
            e.plan(100, 1, 0, 2, 4)
