"""Tests for shipping rules."""
import pytest
from backend.app.rules import calculate_shipping, calculate_total, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE


def test_free_shipping_at_threshold():
    fee = calculate_shipping(FREE_SHIPPING_THRESHOLD)
    assert fee == 0


def test_free_shipping_above_threshold():
    fee = calculate_shipping(FREE_SHIPPING_THRESHOLD + 1)
    assert fee == 0


def test_paid_shipping_below_threshold():
    fee = calculate_shipping(FREE_SHIPPING_THRESHOLD - 1)
    assert fee == SHIPPING_FEE


def test_paid_shipping_at_zero():
    fee = calculate_shipping(0)
    assert fee == SHIPPING_FEE


def test_total_with_free_shipping():
    subtotal = 600_000
    fee, total = calculate_total(subtotal)
    assert fee == 0
    assert total == 600_000


def test_total_with_paid_shipping():
    subtotal = 190_000
    fee, total = calculate_total(subtotal)
    assert fee == 30_000
    assert total == 220_000


def test_exact_threshold_is_free():
    assert calculate_shipping(500_000) == 0


def test_one_below_threshold_is_paid():
    assert calculate_shipping(499_999) == 30_000
