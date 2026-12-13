import logging
from django.http import HttpRequest
from api.back.decore import validate_model
from api.back.shop.base import add_shop_data, delete_shop_row, edit_shop_data, get_shop_row, list_shop_data
from api.back.shop.model import ShopMessage
from api.back.shop.table import table_shop_data
from api.back.const import CmdRouter

logger = logging.getLogger(__name__)

commands = {
    CmdRouter.table: table_shop_data,
    CmdRouter.add: add_shop_data,
    CmdRouter.edit: edit_shop_data,
    CmdRouter.delete: delete_shop_row,
    CmdRouter.row: get_shop_row,
    CmdRouter.listkeys: list_shop_data,
}


@validate_model(ShopMessage)  # type: ignore
def invoke_response(request: HttpRequest, item: ShopMessage) -> dict | list:
    handler = commands.get(item.command)
    if not handler:
        logger.error(f"unknown command: {item.command}")
        return {"data": "err", "message": f"unknown command: {item.command}"}

    return handler(item=item)
