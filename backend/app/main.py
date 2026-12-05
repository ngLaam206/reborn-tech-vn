from pathlib import Path
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from .database import init_db
from .routers import products, orders


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Take Ownership API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve seed images
IMAGES_DIR = Path(__file__).parent.parent.parent / "seed" / "images"
app.mount("/images", StaticFiles(directory=str(IMAGES_DIR)), name="images")

app.include_router(products.router, prefix="/api")
app.include_router(orders.router, prefix="/api")


@app.get("/api/health")
def health():
    return {"status": "ok"}
