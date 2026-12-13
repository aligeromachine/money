from datetime import datetime
from decimal import Decimal
import functools
import logging
from typing import Callable
from pydantic import BaseModel
from api.back.buy.model import BuyMessage
from api.back.search.model import SearchMessage
from machine.shift.selector import get_buy_amount_by_id
from machine.shift.writer import rewrite_payload
from machine.tools.model import WidgetRange
from machine.tools.selector import get_list_user_finance
from libs.cache.redis import RedisClient
from money.config import REDIS_HOST, REDIS_PORT, CACHE_BASE
from libs.types.exp import P
from api.back.const import CmdRouter

logger = logging.getLogger(__name__)


class BaseSignal(BaseModel):
    amount: float
    created: datetime


class MacBuyShift:
    key_redis: str = "row_buy_id"

    @staticmethod
    def row_save_redis(func: Callable[P, dict]) -> Callable[P, dict]:
        @functools.wraps(func)
        def wrapper(*args: P.args, **kwargs: P.kwargs) -> dict:

            model: BuyMessage | SearchMessage = kwargs["item"]
            result: dict = func(*args, **kwargs)
            signal: BaseSignal = BaseSignal(**result)

            raw: str = f"{MacBuyShift.key_redis}_{model.pk}"
            with RedisClient(host=REDIS_HOST, port=REDIS_PORT, db=CACHE_BASE) as red:
                red.set_key_json(key=raw, value=signal.model_dump())
            return result

        return wrapper

    @staticmethod
    def row_change(func: Callable[P, dict]) -> Callable[P, dict]:
        @functools.wraps(func)
        def wrapper(*args: P.args, **kwargs: P.kwargs) -> dict:

            model: BuyMessage | SearchMessage = kwargs["item"]
            rng: list[WidgetRange] = get_list_user_finance(user_id=model.user_id)
            if model.dt_year() in [kt.dt for kt in rng]:
                for it in rng:
                    if it.dt == model.dt_year():
                        if model.command == CmdRouter.add:
                            it.buy += model.amount
                        if model.command == CmdRouter.delete:
                            it.buy -= get_buy_amount_by_id(pk=model.pk)
            else:
                buy: Decimal = Decimal(0)
                if model.command == CmdRouter.add:
                    buy += model.amount
                if model.command == CmdRouter.delete:
                    buy -= get_buy_amount_by_id(pk=model.pk)
                draw = WidgetRange(dt=model.dt_year(), buy=buy)
                rng.append(draw)

            rewrite_payload(user_id=model.user_id, rng=rng)

            return func(*args, **kwargs)

        return wrapper

    @staticmethod
    def row_edit(func: Callable[P, dict]) -> Callable[P, dict]:
        @functools.wraps(func)
        def wrapper(*args: P.args, **kwargs: P.kwargs) -> dict:

            model: BuyMessage | SearchMessage = kwargs["item"]
            rng: list[WidgetRange] = get_list_user_finance(user_id=model.user_id)

            raw: str = f"{MacBuyShift.key_redis}_{model.pk}"
            with RedisClient(host=REDIS_HOST, port=REDIS_PORT, db=CACHE_BASE) as red:
                # ключ может отсутствовать (редис чистили/правят несуществующий pk): правим без прошлой суммы
                raw_signal: dict | None = red.get_key_json(key=raw)
                red.delete_key(key=raw)
                signal: BaseSignal | None = BaseSignal(**raw_signal) if raw_signal else None

                for it in rng:
                    if it.dt == model.dt_year():
                        it.buy += model.amount
                    if signal and it.dt == signal.created.year:
                        it.buy -= Decimal(signal.amount)

                rewrite_payload(user_id=model.user_id, rng=rng)

            return func(*args, **kwargs)

        return wrapper
