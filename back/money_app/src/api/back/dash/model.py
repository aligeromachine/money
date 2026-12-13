from datetime import datetime
from decimal import Decimal
from api.back.model import MainModel
from api.back.dash.calc.model_func import Capital, CardsAgg, DateRng, TopTitle
from libs.model.exp import BaseModelWithRawArray
from libs.math.exp import trim_decimal
from libs.dt.utils import pretty_str_short
import logging
from pydantic import Field, model_validator

logger = logging.getLogger(__name__)


class DashboardMessage(MainModel):
    day: str = ""
    shop: int = 0


class DashSignal(BaseModelWithRawArray):
    capital: Capital = Capital()
    cards: CardsAgg = CardsAgg()
    profit: DateRng = DateRng()
    buy: DateRng = DateRng()

    daily: list[TopTitle] = Field(..., alias="topDaily")
    shop: list[TopTitle] = Field(..., alias="topShop")

    def to_dash(self) -> dict:
        data: dict = dict(
            capital=self.capital.model_dump(),
            cards=self.cards.model_dump(),
            profit=self.profit.model_dump(),
            buy=self.buy.model_dump(),
            daily=[it.model_dump() for it in self.daily],
            shop=[it.model_dump() for it in self.shop],
        )
        return data


class DashRow(BaseModelWithRawArray):
    """Строка покупки для модалки ТОП-10 (детализация дня или магазина)."""

    id: int
    created: datetime | str
    title: str
    amount: Decimal
    shop: str
    cat: str
    prod: str

    @model_validator(mode="after")
    def dash_row(self) -> "DashRow":
        if isinstance(self.created, datetime):
            self.created = pretty_str_short(self.created)
        self.amount = trim_decimal(self.amount)
        return self
