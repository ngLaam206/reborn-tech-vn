from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
from sqlalchemy import select
import uuid
import datetime
from ..database import get_engine
from ..models import orders, order_lines, products

router = APIRouter(prefix="/api/orders", tags=["orders"])

SHIPPING_THRESHOLD = 500_000
SHIPPING_FEE = 30_000


class OrderLineIn(BaseModel):
    product_id: str
    quantity: int


class OrderIn(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    lines: List[OrderLineIn]


def row_to_dict(row):
    return dict(row._mapping)


@router.get("")
def list_orders():
    with get_engine().connect() as conn:
        rows = conn.execute(select(orders).order_by(orders.c.created_at.desc())).fetchall()
        result = []
        for o in rows:
            od = row_to_dict(o)
            lines = conn.execute(
                select(order_lines).where(order_lines.c.order_id == od["id"])
            ).fetchall()
            od["lines"] = [row_to_dict(l) for l in lines]
            result.append(od)
        return result


@router.get("/{order_id}")
def get_order(order_id: str):
    with get_engine().connect() as conn:
        row = conn.execute(select(orders).where(orders.c.id == order_id)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Order not found")
        od = row_to_dict(row)
        lines = conn.execute(
            select(order_lines).where(order_lines.c.order_id == order_id)
        ).fetchall()
        od["lines"] = [row_to_dict(l) for l in lines]
        return od


@router.post("")
def create_order(data: OrderIn):
    with get_engine().connect() as conn:
        subtotal = 0
        validated_lines = []
        for line in data.lines:
            product = conn.execute(
                select(products).where(products.c.id == line.product_id)
            ).fetchone()
            if not product:
                raise HTTPException(status_code=404, detail=f"Product {line.product_id} not found")
            if product.stock < line.quantity:
                raise HTTPException(
                    status_code=400,
                    detail=f"Not enough stock for {product.name}"
                )
            subtotal += product.price * line.quantity
            validated_lines.append((product, line.quantity))

        shipping = 0 if subtotal >= SHIPPING_THRESHOLD else SHIPPING_FEE
        total = subtotal + shipping
        order_id = "ORD-" + uuid.uuid4().hex[:8].upper()
        created_at = datetime.datetime.now().isoformat()

        conn.execute(orders.insert().values(
            id=order_id,
            customer_name=data.customer_name,
            customer_phone=data.customer_phone,
            customer_email=data.customer_email,
            customer_address=data.customer_address,
            subtotal=subtotal,
            shipping=shipping,
            total=total,
            status="New",
            created_at=created_at,
        ))

        for product, qty in validated_lines:
            conn.execute(order_lines.insert().values(
                order_id=order_id,
                product_id=product.id,
                product_name=product.name,
                quantity=qty,
                unit_price=product.price,
            ))
            conn.execute(
                products.update()
                .where(products.c.id == product.id)
                .values(stock=product.stock - qty)
            )

        conn.commit()
        return {"id": order_id, "total": total, "shipping": shipping, "subtotal": subtotal}
