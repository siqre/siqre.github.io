from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

load_dotenv()

app = FastAPI(title="SIQRE API", version="1.0.0")

origins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "https://siqre.dev",
    "https://<ваш-ник>.github.io",  # Замените на ваш реальный домен GitHub Pages
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ЯВНЫЙ ENDPOINT ДЛЯ HEALTH CHECK
@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": "1.0.0"}

@app.get("/")
async def root():
    return {"message": "SIQRE API is running", "version": "1.0.0"}

# Подключение роутеров
try:
    from app.api import bot
    app.include_router(bot.router, prefix="/api")
except ImportError as e:
    print(f"⚠️ Bot router not found: {e}")

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)