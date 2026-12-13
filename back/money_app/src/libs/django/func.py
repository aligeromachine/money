import logging
from pathlib import Path
from service.settings import MEDIA_ROOT
from datetime import datetime
from libs.const import CONST
from libs.dt.utils import pretty_Range_rev, time_name

logger = logging.getLogger(__name__)


def create_dir(prefix: str, dt: datetime) -> Path | None:
    if not dt:
        return None
    folder = Path(MEDIA_ROOT) / prefix / dt.strftime("%Y/%m/%d")
    folder.mkdir(parents=True, exist_ok=True)
    return folder


def put_file_param(name: str, *parts: str) -> Path:
    folder = Path(MEDIA_ROOT, *parts, name)
    folder.parent.mkdir(parents=True, exist_ok=True)
    return folder


def put_dir_param(*parts: str) -> Path | None:
    folder = Path(MEDIA_ROOT, *parts)
    folder.mkdir(parents=True, exist_ok=True)
    if not folder or not folder.exists():
        return None
    return folder


def get_dir_param(*parts: str) -> Path:
    folder = Path(MEDIA_ROOT, *parts)
    return folder


def get_media_file(name: str, dt: datetime | None, pref: str) -> Path | None:
    if not dt:
        return None
    file = Path(MEDIA_ROOT) / pref / dt.strftime("%Y/%m/%d") / name
    return file


def put_media_file(name: str, dt: datetime, pref: str) -> Path | None:
    file = get_media_file(name, dt, pref)
    if not file:
        return None
    file.parent.mkdir(parents=True, exist_ok=True)
    return file


def href_media_file(name: str, dt: datetime, pref: str) -> str:
    file = get_media_file(name, dt, pref)
    if not file:
        return ""
    href = str(file.absolute()).removeprefix(MEDIA_ROOT)
    return href


def put_file_by_name_as_dt(pref: str, name: str) -> Path | None:
    dt = time_name(raw=name)
    if not dt:
        return None
    return put_media_file(name, dt, pref)


def get_file_by_name_as_dt(pref: str, name: str) -> Path | None:
    dt = time_name(raw=name)
    if not dt:
        return None

    return get_media_file(name, dt, pref)


def put_file_random(pref: str, dt: datetime, random: str, name: str) -> Path | None:
    if not dt:
        return None
    folder = Path(MEDIA_ROOT) / pref / dt.strftime("%Y/%m/%d") / random / name
    folder.parent.mkdir(parents=True, exist_ok=True)
    return folder


def context_range_day() -> dict:
    rv: dict = pretty_Range_rev(begin=1, end=0)
    return rv


def context_range_week() -> dict:
    rv: dict = pretty_Range_rev(begin=7, end=0)
    return rv


def context_range_start_surok() -> dict:
    d0 = datetime.now()
    d1 = datetime(2018, 1, 1)
    delta = d0 - d1
    rv: dict = pretty_Range_rev(begin=delta.days, end=0)
    return rv


def context_range_year() -> dict:
    d0 = datetime.now()
    d1 = datetime(d0.year, 1, 1)
    delta = d0 - d1
    rv: dict = pretty_Range_rev(begin=delta.days, end=0)
    return rv


def context_range_month() -> dict:
    rv: dict = pretty_Range_rev(begin=31, end=0)
    return rv


def date_to_tuple_dashboard(dt: str, context: dict) -> tuple:
    begin = context["begin"]
    end = context["end"]

    if dt == CONST.empty:
        return begin, end

    dt_arr = dt.split("to")

    if len(dt_arr) == 1:
        return begin, begin

    begin = dt_arr[0].strip()
    end = dt_arr[1].strip()

    return begin, end


def parse_date(dt: str, context: dict = pretty_Range_rev(begin=8, end=0)) -> str:
    begin, end = date_to_tuple_dashboard(dt=dt, context=context)
    return f" BETWEEN '{begin} {CONST.DAY_BEGIN}' AND '{end} {CONST.DAY_END}' "
