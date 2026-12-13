import logging
from django.http import HttpRequest
from api.back.decore import validate_model
from api.back.catalog.base import add_cat_data, delete_cat_row, edit_cat_data, get_cat_row, list_cat_data
from api.back.catalog.model import CatalogMessage
from api.back.catalog.table import table_cat_data
from api.back.const import CmdRouter

logger = logging.getLogger(__name__)

commands = {
    CmdRouter.table: table_cat_data,
    CmdRouter.add: add_cat_data,
    CmdRouter.edit: edit_cat_data,
    CmdRouter.delete: delete_cat_row,
    CmdRouter.row: get_cat_row,
    CmdRouter.listkeys: list_cat_data,
}


@validate_model(CatalogMessage)  # type: ignore
def invoke_response(request: HttpRequest, item: CatalogMessage) -> dict | list:
    handler = commands.get(item.command)
    if not handler:
        logger.error(f"unknown command: {item.command}")
        return {"data": "err", "message": f"unknown command: {item.command}"}

    return handler(item=item)
