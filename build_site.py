"""Build the static demo from the CLI fixtures."""
import json
from datetime import timedelta
from pathlib import Path
from shutil import copyfile

from kpdesk import EXAMPLES, STATIONS, lookup, window

ROOT = Path(__file__).parent
OUT = ROOT / "site-dist"


def cases():
    for hour, source in [(15, "noaa"), (18, "simulated"), (21, "simulated")]:
        local = f"{hour}:00"
        start = window(f"2026-12-17T{local}-03:00")
        rows = json.loads((EXAMPLES / f"{source}.json").read_text())
        reading = lookup(rows, start)
        kp, count = reading or (None, None)
        end = start + timedelta(hours=3)
        yield dict(local=local, utc=f"{start:%Y-%m-%d} · {start:%H:%M}–{end:%H:%M}", kp=kp,
                   count=count, total=STATIONS, real=source == "noaa",
                   state="missing" if not reading else "high" if kp >= 5 else "low")


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for name in ("index.html", "style.css", "app.js"):
        copyfile(ROOT / "site" / name, OUT / name)
    (OUT / "cases.js").write_text("const cases = " + json.dumps(list(cases())) + ";\n")
