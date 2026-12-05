"""Tests for shipping fee calculation."""


def calculate_shipping(subtotal: int) -> int:
    return 0 if subtotal >= 500_000 else 30_000


def test_free_shipping_at_threshold():
    assert calculate_shipping(500_000) == 0


def test_free_shipping_above_threshold():
    assert calculate_shipping(1_000_000) == 0


def test_shipping_fee_below_threshold():
    assert calculate_shipping(499_999) == 30_000


def test_shipping_fee_zero_subtotal():
    assert calculate_shipping(0) == 30_000


def test_shipping_fee_small_order():
    assert calculate_shipping(190_000) == 30_000
