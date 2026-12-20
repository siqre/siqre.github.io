from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import os
import httpx

router = APIRouter()

API_KEY = os.getenv("BOT_API_KEY", "")
API_URL = os.getenv("BOT_API_URL", "https://api.proxyapi.ru/openai/v1/chat/completions")

SYSTEM_PROMPT = """Ты — бот-ассистент siqre. Отвечай кратко (1-2 предложения). 
Если спрашивают цену/сроки — давай примерные цифры из конфига. 
Всегда предлагай написать в Telegram @siqre для деталей."""

class BotRequest(BaseModel):
    message: str
    history: list[dict] = []

# Локальные ответы на случай, если API недоступен или кончились деньги
LOCAL_ANSWERS = {
    "цена": "Цена договорная. Лендинг от 180к, сайт от 320к. Напишите для точного расчета.",
    "сроки": "Лендинг 2-3 недели, сайт 3-5 недель. Дедлайн фиксируем в договоре.",
    "бот": "Да, делаю ботов: запись, магазины, CRM. Примеры есть в кейсах.",
    "бриф": "Заполните форму ниже или напишите в Telegram @siqre.",
}

@router.post("/bot/message")
async def bot_message(data: BotRequest):
    # 1. Пробуем отправить в AI
    if API_KEY:
        try:
            async with httpx.AsyncClient(timeout=5) as client:
                response = await client.post(
                    API_URL,
                    headers={"Authorization": f"Bearer {API_KEY}"},
                    json={
                        "model": "gpt-3.5-turbo",
                        "messages": [
                            {"role": "system", "content": SYSTEM_PROMPT},
                            {"role": "user", "content": data.message}
                        ],
                        "max_tokens": 100
                    }
                )
                if response.status_code == 200:
                    return {"reply": response.json()["choices"][0]["message"]["content"]}
        except Exception:
            pass # Падаем в fallback

    # 2. Fallback: ищем ключевые слова
    msg_lower = data.message.lower()
    for key, answer in LOCAL_ANSWERS.items():
        if key in msg_lower:
            return {"reply": answer}
            
    # 3. Дефолтный ответ
    return {"reply": "Я пока учусь отвечать на всё 😅 Но я точно знаю про цены и сроки. Напишите мне в Telegram @siqre — там я человек и отвечу быстро!"}