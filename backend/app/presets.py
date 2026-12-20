"""Загрузка и строгая валидация единого контент-файла shared/config.json."""
import json
from functools import lru_cache
from pathlib import Path

from .config import get_settings
from .schemas import ConfigFile, SiteConfig


def _resolve_path() -> Path:
    settings = get_settings()
    candidate = Path(settings.presets_path)
    if not candidate.is_absolute():
        backend_root = Path(__file__).resolve().parents[1]
        candidate = (backend_root / candidate).resolve()
    return candidate


@lru_cache(maxsize=1)
def load_config() -> SiteConfig:
    """Читается один раз за жизнь процесса; невалидный JSON — фатальная ошибка старта."""
    path = _resolve_path()
    with path.open("r", encoding="utf-8") as file:
        raw: object = json.load(file)
    return ConfigFile.model_validate(raw).config