"""api/back/profit: CRUD доходов."""

import pytest

pytestmark = pytest.mark.django_db

TABLE = dict(offset=0, limit=10)


def test_crud_cycle(post_api, source_row) -> None:
    payload = dict(title="Аванс", amount="50000", source=source_row.pk)

    rv = post_api("/api/profit/", "add_data", **payload)
    assert rv.json()["data"] == "ok"

    rv = post_api("/api/profit/", "table_data", **TABLE)
    body = rv.json()
    assert body["recordsTotal"] == 1
    assert body["draw"][0]["amount"] == 50000.0
    pk = body["draw"][0]["id"]

    rv = post_api("/api/profit/", "get_row", pk=pk)
    row = rv.json()
    assert row["source"] == source_row.pk  # alias source_id → source

    rv = post_api("/api/profit/", "edit_data", pk=pk, **dict(payload, title="Зарплата"))
    assert rv.json()["data"] == "ok"

    rv = post_api("/api/profit/", "delete_row", pk=pk)
    assert rv.json()["data"] == "ok"

    assert post_api("/api/profit/", "table_data", **TABLE).json()["recordsTotal"] == 0


def test_table_search(post_api, source_row) -> None:
    """search фильтрует на сервере: title, source (JOIN) и amount::text."""

    def total(search: str) -> int:
        return post_api("/api/profit/", "table_data", **TABLE, search=search).json()["recordsTotal"]

    assert total("") == 0

    post_api("/api/profit/", "add_data", title="Аванс", amount="50000", source=source_row.pk)

    assert total("") == 1
    assert total("ванс") == 1  # title
    assert total("арпла") == 1  # источник (JOIN)
    assert total("500") == 1  # amount::text
    assert total("нет-такого") == 0
