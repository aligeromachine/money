import logging
from django.http import HttpRequest
from api.back.decore import validate_model
from api.back.buy.base import add_buy_data, delete_buy_row, edit_buy_data, get_buy_row
from api.back.buy.model import BuyMessage
from api.back.buy.table import table_buy_data
from api.back.const import CmdRouter

logger = logging.getLogger(__name__)

commands = {
    CmdRouter.table: table_buy_data,
    CmdRouter.add: add_buy_data,
    CmdRouter.edit: edit_buy_data,
    CmdRouter.delete: delete_buy_row,
    CmdRouter.row: get_buy_row,
}


@validate_model(BuyMessage)  # type: ignore
def invoke_response(request: HttpRequest, item: BuyMessage) -> dict | list:
    handler = commands.get(item.command)
    if not handler:
        logger.error(f"unknown command: {item.command}")
        return {"data": "err", "message": f"unknown command: {item.command}"}

    return handler(item=item)
