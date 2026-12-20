import { AnimatePresence, motion } from 'framer-motion';
import { Check, CheckCircle2, Clock, Copy, Loader2, Mail, MapPin, MessageCircle, Phone, Send, ShieldCheck } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { MagneticButton } from '../components/fx/MagneticButton';
import { Reveal } from '../components/fx/Reveal';
import { SectionHead } from '../components/ui/SectionHead';
import { ApiError, submitLead } from '../lib/api';
import { formatPhone, isEmailLike } from '../lib/format';
import { useConfig } from '../state/ConfigContext';
import { useSound } from '../state/SoundContext';
import { useToast } from '../state/ToastContext';
import type { LeadResponse } from '../types/site';

interface FormValues { name: string; contact: string; message: string; website: string; consent: boolean; }
type FieldName = 'name' | 'contact' | 'message' | 'consent';
type FormErrors = Partial<Record<FieldName, string>>;

const INITIAL: FormValues = { name: '', contact: '', message: '', website: '', consent: false };
const TG_PATTERN = /^[a-z0-9_]{4,32}$/i;
const TASKS = [
  { id: 'site', label: 'Сайт', template: 'Хочу сайт: ' },
  { id: 'bot', label: 'Telegram-бот', template: 'Нужен бот: ' },
  { id: 'bundle', label: 'Сайт + бот', template: 'Нужна связка сайт + бот: ' },
  { id: 'redesign', label: 'Редизайн', template: 'Нужен редизайн: ' },
] as const;

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  const name = values.name.trim();
  if (name.length < 2) errors.name = 'Минимум 2 символа — как к вам обращаться?';
  else if (name.length > 80) errors.name = 'Слишком длинное имя (до 80 символов).';
  const raw = values.contact.trim();
  const nick = raw.replace(/^https?:\/\/(www\.)?t\.me\//i, '').replace(/^@/, '');
  if (!isEmailLike(raw) && !TG_PATTERN.test(nick)) errors.contact = 'Введите email или ник в Telegram (@nick).';
  const message = values.message.trim();
  if (message.length < 10) errors.message = 'Расскажите чуть подробнее — от 10 символов.';
  else if (message.length > 2000) errors.message = 'Максимум 2000 символов.';
  if (!values.consent) errors.consent = 'Нужно согласие на обработку данных.';
  return errors;
}

function describeError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 0) return 'Сервер недоступен. Напишите мне напрямую — кнопки слева.';
    if (error.status === 429) return 'Слишком много отправок. Подождите минуту.';
    if (error.status === 422) return 'Сервер отклонил данные. Проверьте поля.';
    if (error.status === 503) return 'Хранилище недоступно. Напишите напрямую — так надёжнее.';
    return error.message;
  }
  return 'Неизвестная ошибка. Попробуйте ещё раз.';
}

interface FloatFieldProps {
  id: string; label: string; value: string; error?: string; maxLength: number;
  onChange: (v: string) => void; onBlur: () => void; autoComplete?: string;
  inputMode?: 'text' | 'email' | 'tel'; textarea?: boolean;
}

function FloatField({ id, label, value, error, maxLength, onChange, onBlur, autoComplete, inputMode = 'text', textarea = false }: FloatFieldProps): JSX.Element {
  const shared = {
    id, value, maxLength, placeholder: ' ', autoComplete, inputMode,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
    onBlur, 'aria-invalid': error !== undefined, 'aria-describedby': error ? `${id}-error` : undefined,
    className: `input-glass peer w-full ${textarea ? 'resize-none' : ''}`,
  };
  return (
    <div>
      <div className="input-float">
        {textarea ? <textarea {...shared} rows={5} /> : <input {...shared} type="text" />}
        <label htmlFor={id}>{label}</label>
      </div>
      <div className="mt-1 flex items-center justify-between" aria-live="polite">
        {error ? <p id={`${id}-error`} className="text-xs text-accent-soft">{error}</p> : <span />}
        {textarea && <span className="text-[10px] font-bold text-ink-faint">{value.length}/{maxLength}</span>}
      </div>
    </div>
  );
}

