"""api/back/products: CRUD товаров внутри каталога."""

import pytest

pytestmark = pytest.mark.django_db

TABLE = dict(offset=0, limit=10)


def test_crud_cycle(post_api, catalog_row) -> None:
    rv = post_api("/api/products/", "add_data", title="Хлеб", catalog=catalog_row.pk)
    assert rv.json()["data"] == "ok"

    rv = post_api("/api/products/", "table_data", **TABLE)
    body = rv.json()
    assert body["recordsTotal"] == 1
    assert body["draw"][0]["catalog"] == "Еда"  # title каталога из JOIN
    pk = body["draw"][0]["id"]

    rv = post_api("/api/products/", "get_row", pk=pk)
    assert rv.json()["title"] == "Хлеб"

    rv = post_api("/api/products/", "edit_data", pk=pk, title="Батон", catalog=catalog_row.pk)
    assert rv.json()["data"] == "ok"

    rv = post_api("/api/products/", "list_keys", pk=catalog_row.pk)
    assert rv.json() == [{"id": pk, "title": "Батон"}]

    rv = post_api("/api/products/", "delete_row", pk=pk)
    assert rv.json()["data"] == "ok"

    assert post_api("/api/products/", "table_data", **TABLE).json()["recordsTotal"] == 0


def test_table_search(post_api, catalog_row) -> None:
    """search фильтрует на сервере: title товара и каталог (JOIN)."""

    def total(search: str) -> int:
        return post_api("/api/products/", "table_data", **TABLE, search=search).json()["recordsTotal"]

    assert total("") == 0

    post_api("/api/products/", "add_data", title="Хлеб", catalog=catalog_row.pk)

    assert total("") == 1
    assert total("леб") == 1  # title товара
    assert total("еда") == 1  # каталог (JOIN)
    assert total("нет-такого") == 0
