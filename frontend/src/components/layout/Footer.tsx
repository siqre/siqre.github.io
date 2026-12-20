import { ArrowUp, ArrowUpRight, Mail, MapPin, MessageCircle, Phone, Send, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Reveal } from '../fx/Reveal';
import { formatPhone } from '../../lib/format';
import { useConfig } from '../../state/ConfigContext';
import { useScroll } from '../../state/ScrollContext';

const RING_R = 24;
const RING_C = 2 * Math.PI * RING_R;

const PRIVACY_TEXT = `Пользовательское соглашение и Политика обработки персональных данных

1. Общие положения
Настоящее Соглашение регулирует отношения между пользователем сайта siqre.dev (далее — «Сайт») и физическим лицом, осуществляющим деятельность в качестве самозанятого / индивидуального предпринимателя и являющимся автором и владельцем Сайта (далее — «Исполнитель», «Оператор»). Сайт адресован пользователям на территории Российской Федерации и регулируется законодательством РФ.
Используя Сайт и/или отправляя заявку через форму обратной связи, пользователь выражает безоговорочное согласие с условиями настоящего Соглашения и Политики. Если пользователь не согласен — он обязан прекратить использование Сайта.

2. Персональные данные и их обработка
Оператор обрабатывает персональные данные в соответствии с Федеральным законом от 27.07.2006 № 152-ФЗ «О персональных данных».
Через форму заявки пользователь добровольно предоставляет: имя, контакт (email или ник в мессенджере), сведения о задаче. Эти данные обрабатываются исключительно с целью обратной связи, обсуждения и выполнения проекта.
Цели обработки: установление контакта, подготовка коммерческого предложения, заключение и исполнение договора, ответы на вопросы.
Правовое основание: согласие субъекта персональных данных (п. 1 ч. 1 ст. 6 152-ФЗ).
Обработка осуществляется на территории Российской Федерации. Данные не передаются третьим лицам, за исключением случаев, прямо предусмотренных законом, и не трансгранично не распространяются.
Срок хранения: до отзыва согласия либо до достижения цели обработки, после чего данные уничтожаются.

3. Отзыв согласия
Пользователь вправе отозвать согласие на обработку персональных данных, направив запрос на email, указанный в разделе «Контакты». После получения отзыва данные будут уничтожены в разумный срок, а обработка прекращена.

4. Cookie и локальное хранилище
Сайт использует файлы cookie и локальное хранилище браузера исключительно для технических целей: запоминание предпочтений (тема оформления, звук интерфейса, прогресс просмотра), обеспечение работоспособности и анализ работоспособности. Не используется для таргетированной рекламы и передачи данных третьим лицам. Пользователь может в любой момент удалить cookie и отключить их в настройках браузера.

5. Права на интеллектуальную собственность
Все элементы Сайта (дизайн, исходный код, графика, 3D-модели, тексты, логотипы) являются объектами авторского права и принадлежат Исполнителю, если не указано иное. Копирование, воспроизведение, распространение или иное использование без письменного разрешения Исполнителя запрещено (часть IV Гражданского кодекса РФ).

6. Отказ от ответственности
Материалы Сайта предоставляются «как есть». Исполнитель не гарантирует круглосуточную бесперебойную доступность Сайта. Исполнитель не несёт ответственности за убытки, возникшие в результате использования или невозможности использования Сайта, в пределах, допускаемых законодательством РФ.
Указанные на Сайте цены, сроки и примеры работ носят информационный характер и не являются публичной офертой (ст. 437 ГК РФ). Итоговые условия фиксируются в договоре.

7. Изменения
Исполнитель вправе изменять условия Соглашения без предварительного уведомления. Актуальная редакция всегда доступна на этой странице. Продолжение использования Сайта после изменений означает принятие новой редакции.

8. Применимое право и разрешение споров
Соглашение регулируется законодательством Российской Федерации. Споры разрешаются путём переговоров, а при недостижении согласия — в судебном порядке по месту нахождения Исполнителя.

Дата последнего обновления: 20 декабря 2026 г.`;

