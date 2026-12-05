"""Shipping and stock rules — single source of truth."""

FREE_SHIPPING_THRESHOLD = 500_000  # VND
SHIPPING_FEE = 30_000  # VND


def calculate_shipping(subtotal: int) -> int:
    """Return shipping fee for a given subtotal (VND)."""
    return 0 if subtotal >= FREE_SHIPPING_THRESHOLD else SHIPPING_FEE


def calculate_total(subtotal: int) -> tuple[int, int]:
    """Return (shipping_fee, total) for a given subtotal."""
    fee = calculate_shipping(subtotal)
    return fee, subtotal + fee
