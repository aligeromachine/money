import logging
from django.http import HttpRequest
from api.back.decore import validate_model
from api.back.logger.base import call_all, call_file
from api.back.logger.model import LOG_ALL, LogMessage
from service.config.log import LOG_API, LOG_AUTH, LOG_DJANGO, LOG_LIBS, LOG_MACHINE, LOG_MONEY

logger = logging.getLogger(__name__)

commands = {
    # имена журналов front шлёт как delete_<name>: чистит файл и отдаёт его
    # call_all обходится без item — оборачиваем лямбдой, как в search
    LOG_ALL: lambda item: call_all(),
    f"delete_{LOG_MONEY}": lambda item: call_file(item, LOG_MONEY),
    f"delete_{LOG_DJANGO}": lambda item: call_file(item, LOG_DJANGO),
    f"delete_{LOG_API}": lambda item: call_file(item, LOG_API),
    f"delete_{LOG_AUTH}": lambda item: call_file(item, LOG_AUTH),
    f"delete_{LOG_LIBS}": lambda item: call_file(item, LOG_LIBS),
    f"delete_{LOG_MACHINE}": lambda item: call_file(item, LOG_MACHINE),
}


@validate_model(LogMessage)  # type: ignore
def invoke_response(request: HttpRequest, item: LogMessage) -> dict:
    handler = commands.get(item.command)
    if not handler:
        logger.error(f"unknown command: {item.command}")
        return {"data": "err", "message": f"unknown command: {item.command}"}

    return handler(item=item)
