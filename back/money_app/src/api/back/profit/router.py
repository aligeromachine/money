import logging
from django.http import HttpRequest
from api.back.decore import validate_model
from api.back.profit.base import add_profit_data, delete_profit_row, edit_profit_data, get_profit_row
from api.back.profit.model import ProfitMessage
from api.back.profit.table import table_profit_data
from api.back.const import CmdRouter

logger = logging.getLogger(__name__)

commands = {
    CmdRouter.table: table_profit_data,
    CmdRouter.add: add_profit_data,
    CmdRouter.edit: edit_profit_data,
    CmdRouter.delete: delete_profit_row,
    CmdRouter.row: get_profit_row,
}


@validate_model(ProfitMessage)  # type: ignore
def invoke_response(request: HttpRequest, item: ProfitMessage) -> dict | list:
    handler = commands.get(item.command)
    if not handler:
        logger.error(f"unknown command: {item.command}")
        return {"data": "err", "message": f"unknown command: {item.command}"}

    return handler(item=item)
