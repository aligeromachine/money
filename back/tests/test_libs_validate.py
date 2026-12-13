"""libs.validate.exp: orjson/pydantic-валидаторы возвращают None вместо исключения."""

import pytest
from pydantic import BaseModel

from libs.validate.exp import (
    to_json,
    to_json_pretty,
    validate_conv,
    validate_dict,
    validate_dict_conv,
    validate_dict_list,
    validate_list,
    validate_list_conv,
    validate_str,
)


class Item(BaseModel):
    pk: int
    title: str


def test_to_json_roundtrip() -> None:
    raw = to_json(data=dict(pk=1, title="x"))
    assert raw == '{"pk":1,"title":"x"}'


def test_to_json_empty_and_bad() -> None:
    assert to_json(data={}) is None
    assert to_json(data={1, 2}) is None  # set не сериализуется orjson


def test_to_json_pretty() -> None:
    raw = to_json_pretty(data=dict(pk=1))
    assert raw.strip() == '{\n  "pk": 1\n}'
    assert to_json_pretty(data={}) == ""


def test_validate_conv() -> None:
    assert validate_conv(response=b'{"a":1}') == dict(a=1)
    assert validate_conv(response=b"not json") is None
    assert validate_conv(response=b"") is None


def test_validate_dict_ok() -> None:
    item = validate_dict(response=dict(pk=1, title="x"), Model=Item)
    assert item is not None
    assert item.pk == 1


def test_validate_dict_rejects_instance_as_model() -> None:
    # Модель передана инстансом, а не классом — TypeError
    with pytest.raises(TypeError, match="model must be a class"):
        validate_dict(response=dict(pk=1, title="x"), Model=Item(pk=0, title=""))  # type: ignore[arg-type]


def test_validate_dict_bad_payload() -> None:
    assert validate_dict(response=dict(pk="abc", title="x"), Model=Item) is None
    assert validate_dict(response=None, Model=Item) is None
    assert validate_dict(response=[1, 2], Model=Item) is None  # не dict


def test_validate_list_ok_and_bad() -> None:
    raw = [dict(pk=1, title="a"), dict(pk=2, title="b")]
    ls = validate_list(response=raw, Model=Item)
    assert ls is not None and len(ls) == 2
    # один битый элемент валит весь список
    assert validate_list(response=raw + [dict(pk="x")], Model=Item) is None
    assert validate_list(response=[], Model=Item) is None


def test_validate_dict_conv() -> None:
    item = validate_dict_conv(response=b'{"command":"table_data"}', Model=Item)
    assert item is None  # нет обязательных полей
    item = validate_dict_conv(response=b'{"pk":5,"title":"t"}', Model=Item)
    assert item is not None and item.pk == 5
    assert validate_dict_conv(response=b"{broken", Model=Item) is None


def test_validate_list_conv() -> None:
    ls = validate_list_conv(response=b'[{"pk":1,"title":"a"}]', Model=Item)
    assert ls is not None and ls[0].title == "a"
    assert validate_list_conv(response=b"[]", Model=Item) is None


def test_validate_dict_list() -> None:
    raw = dict(rows=[dict(pk=1, title="a")])
    ls = validate_dict_list(response=raw, Model=Item, key="rows")
    assert ls is not None
    assert validate_dict_list(response={}, Model=Item, key="rows") is None
    assert validate_dict_list(response=dict(rows="bad"), Model=Item, key="rows") is None


def test_validate_str() -> None:
    assert validate_str(response=b"abc") == "abc"
    assert validate_str(response=b"") is None
    assert validate_str(response="str") is None  # только bytes


@pytest.mark.parametrize(
    "payload",
    [b"[]", b'"text"', b"123", b"null"],
)
def test_validate_dict_conv_non_dict(payload: bytes) -> None:
    # orjson.loads проходит, но validate_dict отсекает не-dict
    assert validate_dict_conv(response=payload, Model=Item) is None
