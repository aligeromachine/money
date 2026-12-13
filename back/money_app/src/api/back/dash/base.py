import logging
from datetime import datetime
from decimal import Decimal
from api.back.dash.model import DashboardMessage, DashSignal
from api.back.dash.calc.model_base import ReduceInfo
from api.back.dash.calc.selector import get_day_rows, get_shop_rows

logger = logging.getLogger(__name__)


def base_info(item: DashboardMessage) -> dict:
    info: ReduceInfo = ReduceInfo.load_from_db(user_id=item.user_id)
    data: dict = DashSignal(**info.model_dump(exclude={"calcWgYears", "cardsTotalAmount", "totalBuy", "totalProf"})).to_dash()
    # годовые агрегаты AuditFin (dt, buy, profit) для графика — по возрастанию года
    years = sorted((it.model_dump() for it in info.calcWgYears), key=lambda it: it["dt"])
    # капитализация: нарастающий итог (profit - buy) — рост реальных денег по годам
    total = Decimal(0)
    for it in years:
        total += it["profit"] - it["buy"]
        it["capital"] = total
    data["years"] = years
    return data


def table_rows(item: DashboardMessage) -> dict:
    """Детализация ТОП-10: покупки дня (day) или все покупки магазина (shop)."""
    if item.day:
        day = None
        for fmt in ("%d-%m-%Y", "%Y-%m-%d"):
            try:
                day = datetime.strptime(item.day, fmt).date()
                break
            except ValueError:
                continue
        if not day:
            return {"data": "err", "message": f"bad day: {item.day}"}

        ls = [it.model_dump() for it in get_day_rows(user_id=item.user_id, day=day)]
        return {"draw": ls}

    if item.shop:
        ls = [it.model_dump() for it in get_shop_rows(user_id=item.user_id, shop_id=item.shop)]
        return {"draw": ls}

    return {"data": "err", "message": "day or shop required"}
