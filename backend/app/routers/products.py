from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy import select, insert, update, delete
from sqlalchemy.engine import Engine
from pydantic import BaseModel
from typing import Optional
from ..models import products
from ..database import engine

router = APIRouter(prefix="/products", tags=["products"])


def get_engine() -> Engine:
    return engine


class ProductCreate(BaseModel):
    id: Optional[str] = None
    name: str
    category: str
    grade: str
    battery: Optional[int] = None
    price: int
    stock: int
    image: Optional[str] = None
    description: Optional[str] = None


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    grade: Optional[str] = None
    battery: Optional[int] = None
    price: Optional[int] = None
    stock: Optional[int] = None
    image: Optional[str] = None
    description: Optional[str] = None


def row_to_dict(row):
    return dict(row._mapping)


@router.get("")
def list_products(eng: Engine = Depends(get_engine)):
    with eng.connect() as conn:
        rows = conn.execute(select(products)).fetchall()
    return [row_to_dict(r) for r in rows]


@router.get("/{product_id}")
def get_product(product_id: str, eng: Engine = Depends(get_engine)):
    with eng.connect() as conn:
        row = conn.execute(
            select(products).where(products.c.id == product_id)
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return row_to_dict(row)


@router.post("", status_code=201)
def create_product(data: ProductCreate, eng: Engine = Depends(get_engine)):
    import uuid
    product_id = data.id or str(uuid.uuid4())[:8]
    with eng.connect() as conn:
        existing = conn.execute(
            select(products).where(products.c.id == product_id)
        ).fetchone()
        if existing:
            raise HTTPException(status_code=409, detail="ID already exists")
        conn.execute(insert(products).values(
            id=product_id,
            name=data.name,
            category=data.category,
            grade=data.grade,
            battery=data.battery,
            price=data.price,
            stock=data.stock,
            image=data.image,
            description=data.description,
        ))
        conn.commit()
        row = conn.execute(
            select(products).where(products.c.id == product_id)
        ).fetchone()
    return row_to_dict(row)


@router.put("/{product_id}")
def update_product(product_id: str, data: ProductUpdate, eng: Engine = Depends(get_engine)):
    with eng.connect() as conn:
        row = conn.execute(
            select(products).where(products.c.id == product_id)
        ).fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail="Product not found")
        updates = {k: v for k, v in data.model_dump().items() if v is not None}
        if updates:
            conn.execute(
                update(products).where(products.c.id == product_id).values(**updates)
            )
            conn.commit()
        row = conn.execute(
            select(products).where(products.c.id == product_id)
        ).fetchone()
    return row_to_dict(row)


@router.delete("/{product_id}", status_code=204)
def delete_product(product_id: str, eng: Engine = Depends(get_engine)):
    with eng.connect() as conn:
        row = conn.execute(
            select(products).where(products.c.id == product_id)
        ).fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail="Product not found")
        conn.execute(delete(products).where(products.c.id == product_id))
        conn.commit()
