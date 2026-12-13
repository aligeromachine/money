import logging
from libs.django.base import count_raw_sql, like_pattern
from libs.decore.response import draw_paginate
from api.back.cards.model import CardSelector, CardsMessage
from money.models import Cards
from api.back.cards.query import SQL_CARDS, CARDS_TOTAL

logger = logging.getLogger(__name__)


@draw_paginate  # type: ignore
def table_cards_data(item: CardsMessage) -> tuple:
    pattern = like_pattern(item.search)
    search = [item.search, *([pattern] * 3)]  # title, number, amount
    params = [item.user_id, *search, item.offset * item.limit, item.limit]
    ls = [CardSelector.from_orm(it).model_dump() for it in Cards.objects.raw(raw_query=SQL_CARDS, params=params)]
    count: int = count_raw_sql(model=Cards, sql=CARDS_TOTAL, params=[item.user_id, *search])

    return ls, count, item.offset, item.limit
