import type { ReactNode } from 'react';

export type PreviewKind =
  | 'saas' | 'estate' | 'fitness' | 'cyber' | 'editorial' | 'luxury' | 'food' | 'bot' | 'botshop';

interface SitePreviewProps {
  kind: PreviewKind;
  className?: string;
}

function Chrome({ url, children, light = false }: { url: string; children: ReactNode; light?: boolean }): JSX.Element {
  return (
    <div className={`preview-sheen flex h-full w-full flex-col overflow-hidden rounded-xl border ${light ? 'border-black/10 bg-[#f2eee7]' : 'border-white/10 bg-bg-primary'}`}>
      <div className={`flex items-center gap-2 border-b px-3 py-1.5 ${light ? 'border-black/10 bg-white/60' : 'border-white/5 bg-bg-secondary/80'}`}>
        <span className="flex gap-1" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-accent/70" />
          <span className={`h-1.5 w-1.5 rounded-full ${light ? 'bg-black/20' : 'bg-white/20'}`} />
          <span className={`h-1.5 w-1.5 rounded-full ${light ? 'bg-black/20' : 'bg-white/20'}`} />
        </span>
        <span className={`flex-1 truncate rounded-full px-2 py-0.5 text-[8px] ${light ? 'bg-black/5 text-black/50' : 'bg-white/5 text-ink-faint'}`}>{url}</span>
      </div>
      <div className="relative flex-1 overflow-hidden">{children}</div>
    </div>
  );
}

function Pill({ children, ghost = false }: { children: ReactNode; ghost?: boolean }): JSX.Element {
  return (
    <span className={`rounded-full px-2.5 py-1 text-[8px] font-bold ${ghost ? 'border border-accent/40 text-ink' : 'btn-gradient text-white shadow-glow-sm'}`}>
      {children}
    </span>
  );
}

function Spark({ id }: { id: string }): JSX.Element {
  return (
    <svg viewBox="0 0 100 32" className="w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`sp-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#E879F9" />
        </linearGradient>
      </defs>
      <path d="M0 28 L18 24 L36 26 L54 14 L72 17 L100 4" fill="none" strokeWidth="2" stroke={`url(#sp-${id})`} />
    </svg>
  );
}

function TgHeader({ name, sub }: { name: string; sub: string }): JSX.Element {
  return (
    <div className="flex items-center gap-2 border-b border-white/5 px-3 py-2">
      <span className="btn-gradient grid h-7 w-7 shrink-0 place-items-center rounded-full text-[9px] font-black text-white">S</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[9px] font-bold text-ink">{name}</span>
        <span className="block text-[7px] font-semibold text-accent-soft">{sub}</span>
      </span>
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" aria-hidden="true" />
    </div>
  );
}

