"""api/back/search: справочники, фильтры, правка/удаление покупок."""

from decimal import Decimal

import pytest
from django.test import Client

from money.models import Buy

pytestmark = pytest.mark.django_db

TABLE = dict(offset=0, limit=10)


@pytest.fixture
def buy_row(shop_row, product_row, user):
    return Buy.objects.create(
        title="Молоко",
        amount=Decimal("100.50"),
        shop_id=shop_row.pk,
        products_id=product_row.pk,
        user=user,
    )


def test_list_keys(post_api, shop_row, catalog_row) -> None:
    rv = post_api("/api/search/", "list_keys")
    body = rv.json()
    assert body["groupOrganization"] == [{"value": shop_row.pk, "label": "Пятёрочка"}]
    assert body["groupTypeProd"] == [{"value": catalog_row.pk, "label": "Еда"}]


def test_table_without_form(post_api) -> None:
    # без form_data фильтры не собираются — пустые stat/table
    rv = post_api("/api/search/", "table_data", **TABLE)
    assert rv.json() == {"stat": {}, "table": {}}


def test_row_edit_delete_cycle(post_api, buy_row, shop_row, product_row) -> None:
    rv = post_api("/api/search/", "get_row", pk=buy_row.pk)
    row = rv.json()
    assert row["title"] == "Молоко"
    assert row["shop"] == shop_row.pk

    rv = post_api(
        "/api/search/",
        "edit_data",
        pk=buy_row.pk,
        title="Кефир",
        amount="55",
        shop=shop_row.pk,
        prod=product_row.pk,
    )
    assert rv.json()["data"] == "ok"

    buy_row.refresh_from_db()
    assert buy_row.title == "Кефир"

    rv = post_api("/api/search/", "delete_row", pk=buy_row.pk)
    assert rv.json()["data"] == "ok"

    assert not Buy.objects.filter(pk=buy_row.pk).exists()


def test_edit_missing_pk(post_api) -> None:
    assert post_api("/api/search/", "edit_data", pk=9999, title="x").json()["data"] == "err"


def test_table_with_filters(post_api, buy_row, shop_row, catalog_row, product_row) -> None:
    form = dict(
        groupOrganization=[{"value": shop_row.pk, "label": "Пятёрочка"}],
        prim="Мол",
    )
    rv = post_api("/api/search/", "table_data", **TABLE, form_data=form)
    body = rv.json()
    assert body["table"]["recordsTotal"] == 1
    assert body["table"]["draw"][0]["title"] == "Молоко"
    assert body["stat"]["sum"] == 100.5


def test_table_filter_miss(post_api, buy_row, shop_row) -> None:
    form = dict(prim="нет-такого")
    rv = post_api("/api/search/", "table_data", **TABLE, form_data=form)
    body = rv.json()
    assert body["table"]["recordsTotal"] == 0
    assert body["table"]["draw"] == []


def test_table_pagination(post_api, shop_row, product_row, user) -> None:
    for i in range(3):
        Buy.objects.create(
            title=f"Молоко {i}",
            amount=Decimal("10"),
            shop_id=shop_row.pk,
            products_id=product_row.pk,
            user=user,
        )

    form = dict(prim="Мол")
    first = post_api("/api/search/", "table_data", offset=0, limit=2, form_data=form).json()
    assert first["table"]["recordsTotal"] == 3
    assert len(first["table"]["draw"]) == 2

    second = post_api("/api/search/", "table_data", offset=1, limit=2, form_data=form).json()
    assert second["table"]["recordsTotal"] == 3
    assert len(second["table"]["draw"]) == 1
    first_ids = {r["id"] for r in first["table"]["draw"]}
    second_ids = {r["id"] for r in second["table"]["draw"]}
    assert first_ids.isdisjoint(second_ids)  # вторая страница — не пустая и без дублей первой


def test_unauthorized(client: Client) -> None:
    rv = client.post("/api/search/", data='{"command": "list_keys"}', content_type="application/json")
    assert rv.status_code == 401
