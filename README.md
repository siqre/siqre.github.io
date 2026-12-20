# 🩸 siqre — White-Label Showreel Engine

Флагманский сайт-витрина уровня Awwwards и одновременно белый шаблон для любого клиента.
Разработчик: **siqre**. Стек: **Python 3.12 (FastAPI)** × **TypeScript strict (React 18 + Vite)**.

## Возможности
- Палитра Black & Indigo: `#04030A` / `#070B1A`, акценты индиго→фиолет→маджента.
- Единый плотный Inter (600–900) для всего: текст, кнопки, заголовки.
- Canvas-фон «энергетические нити» на всю страницу (DPR ≤ 1.5, пауза вне вкладки).
- FLIP-прелоадер: надпись siqre перелетает в заголовок Hero без дублей.
- Двойная бегущая строка SIQRE ◆ с реакцией на скролл и ховер.
- Сравнение «до/после» с пружинным разделителем и привет-анимацией 50→62→50.
- Форма: капсулы задач со скользящей подсветкой, Telegram-или-Email, морфинг копирования.
- Бот 24/7 (демо): typing-индикатор, быстрые ответы, эскалация.
- White-label: 3 пресета переключаются в Demo-панели, контент живёт в `shared/config.json`.
- Безопасность: rate-limit, honeypot, санитизация, солёный хеш IP, CSP, non-root Docker.

## Запуск (два терминала)
### Бэкенд
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item ..\.env.example .env
python -m uvicorn app.main:app --reload --port 8000