export function Contact(): JSX.Element {
  const { config } = useConfig();
  const { push } = useToast();
  const { play } = useSound();
  const [values, setValues] = useState<FormValues>(INITIAL);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [sent, setSent] = useState<LeadResponse | null>(null);
  const [copied, setCopied] = useState(false);
  const pendingRef = useRef(false);

  const errors = validate(values);
  const showError = (field: FieldName): string | undefined => (touched[field] || submitted ? errors[field] : undefined);
  const set = <K extends keyof FormValues>(field: K, value: FormValues[K]): void => setValues((p) => ({ ...p, [field]: value }));
  const blur = (field: FieldName): void => setTouched((p) => ({ ...p, [field]: true }));

  const pickTask = (id: (typeof TASKS)[number]['id'], template: string): void => {
    play('click');
    setTaskId((current) => {
      if (current === id) return null;
      setValues((p) => ({ ...p, message: p.message.trim() ? p.message : template }));
      return id;
    });
  };

  const copyEmail = async (): Promise<void> => {
    try { await navigator.clipboard.writeText(config.contacts.email); setCopied(true); play('success'); push('success', 'Email скопирован', config.contacts.email); window.setTimeout(() => setCopied(false), 2000); }
    catch { push('error', 'Не удалось скопировать', `Скопируйте вручную: ${config.contacts.email}`); }
  };

  const tgFallbackHref = (): string => {
    const task = TASKS.find((t) => t.id === taskId);
    const text = `Привет, siqre! Хочу обсудить: ${task ? task.label.toLowerCase() : 'проект'}. ${values.message.trim()}`.trim();
    return `${config.contacts.telegram}?text=${encodeURIComponent(text)}`;
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (pendingRef.current) return;
    setSubmitted(true);
    const currentErrors = validate(values);
    const firstInvalid: FieldName | undefined = (['name', 'contact', 'message', 'consent'] as const).find((f) => currentErrors[f] !== undefined);
    if (firstInvalid) { document.getElementById(`lead-${firstInvalid}`)?.focus(); play('error'); return; }
    pendingRef.current = true;
    setPending(true);
    const rawContact = values.contact.trim();
    const contactIsEmail = isEmailLike(rawContact);
    const nick = rawContact.replace(/^https?:\/\/(www\.)?t\.me\//i, '').replace(/^@/, '');
    const email = contactIsEmail ? rawContact.toLowerCase() : `${nick || 'client'}@t.me`;
    const message = contactIsEmail ? values.message.trim() : `Контакт для связи: ${rawContact}\n${values.message.trim()}`;
    try {
      const response = await submitLead({ name: values.name.trim(), email, message, company: null, budget: null, website: values.website, consent: values.consent });
      setDone(true); play('success');
      window.setTimeout(() => { setSent(response); setDone(false); push('success', 'Заявка отправлена', response.message); }, 900);
    } catch (error) { play('error'); push('error', 'Не удалось отправить', describeError(error)); }
    finally { pendingRef.current = false; setPending(false); }
  };

  const resetForm = (): void => { setValues(INITIAL); setTaskId(null); setTouched({}); setSubmitted(false); setSent(null); };

  const channels = [
    { href: `tel:${config.contacts.phone}`, icon: <Phone size={17} aria-hidden="true" />, caption: 'Телефон', value: formatPhone(config.contacts.phone), external: false },
    { href: config.contacts.telegram, icon: <Send size={17} aria-hidden="true" />, caption: 'Telegram — быстрее всего', value: '@siqre', external: true },
    { href: config.contacts.max, icon: <MessageCircle size={17} aria-hidden="true" />, caption: 'Max', value: 'Написать в Max', external: true },
    { href: `mailto:${config.contacts.email}`, icon: <Mail size={17} aria-hidden="true" />, caption: 'Почта', value: config.contacts.email, external: false },
  ];

  return (
    <section id="contact" className="section-shell cv-auto" aria-labelledby="contact-title">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
        <div>
          <SectionHead kicker="// Контакт" title={config.contacts.title} subtitle={config.contacts.subtitle} />
          <Reveal delay={0.18}>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 md:mt-10">
              {channels.map((channel) => (
                <a key={channel.caption} href={channel.href} {...(channel.external ? { target: '_blank', rel: 'noreferrer noopener' } : {})} className="panel group flex items-center gap-4 rounded-2xl p-4 transition-colors hover:border-accent/60">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent-soft">{channel.icon}</span>
                  <span className="min-w-0"><span className="block text-xs text-ink-faint">{channel.caption}</span><span className="block truncate text-sm font-bold text-ink group-hover:text-accent-soft">{channel.value}</span></span>
                </a>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.24}>
            <button type="button" onClick={() => void copyEmail()} className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-bold text-ink-muted transition-colors hover:border-accent hover:text-accent-soft">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={copied ? 'check' : 'copy'} initial={{ scale: 0.6, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} exit={{ scale: 0.6, opacity: 0, rotate: 30 }} transition={{ duration: 0.25 }} className="grid place-items-center">
                  {copied ? <Check size={13} className="text-accent" /> : <Copy size={13} className="text-accent" />}
                </motion.span>
              </AnimatePresence>
              {copied ? 'Скопировано ✓' : 'Скопировать email'}
            </button>
          </Reveal>
          <Reveal delay={0.3}>
            <div className="mt-6 flex flex-wrap items-center gap-5 text-[11px] font-bold uppercase tracking-[0.2em] text-ink-faint">
              <span className="flex items-center gap-2"><MapPin size={13} className="text-accent" aria-hidden="true" />{config.contacts.location}</span>
              <span className="flex items-center gap-2"><Clock size={13} className="text-accent" aria-hidden="true" />Ответ в течение 24 часов</span>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.15}>
          <div className="glass glass-flow relative rounded-3xl p-5 md:p-9">
            <AnimatePresence mode="wait" initial={false}>
              {sent ? (
                <motion.div key="success" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="flex min-h-[380px] flex-col items-center justify-center gap-5 text-center md:min-h-[420px]">
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.1 }} className="text-accent"><CheckCircle2 size={56} aria-hidden="true" className="md:size-[64px]" /></motion.span>
                  <p className="font-display text-xl font-black text-ink md:text-2xl">Заявка №{sent.id} принята</p>
                  <p className="max-w-sm text-sm font-medium leading-relaxed text-ink-muted">{sent.message} Срочно — пишите в Telegram или Max, отвечаю быстрее.</p>
                  <MagneticButton variant="ghost" onClick={resetForm}>Отправить ещё одну</MagneticButton>
                </motion.div>
              ) : (
                <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onSubmit={(e) => void onSubmit(e)} noValidate className="flex flex-col gap-4 md:gap-5">
                  <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-muted">Тип задачи</p>
                    <div className="flex flex-wrap gap-2" role="group" aria-label="Тип задачи">
                      {TASKS.map((task) => {
                        const active = taskId === task.id;
                        return (
                          <button key={task.id} type="button" aria-pressed={active} onClick={() => pickTask(task.id, task.template)} className={`relative rounded-full px-4 py-2 text-xs font-bold transition-colors duration-300 ${active ? 'text-white' : 'border border-white/15 text-ink-muted hover:border-accent/50 hover:text-ink'}`}>
                            {active && <motion.span layoutId="task-pill" className="btn-gradient absolute inset-0 rounded-full shadow-glow-sm" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                            <span className="relative z-10">{task.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <FloatField id="lead-name" label="Имя *" value={values.name} error={showError('name')} maxLength={80} autoComplete="name" onChange={(v) => set('name', v)} onBlur={() => blur('name')} />
                  <FloatField id="lead-contact" label="Telegram или Email *" value={values.contact} error={showError('contact')} maxLength={120} autoComplete="email" inputMode="email" onChange={(v) => set('contact', v)} onBlur={() => blur('contact')} />
                  <FloatField id="lead-message" label="О задаче *" value={values.message} error={showError('message')} maxLength={2000} textarea onChange={(v) => set('message', v)} onBlur={() => blur('message')} />

                  <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
                    <label htmlFor="lead-website">Сайт</label>
                    <input id="lead-website" type="text" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => set('website', e.target.value)} />
                  </div>

                  <div>
                    <label className="flex cursor-pointer items-start gap-3">
                      <input id="lead-consent" type="checkbox" className="peer sr-only" checked={values.consent} onChange={(e) => { set('consent', e.target.checked); blur('consent'); }} aria-invalid={showError('consent') !== undefined} />
                      <span className="checkbox-box mt-0.5" aria-hidden="true">
                        <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none"><path className="check-path" d="M2 6.5L4.5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </span>
                      <span className="text-xs font-medium leading-relaxed text-ink-muted">Соглашаюсь на обработку персональных данных. Заявка уйдёт только разработчику — никакого спама.</span>
                    </label>
                    <div aria-live="polite">{showError('consent') && <p className="mt-2 text-xs text-accent-soft">{showError('consent')}</p>}</div>
                  </div>

                  <MagneticButton type="submit" disabled={pending || done} className="w-full">
                    {pending ? (<><Loader2 size={16} className="animate-spin" aria-hidden="true" />Отправляем…</>) : done ? (<><Check size={16} aria-hidden="true" />Готово ✓</>) : (<><Send size={15} aria-hidden="true" />Отправить заявку</>)}
                  </MagneticButton>

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <a href={tgFallbackHref()} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 text-xs font-bold text-ink-muted transition-colors hover:text-accent-soft"><Send size={13} className="text-accent" aria-hidden="true" />Или открыть Telegram с готовым текстом</a>
                  </div>
                  <p className="flex items-center justify-center gap-2 text-[11px] text-ink-faint"><ShieldCheck size={13} className="text-accent" aria-hidden="true" />Защита: rate-limit, honeypot, санитизация ввода</p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}