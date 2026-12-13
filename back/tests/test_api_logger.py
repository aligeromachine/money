"""api/back/logger: чтение/очистка журналов (файлы в тестах отсутствуют)."""

import pytest

pytestmark = pytest.mark.django_db


def test_all_empty(post_api) -> None:
    rv = post_api("/api/logger/", "all")
    body = rv.json()
    assert body["data"] == "ok"
    assert set(body["message"]) == {"money", "api", "auth", "libs", "machine", "django"}
    assert all(raw == "" for raw in body["message"].values())


def test_delete_missing_file(post_api) -> None:
    # файла нет: чистка пропускается, содержимое — пустая строка
    rv = post_api("/api/logger/", "delete_money")
    assert rv.json() == {"message": "", "data": "ok"}


def test_unknown_command(post_api) -> None:
    assert post_api("/api/logger/", "nope").json()["data"] == "err"
