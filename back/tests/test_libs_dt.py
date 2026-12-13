"""libs.dt: разбор/форматирование дат в форматах проекта."""

from datetime import datetime

from libs.dt.model import DateParser
from libs.dt.utils import pretty_Range_rev, pretty_str, time_durations


def test_load_str_iso_format() -> None:
    dt = DateParser.load_str("2026-12-10T15:30:45")
    assert dt is not None
    assert (dt.year, dt.month, dt.day, dt.hour, dt.minute, dt.second) == (2026, 12, 10, 15, 30, 45)


def test_load_str_space_and_ddmm() -> None:
    dt = DateParser.load_str("10-12-2026 15:30:45")
    assert dt is not None
    assert (dt.year, dt.month, dt.day) == (2026, 12, 10)


def test_load_str_bad_and_empty() -> None:
    assert DateParser.load_str("garbage") is None
    assert DateParser.load_str("") is None


def test_load_name() -> None:
    dt = DateParser.load_name("10-12-2026_15-30-45")
    assert dt is not None
    assert (dt.day, dt.month, dt.year) == (10, 12, 2026)


def test_load_dt_and_pretty() -> None:
    raw = datetime(2026, 1, 5, 6, 7, 8)
    dt = DateParser.load_dt(raw)
    assert dt is not None
    assert dt.pretty() == "05-01-2026 06:07:08"
    assert dt.pretty_db() == "2026-01-05 06:07:08"
    assert dt.pretty_short() == "2026-01-05"


def test_to_dt_delta() -> None:
    dt = DateParser.load_str("2026-01-01 00:00:00")
    assert dt is not None
    assert dt.to_dt(hours=3) == datetime(2026, 1, 1, 3, 0, 0)
    assert dt.to_dt_rev(days=2) == datetime(2025, 12, 30, 0, 0, 0)


def test_utils_wrappers() -> None:
    assert pretty_str("2026-01-02 03:04:05") == "02-01-2026 03:04:05"
    assert pretty_str(datetime(2026, 1, 2, 3, 4, 5)) == "02-01-2026 03:04:05"
    assert pretty_str("bad") == ""
    assert time_durations("2026-01-01 00:00:00", "2026-01-01 00:05:30") == "5 min, 30 sec"
    assert time_durations("bad", "2026-01-01") == ""


def test_pretty_range_rev() -> None:
    # аргументы — смещения в днях назад (как в коде: begin=N, end=0); формат YYYY-MM-DD
    rng = pretty_Range_rev(7, 0)
    assert set(rng) == {"begin", "end"}
    begin = datetime.strptime(rng["begin"], "%Y-%m-%d")
    end = datetime.strptime(rng["end"], "%Y-%m-%d")
    assert (end - begin).days == 7
