"""Swagger: /api/openapi.json собирается по роутерам, /api/docs/ отдаёт UI."""

import pytest
from django.test import Client

pytestmark = pytest.mark.django_db

EXPECTED_PATHS = {
    "/api/version/",
    "/api/dash/",
    "/api/buy/",
    "/api/cards/",
    "/api/shop/",
    "/api/catalog/",
    "/api/products/",
    "/api/source/",
    "/api/profit/",
    "/api/search/",
    "/api/logger/",
    "/api/etl/{name}",
}


@pytest.fixture
def schema(client: Client) -> dict:
    rv = client.get("/api/openapi.json")
    assert rv.status_code == 200
    assert rv["Content-Type"] == "application/json"
    return rv.json()


def test_meta(schema: dict) -> None:
    assert schema["openapi"] == "3.0.3"
    assert schema["info"]["title"] == "Money API"
    assert schema["info"]["version"]
    assert schema["servers"] == [{"url": "/"}]


def test_all_paths(schema: dict) -> None:
    assert set(schema["paths"]) == EXPECTED_PATHS


def test_command_domain(schema: dict) -> None:
    post = schema["paths"]["/api/catalog/"]["post"]
    assert post["tags"] == ["catalog"]
    assert post["security"] == [{"bearerAuth": []}]
    assert post["requestBody"]["content"]["application/json"]["schema"] == {"$ref": "#/components/schemas/CatalogMessage"}


def test_command_enum(schema: dict) -> None:
    props = schema["components"]["schemas"]["CatalogMessage"]["properties"]
    assert props["command"]["enum"] == ["table_data", "add_data", "edit_data", "delete_row", "get_row", "list_keys"]
    assert props["title"]["type"] == "string"


def test_nested_refs(schema: dict) -> None:
    # SearchMessage тянет SearchParams и KeyValue: $defs переписаны на components.schemas
    schemas = schema["components"]["schemas"]
    assert "SearchMessage" in schemas and "SearchParams" in schemas and "KeyValue" in schemas
    raw = schemas["SearchMessage"]["properties"]["form_data"]
    raw_text = str(raw)
    assert "#/$defs/" not in raw_text
    assert "#/components/schemas/" in raw_text


def test_special_paths(schema: dict) -> None:
    # version и etl открыты (security: []), etl принимает name из пути
    assert "security" in schema["paths"]["/api/version/"]["get"]
    etl = schema["paths"]["/api/etl/{name}"]["get"]
    assert etl["parameters"][0]["schema"]["enum"] == ["etl", "cel"]
    assert schema["components"]["securitySchemes"]["bearerAuth"]["type"] == "http"


def test_swagger_ui(client: Client) -> None:
    rv = client.get("/api/docs/")
    assert rv.status_code == 200
    body = rv.content.decode()
    assert "swagger-ui-dist" in body
    assert "/api/openapi.json" in body
