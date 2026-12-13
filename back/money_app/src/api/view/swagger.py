"""Точки Swagger: /api/openapi.json — спецификация, /api/docs/ — Swagger UI.

Без DRF: схему собирает api.view.schema.build_schema по роутерам api/back.
"""

from django.http import HttpRequest, HttpResponse
from django.shortcuts import render
import orjson

from api.view.schema import build_schema


def openapi_json(request: HttpRequest) -> HttpResponse:
    return HttpResponse(content=orjson.dumps(build_schema()), content_type="application/json")


def swagger_ui(request: HttpRequest) -> HttpResponse:
    return render(request=request, template_name="api/swagger_ui.html", context={"schema_url": "/api/openapi.json"})
