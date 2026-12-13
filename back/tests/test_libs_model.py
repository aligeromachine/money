"""libs.model.exp: BaseModelWithRawArray — сборка моделей из сырых массивов/ORM."""

import pytest

from libs.model.exp import BaseModelWithRawArray


class Point(BaseModelWithRawArray):
    x: int
    y: str


class Indexed(BaseModelWithRawArray):
    index: int = 0
    title: str


def test_from_raw_array_order() -> None:
    # порядок полей берётся из схемы модели: x, y
    point = Point.from_raw_array([7, "v"])
    assert point.x == 7
    assert point.y == "v"


def test_from_raw_array_tuple_and_bad() -> None:
    assert Point.from_raw_array((1, "a")).x == 1
    with pytest.raises(ValueError, match="Unsupported raw item"):
        Point.from_raw_array(dict(x=1, y="a"))


def test_from_raw_dict() -> None:
    point = Point.from_raw_dict(dict(x=2, y="b"))
    assert (point.x, point.y) == (2, "b")
    with pytest.raises(ValueError, match="Unsupported raw item"):
        Point.from_raw_dict([1, "a"])


def test_from_orm_and_index() -> None:
    class OrmLike:
        def __init__(self) -> None:
            self.extra = "x"  # атрибут вне схемы игнорируется
            self.title = "t"

    item = Indexed.from_orm(OrmLike())
    assert item.title == "t" and item.index == 0  # index — дефолт схемы

    item = Indexed.from_orm_index(OrmLike(), index=3)
    assert item.index == 3

    with pytest.raises(ValueError, match="Unsupported raw item"):
        Indexed.from_orm("nope")
