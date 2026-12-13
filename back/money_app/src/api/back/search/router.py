import logging
from django.http import HttpRequest
from api.back.decore import validate_model
from api.back.search.base import delete_search_row, edit_search_data, get_search_row, list_search_data
from api.back.search.model import SearchMessage
from api.back.search.table import table_search_data
from api.back.const import CmdRouter

logger = logging.getLogger(__name__)

commands = {
    CmdRouter.table: table_search_data,
    # list_search_data обходится без item — оборачиваем, как в surok
    CmdRouter.listkeys: lambda item: list_search_data(),
    CmdRouter.edit: edit_search_data,
    CmdRouter.delete: delete_search_row,
    CmdRouter.row: get_search_row,
}


@validate_model(SearchMessage)  # type: ignore
def invoke_response(request: HttpRequest, item: SearchMessage) -> dict | list:
    handler = commands.get(item.command)
    if not handler:
        logger.error(f"unknown command: {item.command}")
        return {"data": "err", "message": f"unknown command: {item.command}"}

    return handler(item=item)