function Body({ kind }: { kind: PreviewKind }): JSX.Element {
  switch (kind) {
    case 'bot':
      return (
        <div className="preview-bot flex h-full flex-col">
          <TgHeader name="SIRIUS Assist" sub="bot · онлайн" />
          <div className="flex flex-1 flex-col gap-1.5 p-3">
            <span className="max-w-[80%] rounded-xl rounded-bl-sm bg-[#182533] px-2.5 py-1.5 text-[8px] text-slate-200">Здравствуйте! Выберите услугу 👇</span>
            <span className="ml-auto max-w-[80%] rounded-xl rounded-br-sm bg-[#2b5278] px-2.5 py-1.5 text-[8px] text-white">Стрижка, завтра вечером</span>
            <span className="max-w-[85%] rounded-xl rounded-bl-sm bg-[#182533] px-2.5 py-1.5 text-[8px] text-slate-200">
              Есть слоты 18:00 и 20:30. Оплатить можно прямо здесь ✓
            </span>
            <span className="mt-auto grid grid-cols-2 gap-1.5">
              <span className="rounded-lg border border-accent/40 px-2 py-1 text-center text-[8px] font-bold text-accent-soft">🕕 18:00</span>
              <span className="rounded-lg border border-accent/40 px-2 py-1 text-center text-[8px] font-bold text-accent-soft">🕣 20:30</span>
            </span>
          </div>
          <div className="flex items-center gap-2 border-t border-white/5 px-3 py-2">
            <span className="flex-1 rounded-full bg-white/5 px-2 py-1 text-[8px] text-slate-400">Сообщение…</span>
            <span className="grid h-6 w-6 place-items-center rounded-full bg-accent text-[8px] text-white">➤</span>
          </div>
        </div>
      );
    case 'botshop':
      return (
        <div className="preview-bot flex h-full flex-col">
          <TgHeader name="NOIR DROP Store" sub="bot · магазин" />
          <div className="grid flex-1 grid-cols-2 gap-1.5 p-3">
            {['AIR-01', 'AIR-02', 'AIR-03', 'AIR-04'].map((sku, i) => (
              <span key={sku} className="relative overflow-hidden rounded-lg border border-white/10 bg-bg-secondary p-1.5">
                <span className={`block h-8 rounded-md ${i % 2 ? 'bg-accent/30' : 'bg-accent/50'}`} />
                <span className="mt-1 block text-[7px] font-bold text-ink">{sku}</span>
                <span className="block text-[7px] font-bold text-accent-soft">12 900 ₽</span>
              </span>
            ))}
          </div>
          <div className="flex items-center justify-between border-t border-white/5 px-3 py-2">
            <span className="text-[8px] font-bold text-ink">Корзина · 2 товара</span>
            <span className="btn-gradient rounded-full px-2.5 py-1 text-[8px] font-bold text-white">Checkout</span>
          </div>
        </div>
      );
    case 'food':
      return (
        <div className="preview-food flex h-full flex-col p-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black tracking-widest text-orange-200">GASTRO</span>
            <span className="rounded-full bg-orange-500/20 px-2 py-0.5 text-[7px] font-bold text-orange-300">30 мин · рядом</span>
          </div>
          <div className="mt-2 flex flex-1 gap-2">
            <div className="flex-1">
              <p className="text-[12px] font-extrabold leading-tight text-orange-50">Том-ям, который <span className="text-orange-400">согревает</span></p>
              <p className="mt-1 text-[8px] text-orange-200/70">Свежие морепродукты, кокос, чили. Готовим 12 минут.</p>
              <span className="mt-2 inline-block rounded-full bg-orange-500 px-2.5 py-1 text-[8px] font-bold text-white">В корзину · 540 ₽</span>
            </div>
            <div className="relative h-16 w-16 shrink-0 rounded-full bg-gradient-to-br from-orange-400/70 to-red-600/70">
              <span className="absolute inset-2 rounded-full bg-gradient-to-br from-orange-200/60 to-transparent" />
            </div>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
            <span className="viz-bar block h-full w-2/3 !rounded-full" style={{ animationDuration: '2.4s' }} />
          </div>
          <p className="mt-1 text-[7px] font-semibold text-orange-200/70">Курьер Андрей · 12 минут до вас</p>
        </div>
      );
    case 'saas':
      return (
        <div className="mesh-vivid flex h-full flex-col p-3">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold tracking-widest text-ink">NEBULA</span>
            <span className="flex gap-2 text-[7px] uppercase tracking-widest text-ink-faint"><span>Продукт</span><span>Цены</span><span>Войти</span></span>
          </div>
          <div className="mt-3 flex flex-1 items-center gap-3">
            <div className="flex-1">
              <p className="text-[13px] font-extrabold leading-tight text-ink">Данные, которые <span className="shimmer-text">работают</span></p>
              <p className="mt-1 text-[8px] text-ink-muted">Аналитика в реальном времени для вашей команды.</p>
              <div className="mt-2 flex gap-1.5"><Pill>Начать триал</Pill><Pill ghost>Демо</Pill></div>
            </div>
            <div className="panel w-24 shrink-0 rounded-lg p-2">
              <p className="text-[7px] uppercase tracking-widest text-ink-faint">MRR</p>
              <p className="text-[12px] font-extrabold text-accent-soft">+46%</p>
              <Spark id="saas" />
            </div>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {['Дашборды', 'Алерты', 'API'].map((t) => (
              <span key={t} className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[7px] text-ink-muted">{t}</span>
            ))}
          </div>
        </div>
      );
    case 'estate':
      return (
        <div className="flex h-full flex-col bg-bg-primary p-3">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold tracking-widest text-ink">ATLAS</span>
            <Pill ghost>Квартиры</Pill>
          </div>
          <div className="relative mt-2 flex-1 overflow-hidden rounded-lg">
            <div className="mesh-vivid absolute inset-0" />
            <div className="absolute bottom-2 left-2 right-2 flex items-end justify-between">
              <div>
                <p className="text-[12px] font-extrabold text-ink">Квартал у реки</p>
                <p className="text-[8px] text-ink-muted">от 12.4 млн ₽ · сдача 2027</p>
              </div>
              <Pill>Шахматка</Pill>
            </div>
          </div>
          <div className="mt-2 flex gap-1.5">
            {['1к', '2к', '3к', 'Пентхаус'].map((t) => (
              <span key={t} className="rounded-md border border-accent/30 px-2 py-0.5 text-[7px] text-accent-soft">{t}</span>
            ))}
          </div>
        </div>
      );
    case 'fitness':
      return (
        <div className="mesh-vivid flex h-full flex-col p-3">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold tracking-widest text-ink">PULSE</span>
            <span className="text-[7px] uppercase tracking-widest text-ink-faint">Тренировки · Питание</span>
          </div>
          <p className="mt-3 text-[14px] font-extrabold leading-tight text-ink">Твой ритм. <span className="shimmer-text">Твой результат.</span></p>
          <div className="mt-2 flex flex-1 items-end gap-1.5" aria-hidden="true">
            {[35, 55, 42, 70, 60, 88, 76].map((h, i) => (
              <span key={i} className="viz-bar flex-1" style={{ height: `${h}%`, animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[8px] text-ink-muted">CVR 5.1% · отказы −27%</span>
            <Pill>Начать</Pill>
          </div>
        </div>
      );
    case 'cyber':
      return (
        <div className="preview-cyber relative flex h-full flex-col p-3">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold tracking-[0.3em] text-accent-soft">HUD.SYS</span>
            <span className="flex items-center gap-1 text-[7px] font-bold text-accent">
              <span className="h-1 w-1 animate-pulse rounded-full bg-accent" />
              LIVE FEED
            </span>
          </div>
          <div className="mt-2 flex flex-1 items-end gap-1" aria-hidden="true">
            {[42, 68, 35, 80, 55, 92, 61, 74, 48, 86].map((h, i) => (
              <span key={i} className={`flex-1 rounded-sm ${i % 3 === 1 ? 'bg-accent/80' : 'bg-accent/30'}`} style={{ height: `${h}%` }} />
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-accent/25 pt-1.5">
            <span className="text-[8px] font-bold tabular-nums text-ink">1 204 соб/сек</span>
            <span className="text-[8px] font-bold tabular-nums text-accent-soft">LAT 12ms</span>
          </div>
        </div>
      );
    case 'editorial':
      return (
        <div className="preview-editorial flex h-full flex-col p-4">
          <div className="flex items-baseline justify-between border-b border-black/20 pb-1">
            <span className="font-serif text-[11px] font-bold tracking-[0.2em]">THE MONOCLE</span>
            <span className="text-[7px] uppercase tracking-widest text-black/50">Issue 42 · SS26</span>
          </div>
          <p className="mt-3 font-serif text-[16px] font-bold leading-snug text-black/85">
            <span className="float-left mr-1 font-serif text-[26px] leading-none text-[#c40024]">Т</span>
            ипографика, которая дышит: печатная сетка вернулась в веб
          </p>
          <div className="mt-2 grid flex-1 grid-cols-2 gap-3">
            <p className="text-[7px] leading-relaxed text-black/60">Длинные колонки, воздушные поля и ритм кеглей. Читатель остаётся на девять минут.</p>
            <p className="text-[7px] leading-relaxed text-black/60">Редакция из двенадцати человек публикует материалы без разработчика.</p>
          </div>
          <div className="flex items-center justify-between border-t border-black/20 pt-1">
            <span className="text-[7px] uppercase tracking-widest text-black/50">9 min read</span>
            <span className="rounded-full bg-[#c40024] px-2 py-0.5 text-[7px] font-bold text-white">Подписаться</span>
          </div>
        </div>
      );
    case 'luxury':
      return (
        <div className="preview-luxury flex h-full flex-col items-center justify-center p-4 text-center">
          <span className="text-[7px] uppercase tracking-[0.5em] text-[#d8b26e]/80">Manufaktur</span>
          <span className="mt-2 font-serif text-[20px] tracking-[0.3em] text-[#e8d5ae]">AURUM</span>
          <span className="my-3 block h-px w-16 bg-[#d8b26e]/50" aria-hidden="true" />
          <div className="relative h-14 w-14" aria-hidden="true">
            <span className="absolute inset-0 rounded-full border border-[#d8b26e]/60" />
            <span className="absolute inset-2 rounded-full border border-[#d8b26e]/30" />
            <span className="absolute left-1/2 top-1/2 h-4 w-px -translate-x-1/2 -translate-y-full bg-[#e8d5ae]" />
          </div>
          <p className="mt-3 text-[7px] uppercase tracking-[0.3em] text-[#d8b26e]/70">Calibre 3120 · 41 mm</p>
          <span className="mt-2 rounded-full border border-[#d8b26e]/50 px-3 py-1 text-[7px] font-bold uppercase tracking-widest text-[#e8d5ae]">Private view</span>
        </div>
      );
  }
}

const URLS: Record<PreviewKind, string> = {
  saas: 'nebula.app',
  estate: 'atlas-dev.ru',
  fitness: 'pulse.fit',
  cyber: 'quant.terminal',
  editorial: 'monocle.press',
  luxury: 'aurum.house',
  food: 'gastro.delivery',
  bot: 't.me/sirius_assist',
  botshop: 't.me/noir_drop_store',
};

/** Мини-превью работы: живой макет в фирменном стиле, без внешних картинок. */
export function SitePreview({ kind, className }: SitePreviewProps): JSX.Element {
  return (
    <div className={className} aria-hidden="true">
      <Chrome url={URLS[kind]} light={kind === 'editorial'}>
        <Body kind={kind} />
      </Chrome>
    </div>
  );
}