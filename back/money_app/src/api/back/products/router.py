import logging
from django.http import HttpRequest
from api.back.decore import validate_model
from api.back.products.base import add_prod_data, delete_prod_row, edit_prod_data, get_prod_row, list_prod_data
from api.back.products.model import ProductsMessage
from api.back.products.table import table_prod_data
from api.back.const import CmdRouter

logger = logging.getLogger(__name__)

commands = {
    CmdRouter.table: table_prod_data,
    CmdRouter.add: add_prod_data,
    CmdRouter.edit: edit_prod_data,
    CmdRouter.delete: delete_prod_row,
    CmdRouter.row: get_prod_row,
    CmdRouter.listkeys: list_prod_data,
}


@validate_model(ProductsMessage)  # type: ignore
def invoke_response(request: HttpRequest, item: ProductsMessage) -> dict | list:
    handler = commands.get(item.command)
    if not handler:
        logger.error(f"unknown command: {item.command}")
        return {"data": "err", "message": f"unknown command: {item.command}"}

    return handler(item=item)
