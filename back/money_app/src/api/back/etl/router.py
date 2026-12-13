"""ETL-операции стенда: ручная загрузка CSV и аудит истории.

Функции вызываются напрямую из api/view/respo.py (etl_respo
разбирает <name> из URL), поэтому маршрутного словаря commands
здесь нет — это не командный роутер.
"""

import logging
import threading
from django.contrib.auth.models import User
from api.back.etl.etl import elt_trati, etl_prih, etl_prih_vid, etl_prod, etl_prod_vid, etl_shop, etl_visa
from api.back.etl.upt import update_products, update_profit, update_buy
from machine.cron.celery import machine_audit

logger = logging.getLogger(__name__)


def update_money_csv() -> dict:
    """Полный прогон ETL в фоне: отдаём ответ сразу, работа в потоке."""

    def run_etl() -> None:
        user = User.objects.get(pk=1)
        logger.info("ETL")
        etl_shop(user=user)
        etl_prih_vid(user=user)
        etl_prih(user=user)
        etl_prod_vid(user=user)
        etl_prod(user=user)
        etl_visa(user=user)
        elt_trati(user=user)

        logger.info("update_products")
        update_products()
        logger.info("update_profit")
        update_profit()
        logger.info("update_buy")
        update_buy()
        logger.info("END")

    logger.info("ETL before")
    threading.Thread(target=run_etl).start()

    return dict(data="ok", message="update_money_csv")


def audit_money_history() -> dict:
    machine_audit()
    return {}
