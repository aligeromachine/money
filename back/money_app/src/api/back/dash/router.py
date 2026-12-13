import logging
from django.http import HttpRequest
from api.back.decore import validate_model
from api.back.dash.base import base_info, table_rows
from api.back.dash.model import DashboardMessage
from api.back.const import CmdRouter

logger = logging.getLogger(__name__)

commands = {
    CmdRouter.info: base_info,
    CmdRouter.table: table_rows,
}


@validate_model(DashboardMessage)  # type: ignore
def invoke_response(request: HttpRequest, item: DashboardMessage) -> dict:
    handler = commands.get(item.command)
    if not handler:
        logger.error(f"unknown command: {item.command}")
        return {"data": "err", "message": f"unknown command: {item.command}"}

    return handler(item=item)
