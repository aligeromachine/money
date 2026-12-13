from datetime import datetime
from decimal import Decimal
import logging
from typing import Self
from pydantic import BaseModel, model_validator
from libs.math.exp import trim_decimal
from libs.model.exp import BaseModelWithRawArray
from libs.dt.utils import pretty_str, time_parse, timeDelta
from libs.const import CONST

logger = logging.getLogger(__name__)


class MainModel(BaseModel):
    user_id: int = 0
    command: str


class FData(BaseModel):
    b64: str
    name: str
    type: str


class BaseMessage(MainModel):
    offset: int = 0
    limit: int = 0
    pk: int = 0
    title: str = ""
    created: str | datetime = ""
    search: str = ""

    @model_validator(mode="after")
    def base_message(self) -> Self:

        if not self.created:
            self.created = timeDelta()

        if isinstance(self.created, str):
            dt: datetime | None = time_parse(raw=self.created)
            if not dt:
                raise Exception(f"{self.created} does not match with {CONST.FormatFull}, {CONST.FormatJS}")

            # Строка уже несёт московское наивное время: фронт сам приводит
            # локальный Date пикера к UTC+3 (dateUtils.toMoscow). Никаких
            # сдвигов на бэкенде — наивное значение хранится как есть.
            self.created = dt

        return self

    def dt_year(self) -> int:
        if isinstance(self.created, str):
            dt: datetime | None = time_parse(raw=self.created)
            if not dt:
                raise Exception(f"{self.created} does not match with {CONST.FormatFull}, {CONST.FormatJS}")

            return dt.year

        return self.created.year


class AmountSignal(BaseModelWithRawArray):
    title: str
    amount: Decimal

    @model_validator(mode="after")
    def amount_signal(self) -> Self:
        self.amount = trim_decimal(self.amount)
        return self


class BaseSelector(BaseModelWithRawArray):
    id: int
    created: datetime | str
    title: str

    @model_validator(mode="after")
    def base_selector(self) -> Self:
        if isinstance(self.created, datetime):
            self.created = pretty_str(self.created)
        return self


class AmountSelector(BaseSelector):
    amount: Decimal

    @model_validator(mode="after")
    def amount_selector(self) -> Self:
        self.amount = trim_decimal(self.amount)
        return self


class KeyValue(BaseModel):
    value: int = 0
    label: str = CONST.empty
