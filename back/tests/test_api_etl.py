"""api/back/etl: ручные операции стенда через /api/etl/<name> (без JWT — как в проде)."""

import pytest
from django.test import Client

pytestmark = pytest.mark.django_db

ETL_FUNCS = ("etl_shop", "etl_prih_vid", "etl_prih", "etl_prod_vid", "etl_prod", "etl_visa", "elt_trati")
UPD_FUNCS = ("update_products", "update_profit", "update_buy")


def test_audit_empty_db(client: Client) -> None:
    # cel: machine_audit по пустым таблицам — пустой ответ
    rv = client.get("/api/etl/cel")
    assert rv.status_code == 200
    assert rv.json() == {}


def test_unknown_name(client: Client) -> None:
    rv = client.get("/api/etl/nope")
    assert rv.status_code == 200
    assert rv.json() == {}


def test_etl_runs_pipeline_in_order(monkeypatch, client: Client, user) -> None:
    calls: list = []

    class FakeThread:
        # поток подменяем синхронным запуском, чтобы проверить состав и порядок шагов
        def __init__(self, target=None, **kwargs) -> None:
            self.target = target

        def start(self) -> None:
            self.target()

    class FakeUser:
        # run_etl берёт User.objects.get(pk=1): pk тестового пользователя ≠ 1
        class objects:
            @staticmethod
            def get(pk=None):
                return user

    for name in ETL_FUNCS:
        monkeypatch.setattr(f"api.back.etl.router.{name}", lambda user, n=name: calls.append(n))
    for name in UPD_FUNCS:
        monkeypatch.setattr(f"api.back.etl.router.{name}", lambda n=name: calls.append(n))
    monkeypatch.setattr("api.back.etl.router.threading.Thread", FakeThread)
    monkeypatch.setattr("api.back.etl.router.User", FakeUser)

    rv = client.get("/api/etl/etl")
    assert rv.status_code == 200
    assert rv.json() == {"data": "ok", "message": "update_money_csv"}
    assert calls == [*ETL_FUNCS, *UPD_FUNCS]
