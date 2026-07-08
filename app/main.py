from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from . import config
from .knowledge import stats
from .routes import chat, ocr, hospitals, felt

app = FastAPI(title="大单智能桌宠 · AI 后端", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.ALLOW_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router)
app.include_router(ocr.router)
app.include_router(hospitals.router)
app.include_router(felt.router)


@app.get("/health")
async def health():
    return {"ok": True, "gateway": config.GW_BASE, "knowledge": stats(),
            "models": {"chat": config.MODEL_CHAT, "vision": config.MODEL_VISION,
                       "image": config.MODEL_IMAGE}}


@app.get("/api/config")
async def client_config():
    return {"jd_buy_url": config.JD_BUY_URL}
