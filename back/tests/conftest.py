"""Общие фикстуры: пользователь с JWT, авторизованный клиент, сиды доменов, стаб Redis."""

import json

import pytest
from django.contrib.auth.models import User

from authentication.utils import create_jwt_tokens

TEST_PASSWORD = "test-pass-123"


@pytest.fixture
def user(db) -> User:
    return User.objects.create_user(username="tester", password=TEST_PASSWORD, email="tester@example.com")


@pytest.fixture
def tokens(user) -> dict:
    return create_jwt_tokens(user_id=user.pk)


@pytest.fixture
def api(client, tokens):
    """Клиент с Bearer-заголовком: все api/back эндпоинты закрыты jwt_auth_required."""
    client.defaults["HTTP_AUTHORIZATION"] = f"Bearer {tokens['access']}"
    return client


@pytest.fixture
def post_api(api):
    """POST JSON-тела на api-эндпоинт: post_api("/api/catalog/", command="table_data")."""

    def _post(path: str, command: str, **fields):
        payload = {"command": command, **fields}
        return api.post(path, data=json.dumps(payload), content_type="application/json")

    return _post


@pytest.fixture
def shop_row(user):
    from money.models import Shop

    return Shop.objects.create(title="Пятёрочка", address="ул. Ленина, 1", user=user)


@pytest.fixture
def source_row(user):
    from money.models import Source

    return Source.objects.create(title="Зарплата", user=user)


@pytest.fixture
def catalog_row(user):
    from money.models import Catalog

    return Catalog.objects.create(title="Еда", user=user)


@pytest.fixture
def product_row(user, catalog_row):
    from money.models import Products

    return Products.objects.create(title="Хлеб", user=user, catalog_id=catalog_row.pk)


class _FakeRedis:
    """Замена libs.cache.redis.RedisClient: словарь вместо сервера.

    Повторяет контракт: контекстный менеджер, set_key/get_key/delete_key/
    exists_key и JSON-обёртки (orjson bytes туда-обратно).
    """

    def __init__(self, store: dict, *args, **kwargs) -> None:
        self.store = store

    def __enter__(self) -> "_FakeRedis":
        return self

    def __exit__(self, exc_type, exc_val, exc_tb) -> None:
        pass

    def set_key(self, key: str, value) -> None:
        self.store[key] = value

    def get_key(self, key: str):
        return self.store.get(key)

    def delete_key(self, key: str) -> bool:
        return self.store.pop(key, None) is not None

    def exists_key(self, key: str) -> bool:
        return key in self.store

    def set_key_json(self, key: str, value) -> None:
        from libs.validate.exp import to_json

        self.set_key(key, to_json(data=value))

    def get_key_json(self, key: str):
        from libs.validate.exp import validate_conv

        value = self.get_key(key)
        return validate_conv(value) if value else None


@pytest.fixture(autouse=True)
def fake_redis(monkeypatch):
    """Redis не должен быть нужен в тестах: MacBuyShift/MacProfitShift пишут в словарь."""
    store: dict = {}
    stub = lambda *args, **kwargs: _FakeRedis(store)  # noqa: E731
    monkeypatch.setattr("machine.shift.model.buy.RedisClient", stub)
    monkeypatch.setattr("machine.shift.model.profit.RedisClient", stub)
    return store
