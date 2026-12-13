"""api/back/catalog: полный цикл команд + ошибки валидации."""

import pytest
from django.test import Client

pytestmark = pytest.mark.django_db

TABLE = dict(offset=0, limit=10)


def test_crud_cycle(post_api) -> None:
    rv = post_api("/api/catalog/", "add_data", title="Еда")
    assert rv.status_code == 200
    assert rv.json()["data"] == "ok"

    rv = post_api("/api/catalog/", "table_data", **TABLE)
    body = rv.json()
    assert body["recordsTotal"] == 1
    assert body["offset"] == 0 and body["recordsDisplay"] == 10
    assert body["draw"][0]["title"] == "Еда"
    pk = body["draw"][0]["id"]

    rv = post_api("/api/catalog/", "get_row", pk=pk)
    row = rv.json()
    assert row["title"] == "Еда"
    assert "created" in row

    rv = post_api("/api/catalog/", "edit_data", pk=pk, title="Еда2")
    assert rv.json()["data"] == "ok"

    rv = post_api("/api/catalog/", "table_data", **TABLE)
    assert rv.json()["draw"][0]["title"] == "Еда2"

    rv = post_api("/api/catalog/", "list_keys")
    assert rv.json() == [{"id": pk, "title": "Еда2"}]

    rv = post_api("/api/catalog/", "delete_row", pk=pk)
    assert rv.json()["data"] == "ok"

    rv = post_api("/api/catalog/", "table_data", **TABLE)
    assert rv.json()["recordsTotal"] == 0


def test_edit_missing_pk(post_api) -> None:
    rv = post_api("/api/catalog/", "edit_data", pk=9999, title="нет")
    assert rv.json() == {"data": "err", "message": "pk does not exist"}


def test_unknown_command(post_api) -> None:
    rv = post_api("/api/catalog/", "nope")
    assert rv.json() == {"data": "err", "message": "unknown command: nope"}


def test_table_search(post_api) -> None:
    """search фильтрует на сервере: title."""

    def total(search: str) -> int:
        return post_api("/api/catalog/", "table_data", **TABLE, search=search).json()["recordsTotal"]

    assert total("") == 0

    post_api("/api/catalog/", "add_data", title="Еда")

    assert total("") == 1
    assert total("да") == 1
    assert total("нет-такого") == 0


def test_bad_and_empty_body(api: Client) -> None:
    rv = api.post("/api/catalog/", data="{bad json", content_type="application/json")
    assert rv.json()["data"] == "err"

    rv = api.post("/api/catalog/", data="", content_type="application/json")
    assert rv.json() == {"data": "err", "message": "body empty"}


def test_pagination(post_api) -> None:
    for i in range(3):
        post_api("/api/catalog/", "add_data", title=f"кат-{i}")

    rv = post_api("/api/catalog/", "table_data", offset=0, limit=2)
    body = rv.json()
    assert body["recordsTotal"] == 3
    assert len(body["draw"]) == 2

    rv = post_api("/api/catalog/", "table_data", offset=1, limit=2)
    assert len(rv.json()["draw"]) == 1
