"""libs.math.exp: точные десятичные и группировки."""

from dataclasses import dataclass
from decimal import Decimal

from libs.math.exp import group_by, total_summary, trim_decimal


@dataclass
class Row:
    category: str
    price: int
    quantity: int


ROWS = [
    Row("a", 100, 5),
    Row("b", 30, 0),
    Row("a", 50, 10),
    Row("b", 25, 15),
]


def test_trim_decimal_integral() -> None:
    assert trim_decimal(Decimal("12.00")) == Decimal("12")
    assert trim_decimal(Decimal("0.00")) == Decimal("0")


def test_trim_decimal_fraction() -> None:
    assert trim_decimal(Decimal("12.3400")) == Decimal("12.34")
    assert trim_decimal(Decimal("-7.500")) == Decimal("-7.5")


def test_group_by_field_name() -> None:
    rows = group_by(ROWS, group_by_field="category", agg_fields=dict(price=[sum, len], quantity=[sum]))
    by_key = {it["group_key"]: it for it in rows}
    assert by_key["a"]["price_sum"] == 150
    assert by_key["a"]["price_len"] == 2
    # ignore_zero=True: quantity=0 у строки b не считается
    assert by_key["b"]["quantity_sum"] == 15


def test_group_by_callable_and_no_ignore() -> None:
    rows = group_by(ROWS, group_by_field=lambda r: r.category, agg_fields=dict(price=[len]), ignore_zero=False)
    by_key = {it["group_key"]: it for it in rows}
    assert by_key["b"]["price_len"] == 2


def test_total_summary() -> None:
    total = total_summary(ROWS, agg_fields=dict(price=[sum, len], quantity=[sum]))
    assert total["price_sum"] == 205
    assert total["price_len"] == 4
    # quantity=0 у строки b отброшен (ignore_zero=True)
    assert total["quantity_sum"] == 30


def test_total_summary_empty() -> None:
    total = total_summary([], agg_fields=dict(price=[sum]))
    assert total["price_sum"] == 0
