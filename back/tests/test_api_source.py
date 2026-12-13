"""api/back/source: CRUD источников дохода."""

import pytest

pytestmark = pytest.mark.django_db

TABLE = dict(offset=0, limit=10)


def test_crud_cycle(post_api) -> None:
    rv = post_api("/api/source/", "add_data", title="Зарплата")
    assert rv.json()["data"] == "ok"

    rv = post_api("/api/source/", "table_data", **TABLE)
    body = rv.json()
    assert body["recordsTotal"] == 1
    pk = body["draw"][0]["id"]

    rv = post_api("/api/source/", "get_row", pk=pk)
    assert rv.json()["title"] == "Зарплата"

    rv = post_api("/api/source/", "edit_data", pk=pk, title="Аванс")
    assert rv.json()["data"] == "ok"

    rv = post_api("/api/source/", "list_keys")
    assert rv.json() == [{"id": pk, "title": "Аванс"}]

    rv = post_api("/api/source/", "delete_row", pk=pk)
    assert rv.json()["data"] == "ok"

    assert post_api("/api/source/", "table_data", **TABLE).json()["recordsTotal"] == 0


def test_table_search(post_api) -> None:
    """search фильтрует на сервере: title."""

    def total(search: str) -> int:
        return post_api("/api/source/", "table_data", **TABLE, search=search).json()["recordsTotal"]

    assert total("") == 0

    post_api("/api/source/", "add_data", title="Зарплата")

    assert total("") == 1
    assert total("арпла") == 1
    assert total("нет-такого") == 0
