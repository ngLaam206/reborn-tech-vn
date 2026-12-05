import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy import select, insert, update
from sqlalchemy.engine import Engine
from pydantic import BaseModel
from typing import List, Optional
from ..models import products, orders, order_lines
from ..database import engine
from ..rules import calculate_total

router = APIRouter(prefix="/orders", tags=["orders"])


def get_engine() -> Engine:
    return engine


class OrderLineIn(BaseModel):
    product_id: str
    quantity: int


class OrderCreate(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    lines: List[OrderLineIn]


def row_to_dict(row):
    return dict(row._mapping)


@router.get("")
def list_orders(eng: Engine = Depends(get_engine)):
    with eng.connect() as conn:
        order_rows = conn.execute(
            select(orders).order_by(orders.c.created_at.desc())
        ).fetchall()
        result = []
        for o in order_rows:
            od = row_to_dict(o)
            if isinstance(od.get("created_at"), datetime):
                od["created_at"] = od["created_at"].isoformat()
            lines = conn.execute(
                select(order_lines).where(order_lines.c.order_id == od["id"])
            ).fetchall()
            od["lines"] = [row_to_dict(l) for l in lines]
            result.append(od)
    return result


@router.get("/{order_id}")
def get_order(order_id: int, eng: Engine = Depends(get_engine)):
    with eng.connect() as conn:
        o = conn.execute(
            select(orders).where(orders.c.id == order_id)
        ).fetchone()
        if o is None:
            raise HTTPException(status_code=404, detail="Order not found")
        od = row_to_dict(o)
        if isinstance(od.get("created_at"), datetime):
            od["created_at"] = od["created_at"].isoformat()
        lines = conn.execute(
            select(order_lines).where(order_lines.c.order_id == od["id"])
        ).fetchall()
        od["lines"] = [row_to_dict(l) for l in lines]
    return od


@router.post("", status_code=201)
def create_order(data: OrderCreate, eng: Engine = Depends(get_engine)):
    with eng.connect() as conn:
        # Validate stock and compute subtotal
        subtotal = 0
        line_details = []
        for line in data.lines:
            prod = conn.execute(
                select(products).where(products.c.id == line.product_id)
            ).fetchone()
            if prod is None:
                raise HTTPException(status_code=404, detail=f"Product {line.product_id} not found")
            pd = row_to_dict(prod)
            if pd["stock"] < line.quantity:
                raise HTTPException(
                    status_code=400,
                    detail=f"Not enough stock for {pd['name']} (available: {pd['stock']})"
                )
            subtotal += pd["price"] * line.quantity
            line_details.append({
                "product_id": line.product_id,
                "product_name": pd["name"],
                "quantity": line.quantity,
                "unit_price": pd["price"],
            })

        shipping_fee, total = calculate_total(subtotal)
        code = "ORD-" + uuid.uuid4().hex[:8].upper()
        now = datetime.now(timezone.utc)

        result = conn.execute(insert(orders).values(
            code=code,
            customer_name=data.customer_name,
            customer_phone=data.customer_phone,
            customer_email=data.customer_email,
            customer_address=data.customer_address,
            subtotal=subtotal,
            shipping_fee=shipping_fee,
            total=total,
            status="New",
            created_at=now,
        ))
        order_id = result.inserted_primary_key[0]

        # Insert lines and decrement stock
        for ld in line_details:
            conn.execute(insert(order_lines).values(order_id=order_id, **ld))
            conn.execute(
                update(products)
                .where(products.c.id == ld["product_id"])
                .values(stock=products.c.stock - ld["quantity"])
            )

        conn.commit()

        o = conn.execute(select(orders).where(orders.c.id == order_id)).fetchone()
        od = row_to_dict(o)
        if isinstance(od.get("created_at"), datetime):
            od["created_at"] = od["created_at"].isoformat()
        lines_rows = conn.execute(
            select(order_lines).where(order_lines.c.order_id == order_id)
        ).fetchall()
        od["lines"] = [row_to_dict(l) for l in lines_rows]
    return od


@router.patch("/{order_id}/status")
def update_order_status(order_id: int, payload: dict, eng: Engine = Depends(get_engine)):
    new_status = payload.get("status")
    valid = {"New", "Shipping", "Completed", "Cancelled"}
    if new_status not in valid:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of {valid}")

    with eng.connect() as conn:
        o = conn.execute(select(orders).where(orders.c.id == order_id)).fetchone()
        if o is None:
            raise HTTPException(status_code=404, detail="Order not found")
        old_status = o._mapping["status"]

        conn.execute(
            update(orders).where(orders.c.id == order_id).values(status=new_status)
        )

        # Restore stock if cancelling a non-cancelled order
        if new_status == "Cancelled" and old_status != "Cancelled":
            lines = conn.execute(
                select(order_lines).where(order_lines.c.order_id == order_id)
            ).fetchall()
            for line in lines:
                ld = row_to_dict(line)
                conn.execute(
                    update(products)
                    .where(products.c.id == ld["product_id"])
                    .values(stock=products.c.stock + ld["quantity"])
                )

        conn.commit()
        o = conn.execute(select(orders).where(orders.c.id == order_id)).fetchone()
        od = row_to_dict(o)
        if isinstance(od.get("created_at"), datetime):
            od["created_at"] = od["created_at"].isoformat()
        lines_rows = conn.execute(
            select(order_lines).where(order_lines.c.order_id == order_id)
        ).fetchall()
        od["lines"] = [row_to_dict(l) for l in lines_rows]
    return od