export function Footer(): JSX.Element {
  const { config } = useConfig();
  const { scrollTo } = useScroll();
  const year = new Date().getFullYear();
  const word = config.brand.name.toUpperCase();
  const [visible, setVisible] = useState(false);
  const [hoverTop, setHoverTop] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const blurRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const ringBtnRef = useRef<HTMLButtonElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 });

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setVisible(true); }, { threshold: 0.3 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const blur = blurRef.current;
    const onMove = (e: MouseEvent): void => {
      const rect = wrap.getBoundingClientRect();
      mouseRef.current.tx = (e.clientX - rect.left) / rect.width;
      mouseRef.current.ty = (e.clientY - rect.top) / rect.height;
      if (blur) blur.style.opacity = '1';
    };
    const onLeave = (): void => { if (blur) blur.style.opacity = '0'; };
    let raf = 0;
    const loop = (): void => {
      const m = mouseRef.current;
      m.x += (m.tx - m.x) * 0.02; m.y += (m.ty - m.y) * 0.02;
      if (blur) { blur.style.left = `${m.x * 100}%`; blur.style.top = `${m.y * 100}%`; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    wrap.addEventListener('mousemove', onMove);
    wrap.addEventListener('mouseleave', onLeave);
    return () => { cancelAnimationFrame(raf); wrap.removeEventListener('mousemove', onMove); wrap.removeEventListener('mouseleave', onLeave); };
  }, []);

  useEffect(() => {
    const ring = ringRef.current; const btn = ringBtnRef.current; const percent = percentRef.current;
    if (!ring || !btn) return;
    let raf = 0; let queued = false;
    const paint = (): void => {
      queued = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      ring.style.strokeDashoffset = String(RING_C * (1 - p));
      if (percent) percent.textContent = `${Math.round(p * 100)}%`;
      btn.classList.toggle('ring-full', p >= 0.99);
      ring.style.filter = p >= 0.99 ? 'drop-shadow(0 0 8px rgb(var(--accent-primary)))' : 'none';
    };
    const onScroll = (): void => { if (!queued) { queued = true; raf = requestAnimationFrame(paint); } };
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); };
  }, []);

  useEffect(() => {
    if (!privacyOpen) return;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPadding = document.body.style.paddingRight;
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = `${scrollbarWidth}px`;
    const onKey = (e: KeyboardEvent): void => { if (e.key === 'Escape') setPrivacyOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPadding;
    };
  }, [privacyOpen]);

  return (
    <footer className="relative overflow-hidden border-t border-white/5 bg-bg-secondary/50">
      <div className="footer-breath absolute inset-0 -z-10 opacity-40" aria-hidden="true" />
      <div className="relative z-10 mx-auto w-full max-w-[1600px] px-4 pb-8 pt-16 md:px-10 md:pb-10 md:pt-20">
        <div ref={wrapRef} className="relative py-6 md:py-8" role="img" aria-label={word}>
          <div ref={blurRef} aria-hidden="true" className="blur-follow pointer-events-none absolute h-48 w-48 -translate-x-1/2 -translate-y-1/2 md:h-64 md:w-64" style={{ left: '50%', top: '50%', opacity: 0 }} />
          <div className="footer-word relative z-10 flex justify-center font-display font-black">
            {word.split('').map((char, index) => (
              <span key={`${char}-${index}`} aria-hidden="true" className={`fw-letter ${visible ? 'fw-letter--visible' : ''}`} style={{ animationDelay: `${index * 0.12}s, ${index * 0.35}s` }}>{char}</span>
            ))}
          </div>
          <span className="progress-gradient mx-auto mt-4 block h-px w-2/3 shadow-glow-sm" aria-hidden="true" />
        </div>

        <p className="mt-6 text-center text-[10px] font-bold uppercase tracking-[0.3em] text-ink-faint md:mt-8 md:text-[11px]">{config.footer.note}</p>

        <div className="mt-12 grid gap-8 border-t border-white/5 pt-10 sm:grid-cols-2 md:mt-16 md:gap-10 md:pt-12 lg:grid-cols-4">
          <Reveal>
            <p className="font-display text-lg font-black shimmer-text">SIQRE</p>
            <p className="mt-3 max-w-xs text-sm font-medium leading-relaxed text-ink-muted">{config.brand.tagline}.</p>
            <span className="chip mt-4">Made by siqre · 2026</span>
          </Reveal>
          <Reveal delay={0.05}>
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-ink-faint">Навигация</p>
            <ul className="mt-4 flex flex-col gap-2.5">
              {config.nav.map((item) => (
                <li key={item.href}>
                  <button type="button" onClick={() => scrollTo(item.href)} className="footer-magnetic group relative text-sm font-medium text-ink-muted transition-colors hover:text-accent-soft">
                    <span className="absolute -left-0 bottom-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100" aria-hidden="true" />{item.label}
                  </button>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-ink-faint">Социальные сети</p>
            <ul className="mt-4 flex flex-col gap-2.5">
              {config.contacts.socials.map((social) => (
                <li key={social.label}>
                  <a href={social.url} target="_blank" rel="noreferrer noopener" className="footer-magnetic group relative inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-accent-soft">
                    <span className="absolute -left-0 bottom-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100" aria-hidden="true" />{social.label}<ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-ink-faint">Контакты</p>
            <ul className="mt-4 flex flex-col gap-3 text-sm font-medium text-ink-muted">
              <li><a href={`tel:${config.contacts.phone}`} className="inline-flex items-center gap-2 transition-colors hover:text-accent-soft"><Phone size={14} className="text-accent" aria-hidden="true" />{formatPhone(config.contacts.phone)}</a></li>
              <li><a href={`mailto:${config.contacts.email}`} className="inline-flex items-center gap-2 transition-colors hover:text-accent-soft"><Mail size={14} className="text-accent" aria-hidden="true" />{config.contacts.email}</a></li>
              <li><a href={config.contacts.telegram} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 transition-colors hover:text-accent-soft"><Send size={14} className="text-accent" aria-hidden="true" />Telegram</a></li>
              <li><a href={config.contacts.max} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 transition-colors hover:text-accent-soft"><MessageCircle size={14} className="text-accent" aria-hidden="true" />Max</a></li>
              <li className="inline-flex items-center gap-2"><MapPin size={14} className="text-accent" aria-hidden="true" />{config.contacts.location}</li>
            </ul>
          </Reveal>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-6 text-center sm:flex-row sm:text-left md:mt-14 md:gap-5 md:pt-7">
          <p className="text-xs text-ink-faint">© {year} {config.footer.legal}</p>
          <button type="button" onClick={() => setPrivacyOpen(true)} className="text-xs text-ink-faint underline-offset-4 transition-colors hover:text-accent-soft hover:underline">
            Пользовательское соглашение
          </button>
          <p className="text-xs text-ink-faint">Разработано <span className="font-bold text-accent-soft">{config.brand.developer}</span> · Python × TypeScript</p>
          <button ref={ringBtnRef} type="button" onClick={() => scrollTo(0)} onMouseEnter={() => setHoverTop(true)} onMouseLeave={() => setHoverTop(false)} className="group relative grid h-12 w-12 place-items-center rounded-full text-accent-soft transition-colors hover:text-white md:h-14 md:w-14" aria-label="Вернуться наверх">
            <svg viewBox="0 0 56 56" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="28" cy="28" r={RING_R} fill="none" stroke="rgb(255 255 255 / 0.1)" strokeWidth="2.5" />
              <circle ref={ringRef} cx="28" cy="28" r={RING_R} fill="none" stroke="rgb(var(--accent-soft))" strokeWidth="2.5" strokeLinecap="round" strokeDasharray={RING_C} strokeDashoffset={RING_C} className="transition-[stroke-width] duration-300 group-hover:[stroke-width:3.5]" />
            </svg>
            {hoverTop ? <span ref={percentRef} className="text-[11px] font-bold tabular-nums">0%</span> : <ArrowUp size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-0.5" />}
          </button>
        </div>
      </div>

      {privacyOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8" role="dialog" aria-modal="true" aria-label="Пользовательское соглашение">
          <div className="modal-scrim absolute inset-0" onClick={() => setPrivacyOpen(false)} aria-hidden="true" />
          <div className="glass relative max-h-[82vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 md:p-10">
            <button type="button" onClick={() => setPrivacyOpen(false)} className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-white/15 text-ink transition-colors hover:border-accent hover:text-accent-soft" aria-label="Закрыть">
              <X size={16} aria-hidden="true" />
            </button>
            <h2 className="mb-6 font-display text-xl font-black shimmer-text md:text-2xl">Пользовательское соглашение</h2>
            <div className="space-y-4">
              {PRIVACY_TEXT.split('\n\n').map((block, i) => (
                <p key={i} className="whitespace-pre-line text-sm font-medium leading-relaxed text-ink-muted">{block}</p>
              ))}
            </div>
            <button type="button" onClick={() => setPrivacyOpen(false)} className="btn-gradient mt-8 rounded-full px-6 py-2.5 text-sm font-bold text-white shadow-glow-sm">Принять</button>
          </div>
        </div>
      )}
    </footer>
  );
}