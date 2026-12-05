from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from sqlalchemy import select
from ..database import get_engine
from ..models import products

router = APIRouter(prefix="/api/products", tags=["products"])


class ProductIn(BaseModel):
    name: str
    category: str
    grade: str
    battery: Optional[int] = None
    price: int
    stock: int
    image: Optional[str] = None
    description: Optional[str] = None


def row_to_dict(row):
    return dict(row._mapping)


@router.get("")
def list_products():
    with get_engine().connect() as conn:
        rows = conn.execute(select(products)).fetchall()
        return [row_to_dict(r) for r in rows]


@router.get("/{product_id}")
def get_product(product_id: str):
    with get_engine().connect() as conn:
        row = conn.execute(select(products).where(products.c.id == product_id)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Product not found")
        return row_to_dict(row)


@router.post("")
def create_product(data: ProductIn):
    import uuid
    new_id = "p" + uuid.uuid4().hex[:8]
    with get_engine().connect() as conn:
        conn.execute(products.insert().values(id=new_id, **data.model_dump()))
        conn.commit()
    return {"id": new_id, **data.model_dump()}


@router.put("/{product_id}")
def update_product(product_id: str, data: ProductIn):
    with get_engine().connect() as conn:
        row = conn.execute(select(products).where(products.c.id == product_id)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Product not found")
        conn.execute(products.update().where(products.c.id == product_id).values(**data.model_dump()))
        conn.commit()
    return {"id": product_id, **data.model_dump()}
