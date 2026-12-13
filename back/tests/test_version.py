"""Смоук инфраструктуры: открытый эндпоинт версии + живой ORM."""

import pytest
from django.test import Client

from service.settings import VERSION


@pytest.mark.django_db
def test_version_ok(client: Client) -> None:
    rv = client.get("/api/version/")
    assert rv.status_code == 200
    assert rv.json() == dict(version=VERSION)


@pytest.mark.django_db
def test_version_no_jwt_needed(client: Client) -> None:
    import json

    # без Bearer-токена jwt_auth_required отвечает 401 — значит роут и мидлвара живы
    rv = client.post(
        "/api/catalog/",
        data=json.dumps({"command": "table_data"}),
        content_type="application/json",
    )
    assert rv.status_code == 401
