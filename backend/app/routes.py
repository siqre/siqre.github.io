"""API v1: health, site-config, leads."""
import logging

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from .config import get_settings
from .database import SessionFactory, get_session
from .models import Lead
from .presets import load_config
from .schemas import HealthResponse, LeadCreate, LeadResponse, SiteConfig
from .security import SlidingWindowLimiter, client_key, hash_ip
from .telegram import notify_lead

logger = logging.getLogger("siqre.api")
router = APIRouter(prefix="/api/v1")
leads_limiter = SlidingWindowLimiter(times=5, window_seconds=60.0, scope="leads")
ACCEPT_MESSAGE = "Заявка принята! Ответим в течение 24 часов."


@router.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    settings = get_settings()
    database_status = "ok"
    try:
        async with SessionFactory() as session:
            await session.execute(text("SELECT 1"))
    except SQLAlchemyError:
        database_status = "error"
    return HealthResponse(status="ok", version=settings.app_version, database=database_status)


@router.get("/site-config", response_model=SiteConfig)
async def site_config() -> SiteConfig:
    """Весь контент сайта одним ответом."""
    return load_config()


@router.post(
    "/leads",
    response_model=LeadResponse,
    status_code=201,
    dependencies=[Depends(leads_limiter)],
)
async def create_lead(
    payload: LeadCreate,
    request: Request,
    background_tasks: BackgroundTasks,
    session: AsyncSession = Depends(get_session),
) -> LeadResponse:
    if payload.website.strip():
        logger.info("Honeypot сработал, заявка отклонена молча")
        return LeadResponse(id=0, message=ACCEPT_MESSAGE)

    lead = Lead(
        name=payload.name,
        email=str(payload.email),
        message=payload.message,
        company=payload.company or None,
        budget=payload.budget or None,
        ip_hash=hash_ip(client_key(request)),
        user_agent=request.headers.get("user-agent", "")[:200],
    )
    try:
        session.add(lead)
        await session.commit()
        await session.refresh(lead)
    except SQLAlchemyError as error:
        await session.rollback()
        logger.error("Ошибка сохранения заявки: %s", error)
        raise HTTPException(
            status_code=503,
            detail="Хранилище временно недоступно. Попробуйте позже или напишите напрямую.",
        ) from error

    background_tasks.add_task(notify_lead, payload, lead.id)
    return LeadResponse(id=lead.id, message=ACCEPT_MESSAGE)