"""api/back/cards: CRUD карт + переключение checked."""

import pytest

pytestmark = pytest.mark.django_db

TABLE = dict(offset=0, limit=10)


def test_crud_cycle_and_state(post_api) -> None:
    rv = post_api("/api/cards/", "add_data", title="Visa", number="4111", amount="1500.55", checked=False)
    assert rv.json()["data"] == "ok"

    rv = post_api("/api/cards/", "table_data", **TABLE)
    body = rv.json()
    assert body["recordsTotal"] == 1
    assert body["draw"][0]["amount"] == 1500.55  # Decimal → float в ORJSONResponse
    pk = body["draw"][0]["id"]

    rv = post_api("/api/cards/", "get_row", pk=pk)
    row = rv.json()
    assert row["number"] == "4111"

    rv = post_api("/api/cards/", "edit_data", pk=pk, title="Visa", number="4222", amount="2000")
    assert rv.json()["data"] == "ok"

    rv = post_api("/api/cards/", "state_enable", pk=pk, checked=True)
    assert rv.json()["data"] == "ok"

    rv = post_api("/api/cards/", "get_row", pk=pk)
    assert rv.json()["checked"] is True

    rv = post_api("/api/cards/", "delete_row", pk=pk)
    assert rv.json()["data"] == "ok"

    assert post_api("/api/cards/", "table_data", **TABLE).json()["recordsTotal"] == 0


def test_table_search(post_api) -> None:
    """search фильтрует на сервере: title, number и amount::text."""

    def total(search: str) -> int:
        return post_api("/api/cards/", "table_data", **TABLE, search=search).json()["recordsTotal"]

    assert total("") == 0

    post_api("/api/cards/", "add_data", title="Visa", number="4111", amount="1500.55", checked=False)

    assert total("") == 1
    assert total("isa") == 1  # title
    assert total("411") == 1  # number
    assert total("00.5") == 1  # amount::text
    assert total("нет-такого") == 0
