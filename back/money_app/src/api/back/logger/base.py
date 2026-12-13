from pathlib import Path
import logging
from api.back.logger.model import LogAllSignal, LogMessage, LogSignal
from service.config.log import LOG_API, LOG_DJANGO, LOG_LIBS, LOG_MONEY, LOG_AUTH, LOG_MACHINE
from libs.const import CONST

logger = logging.getLogger(__name__)

BASE_LOG: str = "/home/data/media/log"
PLOG: str = ".log"

logger = logging.getLogger(__name__)


def get_log(fname: str) -> str:
    f = Path(fname)
    if f and f.exists():
        with f.open(mode="r") as f:
            return f.read()
    return CONST.empty


def call_file(item: LogMessage, fcall: str) -> dict:
    fname = f"{BASE_LOG}/{fcall}{PLOG}"

    if item.command.startswith("delete"):
        f = Path(fname)
        if f and f.exists():
            with f.open("w") as _:
                pass

    rv: dict = LogSignal(message=get_log(fname=fname)).model_dump()
    return rv


def call_all() -> dict:

    data = LogAllSignal(
        money=get_log(fname=f"{BASE_LOG}/{LOG_MONEY}{PLOG}"),
        api=get_log(fname=f"{BASE_LOG}/{LOG_API}{PLOG}"),
        auth=get_log(fname=f"{BASE_LOG}/{LOG_AUTH}{PLOG}"),
        machine=get_log(fname=f"{BASE_LOG}/{LOG_MACHINE}{PLOG}"),
        libs=get_log(fname=f"{BASE_LOG}/{LOG_LIBS}{PLOG}"),
        django=get_log(fname=f"{BASE_LOG}/{LOG_DJANGO}{PLOG}"),
    )

    rv: dict = LogSignal(message=data.model_dump()).model_dump()
    return rv
