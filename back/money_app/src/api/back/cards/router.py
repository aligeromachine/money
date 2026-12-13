import logging
from django.http import HttpRequest
from api.back.decore import validate_model
from api.back.cards.base import add_cards_data, delete_cards_row, edit_cards_data, enable_cards_state, get_cards_row
from api.back.cards.model import CardsMessage
from api.back.cards.table import table_cards_data
from api.back.const import CmdRouter

logger = logging.getLogger(__name__)

commands = {
    CmdRouter.table: table_cards_data,
    CmdRouter.add: add_cards_data,
    CmdRouter.edit: edit_cards_data,
    CmdRouter.delete: delete_cards_row,
    CmdRouter.row: get_cards_row,
    CmdRouter.enable: enable_cards_state,
}


@validate_model(CardsMessage)  # type: ignore
def invoke_response(request: HttpRequest, item: CardsMessage) -> dict | list:
    handler = commands.get(item.command)
    if not handler:
        logger.error(f"unknown command: {item.command}")
        return {"data": "err", "message": f"unknown command: {item.command}"}

    return handler(item=item)
