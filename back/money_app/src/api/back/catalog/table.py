import logging
from libs.django.base import count_raw_sql, like_pattern
from libs.decore.response import draw_paginate
from api.back.catalog.model import CatSelector, CatalogMessage
from money.models import Catalog
from api.back.catalog.query import SQL_CATALOG, CATALOG_TOTAL

logger = logging.getLogger(__name__)


@draw_paginate  # type: ignore
def table_cat_data(item: CatalogMessage) -> tuple:
    pattern = like_pattern(item.search)
    search = [item.search, pattern]  # title
    params = [item.user_id, *search, item.offset * item.limit, item.limit]
    ls = [CatSelector.from_orm(it).model_dump() for it in Catalog.objects.raw(raw_query=SQL_CATALOG, params=params)]
    count: int = count_raw_sql(model=Catalog, sql=CATALOG_TOTAL, params=[item.user_id, *search])

    return ls, count, item.offset, item.limit
