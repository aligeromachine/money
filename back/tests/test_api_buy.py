"""api/back/buy: CRUD покупок + сдвиг годового буфера (machine.shift)."""

import pytest

pytestmark = pytest.mark.django_db

TABLE = dict(offset=0, limit=10)


def test_crud_cycle(post_api, shop_row, product_row) -> None:
    payload = dict(title="Молоко", amount="100.50", shop=shop_row.pk, prod=product_row.pk)

    rv = post_api("/api/buy/", "add_data", **payload)
    assert rv.json()["data"] == "ok"

    rv = post_api("/api/buy/", "table_data", **TABLE)
    body = rv.json()
    assert body["recordsTotal"] == 1
    draw = body["draw"][0]
    assert draw["amount"] == 100.5
    assert draw["shop"] == "Пятёрочка"  # JOIN: названия вместо id
    pk = draw["id"]

    # get_row кладёт сигнал в redis-заглушку — без него edit не найдёт прошлую сумму
    rv = post_api("/api/buy/", "get_row", pk=pk)
    row = rv.json()
    assert row["shop"] == shop_row.pk and row["prod"] == product_row.pk
    assert row["cat"] == product_row.catalog_id

    rv = post_api("/api/buy/", "edit_data", pk=pk, **dict(payload, title="Кефир", amount="200"))
    assert rv.json()["data"] == "ok"

    rv = post_api("/api/buy/", "table_data", **TABLE)
    assert rv.json()["draw"][0]["title"] == "Кефир"

    rv = post_api("/api/buy/", "delete_row", pk=pk)
    assert rv.json()["data"] == "ok"

    assert post_api("/api/buy/", "table_data", **TABLE).json()["recordsTotal"] == 0


def test_add_accumulates_year_buffer(post_api, shop_row, product_row) -> None:
    """Каждая покупка увеличивает buy-буфер года в AuditFin (переписывается целиком)."""
    from money.models import AuditFin

    for amount in ("10", "20"):
        rv = post_api("/api/buy/", "add_data", title=f"buy {amount}", amount=amount, shop=shop_row.pk, prod=product_row.pk)
        assert rv.json()["data"] == "ok"

    rows = AuditFin.objects.filter(user_id=product_row.user_id)
    assert rows.count() == 1
    payload = rows.get().payload
    assert payload[-1]["buy"] == 30.0


def test_edit_missing_pk(post_api) -> None:
    assert post_api("/api/buy/", "edit_data", pk=9999, title="x").json()["data"] == "err"


def test_unknown_command(post_api) -> None:
    rv = post_api("/api/buy/", "nope")
    assert rv.json()["data"] == "err"


def test_table_search(post_api, shop_row, product_row) -> None:
    """search фильтрует на сервере: title покупки, shop, prod, cat и amount."""

    def total(search: str) -> int:
        return post_api("/api/buy/", "table_data", **TABLE, search=search).json()["recordsTotal"]

    assert total("") == 0
    assert total("%") == 0  # спецсимвол экранируется, а не работает как wildcard

    post_api("/api/buy/", "add_data", title="Молоко", amount="100.50", shop=shop_row.pk, prod=product_row.pk)

    assert total("") == 1
    assert total("олоко") == 1  # title покупки
    assert total("ПЯТ") == 1  # название магазина (JOIN), регистр не важен
    assert total("Хлеб") == 1  # товар (JOIN)
    assert total("еда") == 1  # категория (JOIN)
    assert total("00.5") == 1  # amount::text

    draw = post_api("/api/buy/", "table_data", **TABLE, search="олоко").json()["draw"]
    assert draw[0]["title"] == "Молоко" and draw[0]["shop"] == "Пятёрочка"
