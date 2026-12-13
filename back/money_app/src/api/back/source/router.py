import logging
from django.http import HttpRequest
from api.back.decore import validate_model
from api.back.source.base import add_source_data, delete_source_row, edit_source_data, get_source_row, list_source_data
from api.back.source.model import SourceMessage
from api.back.source.table import table_source_data
from api.back.const import CmdRouter

logger = logging.getLogger(__name__)

commands = {
    CmdRouter.table: table_source_data,
    CmdRouter.add: add_source_data,
    CmdRouter.edit: edit_source_data,
    CmdRouter.delete: delete_source_row,
    CmdRouter.row: get_source_row,
    CmdRouter.listkeys: list_source_data,
}


@validate_model(SourceMessage)  # type: ignore
def invoke_response(request: HttpRequest, item: SourceMessage) -> dict | list:
    handler = commands.get(item.command)
    if not handler:
        logger.error(f"unknown command: {item.command}")
        return {"data": "err", "message": f"unknown command: {item.command}"}

    return handler(item=item)
