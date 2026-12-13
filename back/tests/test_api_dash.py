"""api/back/dash: сводка дашборда — пустая БД и расчёт по данным."""

import pytest

pytestmark = pytest.mark.django_db


def test_info_empty_db(post_api) -> None:
    rv = post_api("/api/dash/", "info")
    assert rv.status_code == 200
    body = rv.json()
    assert set(body) == {"capital", "cards", "profit", "buy", "daily", "shop", "years"}
    assert body["years"] == []


def test_unknown_command(post_api) -> None:
    assert post_api("/api/dash/", "nope").json()["data"] == "err"


def test_info_with_data(post_api, user, shop_row, product_row, source_row) -> None:
    """Периоды, капитал и топ-списки считаются по данным; топ — по сумме."""
    from datetime import date, timedelta
    from decimal import Decimal

    from money.models import Cards, Shop

    Cards.objects.create(title="Visa", number="1", amount=Decimal("100"), user=user)
    shop2 = Shop.objects.create(title="Магнит", address="ул. Труда, 2", user=user)

    today = date.today()
    yesterday = today - timedelta(days=1)
    post_api("/api/buy/", "add_data", title="Молоко", amount="100.50", shop=shop_row.pk, prod=product_row.pk, created=f"{today}T10:00:00")
    post_api("/api/buy/", "add_data", title="Хлеб", amount="50", shop=shop2.pk, prod=product_row.pk, created=f"{today}T11:00:00")
    post_api("/api/buy/", "add_data", title="Прошлое", amount="200", shop=shop_row.pk, prod=product_row.pk, created=f"{yesterday}T09:00:00")
    post_api("/api/profit/", "add_data", title="Аванс", amount="500", source=source_row.pk, created=f"{yesterday}T09:00:00")

    body = post_api("/api/dash/", "info").json()

    assert body["buy"]["year"] == 350.5
    assert body["buy"]["day"] == 150.5
    assert body["profit"]["year"] == 500
    assert body["profit"]["day"] == 0

    assert body["capital"]["year"] == 149.5  # 500 - 350.5
    assert body["capital"]["cards"] == 100
    assert body["capital"]["cash"] == 49.5  # 500 - 350.5 - 100 (AuditFin переписан при add)

    cards_titles = {body["cards"]["one"]["title"], body["cards"]["two"]["title"], body["cards"]["three"]["title"]}
    assert "Visa" in cards_titles

    # topDaily/topShop — последние дни по дате убыв, магазины сшиты по индексам (историческое поведение)
    # pk — id магазина для детализации в модалке
    assert body["daily"] == [
        {"title": today.strftime("%d-%m-%Y"), "amount": 150.5, "pk": 0},
        {"title": yesterday.strftime("%d-%m-%Y"), "amount": 200, "pk": 0},
    ]
    assert body["shop"] == [
        {"title": "Пятёрочка", "amount": 100.5, "pk": shop_row.pk},
        {"title": "Магнит", "amount": 50, "pk": shop2.pk},
    ]

    assert body["years"] == [{"dt": today.year, "buy": 350.5, "profit": 500, "capital": 149.5}]  # агрегат AuditFin + капитализация


def test_dash_table_rows(post_api, user, shop_row, product_row) -> None:
    """Детализация ТОП-10: table_data по дню или по магазину."""
    from datetime import date, timedelta

    from money.models import Shop

    shop2 = Shop.objects.create(title="Магнит", address="ул. Труда, 2", user=user)
    today = date.today()
    yesterday = today - timedelta(days=1)
    post_api("/api/buy/", "add_data", title="Молоко", amount="100.50", shop=shop_row.pk, prod=product_row.pk, created=f"{today}T10:00:00")
    post_api("/api/buy/", "add_data", title="Хлеб", amount="50", shop=shop2.pk, prod=product_row.pk, created=f"{today}T11:00:00")
    post_api("/api/buy/", "add_data", title="Прошлое", amount="200", shop=shop_row.pk, prod=product_row.pk, created=f"{yesterday}T09:00:00")

    draw = post_api("/api/dash/", "table_data", day=today.isoformat()).json()["draw"]
    assert len(draw) == 2  # только покупки этого дня
    assert draw[0]["title"] == "Хлеб"  # ORDER BY created desc
    assert draw[0]["shop"] == "Магнит" and draw[0]["cat"] == "Еда"

    draw = post_api("/api/dash/", "table_data", shop=shop_row.pk).json()["draw"]
    assert len(draw) == 2  # все покупки магазина за всё время
    assert [r["title"] for r in draw] == ["Молоко", "Прошлое"]

    assert post_api("/api/dash/", "table_data", day="мусор").json()["data"] == "err"
    assert post_api("/api/dash/", "table_data").json()["message"] == "day or shop required"
