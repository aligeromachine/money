import logging
from libs.django.base import count_raw_sql, like_pattern
from libs.decore.response import draw_paginate
from api.back.shop.model import ShopMessage, ShopSelector
from money.models import Shop
from api.back.shop.query import SQL_SHOP, SHOP_TOTAL

logger = logging.getLogger(__name__)


@draw_paginate  # type: ignore
def table_shop_data(item: ShopMessage) -> tuple:
    pattern = like_pattern(item.search)
    search = [item.search, *([pattern] * 2)]  # title, address
    params = [item.user_id, *search, item.offset * item.limit, item.limit]
    ls = [ShopSelector.from_orm(it).model_dump() for it in Shop.objects.raw(raw_query=SQL_SHOP, params=params)]
    count: int = count_raw_sql(model=Shop, sql=SHOP_TOTAL, params=[item.user_id, *search])

    return ls, count, item.offset, item.limit
