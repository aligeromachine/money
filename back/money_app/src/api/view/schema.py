"""Автогенерация OpenAPI 3.0.3 по роутерам api/back.

Источники:
  api.view.urls            — список доменов (маршруты /api/<domain>/);
  api.back.<domain>.router — словарь commands и модель сообщения:
    decore.validate_model вешает на invoke_response атрибут message_model,
    pydantic-схема модели превращается в components.schemas.

Результат отдаётся на /api/openapi.json, Swagger UI — на /api/docs/.
"""

from functools import lru_cache
from importlib import import_module
from typing import Any

from api.back.const import CmdRouter
from service.settings import VERSION

# Подсказки к командам в описании домена
CMD_HINT: dict = {
    CmdRouter.table: "таблица с пагинацией (offset/limit)",
    CmdRouter.add: "создать запись",
    CmdRouter.edit: "изменить запись (нужен pk)",
    CmdRouter.delete: "удалить запись (нужен pk)",
    CmdRouter.row: "одна запись (нужен pk)",
    CmdRouter.enable: "переключить состояние (нужны pk и checked)",
    CmdRouter.listkeys: "справочник для селектов",
    CmdRouter.info: "сводка для дашборда",
}

BEARER: list = [{"bearerAuth": []}]

ETL_PARAM: str = "<str:name>"


def _model_schemas(model: type, commands: list) -> dict:
    """JSON-схема модели сообщения + вложенные модели; command получает enum команд."""

    raw: dict = model.model_json_schema()
    defs: dict = raw.pop("$defs", {})

    def walk(node: Any) -> None:
        if isinstance(node, dict):
            for key, value in node.items():
                if key == "$ref" and isinstance(value, str) and value.startswith("#/$defs/"):
                    node[key] = value.replace("#/$defs/", "#/components/schemas/", 1)
                else:
                    walk(value)
        elif isinstance(node, list):
            for it in node:
                walk(it)

    walk(raw)

    props: dict = raw.get("properties", {})
    if "command" in props:
        props["command"] = {
            "type": "string",
            "enum": commands,
            "description": "одна из: " + ", ".join(commands),
        }

    return {**defs, model.__name__: raw}


def _domain_post(domain: str) -> tuple[dict, dict]:
    """POST /api/<domain>/ — командный роутер: одна точка, выбор операции полем command."""

    module = import_module(f"api.back.{domain}.router")
    commands: list = list(getattr(module, "commands", {}))
    model = getattr(getattr(module, "invoke_response", None), "message_model", None)

    hint = "; ".join(f"{name} — {CMD_HINT.get(name, 'обработчик в роутере домена')}" for name in commands)
    item: dict = {
        "tags": [domain],
        "summary": f"{domain}: POST, выбор операции полем command",
        "description": f"Команды: {hint}." if hint else "Командный роутер домена.",
        "security": BEARER,
        "requestBody": {
            "required": True,
            "content": {
                "application/json": {
                    "schema": {"$ref": f"#/components/schemas/{model.__name__}"} if model else {"type": "object"},
                }
            },
        },
        "responses": {
            "200": {
                "description": ("dict(data=ok|err, message=...); table_data отдаёт recordsTotal/offset/recordsDisplay/draw"),
            }
        },
    }

    schemas: dict = _model_schemas(model, commands) if model else {}
    return item, schemas


def _etl_get() -> dict:
    return {
        "tags": ["etl"],
        "summary": "etl: ручные операции стенда",
        "description": "name=etl — перезагрузка CSV (долгая, работа идёт фоном); name=cel — аудит истории.",
        "parameters": [
            {
                "name": "name",
                "in": "path",
                "required": True,
                "schema": {"type": "string", "enum": ["etl", "cel"]},
            }
        ],
        "responses": {"200": {"description": "словарь результата операции"}},
    }


def _version_get() -> dict:
    return {
        "tags": ["service"],
        "summary": "версия бэкенда",
        "security": [],
        "responses": {"200": {"description": '{"version": "x.y.z"}'}},
    }


@lru_cache(maxsize=1)
def build_schema() -> dict:
    from api.view import urls as view_urls

    paths: dict = {}
    schemas: dict = {}

    for pattern in view_urls.urlpatterns:
        route: str = str(pattern.pattern)  # "catalog/", "etl/<str:name>", ...

        if route.startswith(("openapi", "docs")):  # собственные маршруты Swagger — не домены
            continue

        if route.startswith("version"):
            paths[f"/api/{route}"] = {"get": _version_get()}
            continue

        if ETL_PARAM in route:
            paths[f"/api/{route.replace(ETL_PARAM, '{name}')}"] = {"get": _etl_get()}
            continue

        domain = route.strip("/")
        post, models = _domain_post(domain)
        paths[f"/api/{route}"] = {"post": post}
        schemas.update(models)

    return {
        "openapi": "3.0.3",
        "info": {
            "title": "Money API",
            "version": VERSION,
            "description": "Командный JSON-API: POST /api/<domain>/ с полем command. Авторизация — Bearer JWT.",
        },
        "servers": [{"url": "/"}],
        "paths": paths,
        "components": {
            "securitySchemes": {"bearerAuth": {"type": "http", "scheme": "bearer", "bearerFormat": "JWT"}},
            "schemas": schemas,
        },
    }
