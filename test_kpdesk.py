import json
import unittest

from kpdesk import EXAMPLES, report, window

REAL = json.loads((EXAMPLES / "noaa.json").read_text())
SIM = json.loads((EXAMPLES / "simulated.json").read_text())
LOCAL = "2026-12-17T15:00-03:00"


class Triage(unittest.TestCase):
    def test_real(self):
        output = report(REAL, LOCAL, "pt")
        self.assertIn("Kp: 0,33 | Estações: 6 de 8", output)
        self.assertIn("Cobertura parcial", output)
        self.assertIn("Abaixo", output)

    def test_boundary(self):
        self.assertEqual(window(LOCAL), window("2026-12-17T20:59:59Z"))
        self.assertIn("Elevated", report(SIM, "2026-12-17T18:00-03:00", "en"))

    def test_missing_never_uses_nearest(self):
        self.assertIn("No data", report(SIM, LOCAL, "en"))
        self.assertIn("Sem dados", report([], LOCAL, "pt"))

    def test_both_flags(self):
        result = report([dict(REAL[0], Kp=5)], LOCAL, "en")
        self.assertIn("Partial", result)
        self.assertIn("Elevated", result)

    def test_zero_is_observed(self):
        self.assertIn("Below", report([dict(REAL[0], Kp=0)], LOCAL, "en"))

    def test_unusable(self):
        for change in [dict(Kp=None), dict(station_count=0)]:
            self.assertIn("No data", report([dict(REAL[0], **change)], LOCAL, "en"))

    def test_invalid(self):
        for rows in [REAL * 2, {}, [dict(REAL[0], Kp=10)],
                     [dict(REAL[0], station_count=-1)], [dict(REAL[0], Kp=True)]]:
            with self.assertRaises(ValueError):
                report(rows, LOCAL, "en")
        with self.assertRaises(ValueError):
            window("2026-12-17T15:00")

    def test_midnight(self):
        self.assertIn("2026-12-18 00:00", report(SIM, "2026-12-17T23:30Z", "en"))
