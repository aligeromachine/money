"""api/back/shop: CRUD адресов магазинов."""

import pytest

pytestmark = pytest.mark.django_db

TABLE = dict(offset=0, limit=10)


def test_crud_cycle(post_api) -> None:
    rv = post_api("/api/shop/", "add_data", title="Пятёрочка", address="ул. Ленина, 1")
    assert rv.json()["data"] == "ok"

    rv = post_api("/api/shop/", "table_data", **TABLE)
    body = rv.json()
    assert body["recordsTotal"] == 1
    assert body["draw"][0]["address"] == "ул. Ленина, 1"
    pk = body["draw"][0]["id"]

    rv = post_api("/api/shop/", "get_row", pk=pk)
    assert rv.json()["title"] == "Пятёрочка"

    rv = post_api("/api/shop/", "edit_data", pk=pk, title="Магнит", address="пр. Мира, 2")
    assert rv.json()["data"] == "ok"

    rv = post_api("/api/shop/", "table_data", **TABLE)
    draw = rv.json()["draw"][0]
    assert draw["title"] == "Магнит" and draw["address"] == "пр. Мира, 2"

    rv = post_api("/api/shop/", "list_keys")
    assert rv.json() == [{"id": pk, "title": "Магнит - пр. Мира, 2"}]

    rv = post_api("/api/shop/", "delete_row", pk=pk)
    assert rv.json()["data"] == "ok"

    assert post_api("/api/shop/", "table_data", **TABLE).json()["recordsTotal"] == 0


def test_table_search(post_api) -> None:
    """search фильтрует на сервере: title и address."""

    def total(search: str) -> int:
        return post_api("/api/shop/", "table_data", **TABLE, search=search).json()["recordsTotal"]

    assert total("") == 0

    post_api("/api/shop/", "add_data", title="Пятёрочка", address="ул. Ленина, 1")

    assert total("") == 1
    assert total("ятёрочк") == 1  # title
    assert total("енина") == 1  # address
    assert total("нет-такого") == 0
