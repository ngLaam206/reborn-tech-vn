from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from .database import init_db
from .routers import products, orders

app = FastAPI(title="Take Ownership API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve seed images
IMAGES_PATH = Path(__file__).parent.parent / "seed" / "images"
app.mount("/images", StaticFiles(directory=str(IMAGES_PATH)), name="images")

app.include_router(products.router)
app.include_router(orders.router)


@app.on_event("startup")
def startup():
    init_db()


@app.get("/api/health")
def health():
    return {"status": "ok"}
