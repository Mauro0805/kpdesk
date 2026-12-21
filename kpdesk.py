"""Match a GPS ticket to an estimated planetary Kp interval."""
import argparse
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.request import urlopen

URL = "https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json"
UTC = timezone.utc
STATIONS = 8
EXAMPLES = Path(__file__).resolve().parent / "examples"


def window(timestamp):
    moment = datetime.fromisoformat(timestamp)
    if moment.tzinfo is None:
        raise ValueError("UTC offset required / Informe o fuso, ex. -03:00")
    moment = moment.astimezone(UTC)
    return moment.replace(hour=moment.hour // 3 * 3, minute=0, second=0, microsecond=0)


def lookup(rows, start):
    if not isinstance(rows, list):
        raise ValueError("Expected array / Esperado um array")
    seen = set()
    result = None
    for row in rows:
        if not isinstance(row, dict) or not isinstance(row.get("time_tag"), str):
            raise ValueError("Invalid record / Registro inválido")
        tag = datetime.fromisoformat(row["time_tag"])
        if tag.tzinfo is None:
            tag = tag.replace(tzinfo=UTC)
        if tag in seen or tag != window(tag.isoformat()):
            raise ValueError("Duplicate or off-grid / Horário duplicado ou fora da grade")
        seen.add(tag)
        kp, count = row["Kp"], row["station_count"]
        if type(count) is not int or not 0 <= count <= STATIONS:
            raise ValueError("Invalid station_count / Contagem inválida")
        if kp is not None and (type(kp) not in (int, float) or not 0 <= kp <= 9):
            raise ValueError("Invalid Kp / Kp inválido")
        if tag == start and kp is not None and count:
            result = (kp, count)
    return result


def report(rows, timestamp, lang):
    pt = lang == "pt"
    start = window(timestamp)
    end = start + timedelta(hours=3)
    lines = [f"[{start:%Y-%m-%d %H:%M}, {end:%Y-%m-%d %H:%M}) UTC"]
    reading = lookup(rows, start)
    if reading is None:
        lines.append("Sem dados para avaliar" if pt else "No data to assess")
    else:
        kp, count = reading
        if pt:
            lines.append(f"Kp: {kp:.2f} | Estações: {count} de {STATIONS}".replace(".", ","))
            lines.append("Atividade elevada" if kp >= 5 else "Abaixo do limiar de 5")
            if count < STATIONS:
                lines.append("Cobertura parcial")
        else:
            lines.append(f"Kp: {kp:.2f} | Stations: {count} of {STATIONS}")
            lines.append("Elevated activity" if kp >= 5 else "Below threshold of 5")
            if count < STATIONS:
                lines.append("Partial coverage")
    lines.append("Contexto global. A causa da falha permanece indeterminada." if pt
                 else "Global context. The cause of the failure remains undetermined.")
    return "\n".join(lines)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("timestamp", help="ISO 8601, e.g. 2026-12-17T15:00:00-03:00")
    parser.add_argument("--file", type=Path, help="Offline JSON / JSON local")
    parser.add_argument("--lang", choices=["en", "pt"], default="en")
    args = parser.parse_args()
    try:
        window(args.timestamp)
        if args.file:
            path = args.file.resolve()
            source = str(args.file)
            if path == EXAMPLES / "simulated.json":
                source += " (SIMULATED / SIMULADO)"
            if path == EXAMPLES / "noaa.json":
                source += " (NOAA/SWPC 2026-12-21)"
            rows = json.loads(path.read_text(encoding="utf-8-sig"))
        else:
            source = URL
            with urlopen(URL, timeout=10) as response:
                rows = json.load(response)
        output = report(rows, args.timestamp, args.lang)
    except (ValueError, KeyError, OSError, OverflowError) as exc:
        parser.error(str(exc))
    print("KpDesk | Unofficial / Não oficial |", source)
    print(output)


if __name__ == "__main__":
    main()
