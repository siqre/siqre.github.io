import { AnimatePresence, motion } from 'framer-motion';
import { Send } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BrandMark } from '../fx/BrandMark';
import { useReducedMotion } from '../../hooks/useInteractions';
import { useSound } from '../../state/SoundContext';
import type { BotConfig } from '../../types/site';

interface ChatMessage { id: number; from: 'bot' | 'user'; text: string; }
interface ChatBotProps { 
  bot: BotConfig; 
  onSendMessage?: (message: string) => Promise<string>;
}

const DEMO_SCRIPT: { q: string; a: string }[] = [
  { q: 'Сколько стоит сайт?', a: 'Цена договорная. Лендинг от 180к, сайт от 320к. Напишите для точного расчета.' },
  { q: 'Какие сроки?', a: 'Лендинг 2-3 недели, сайт 3-5 недель. Дедлайн фиксируем в договоре.' },
  { q: 'Делаешь ботов?', a: 'Да: боты записи, магазины, ассистенты и CRM. Примеры есть в кейсах.' },
];

// Fallback ответы если API недоступен
const FALLBACK_ANSWERS: Record<string, string> = {
  цена: 'Цена договорная. Лендинг от 180к, сайт от 320к. Напишите для точного расчета.',
  стоимость: 'Цена договорная. Лендинг от 180к, сайт от 320к. Напишите для точного расчета.',
  сколько: 'Цена договорная. Лендинг от 180к, сайт от 320к. Напишите для точного расчета.',
  сроки: 'Лендинг 2-3 недели, сайт 3-5 недель. Дедлайн фиксируем в договоре.',
  когда: 'Лендинг 2-3 недели, сайт 3-5 недель. Дедлайн фиксируем в договоре.',
  время: 'Лендинг 2-3 недели, сайт 3-5 недель. Дедлайн фиксируем в договоре.',
  бот: 'Да: боты записи, магазины, ассистенты и CRM. Примеры есть в кейсах.',
  telegram: 'Да: боты записи, магазины, ассистенты и CRM. Примеры есть в кейсах.',
  бриф: 'Заполните форму ниже или напишите в Telegram @siqre.',
  заявка: 'Заполните форму ниже или напишите в Telegram @siqre.',
};

export function ChatBot({ bot, onSendMessage }: ChatBotProps): JSX.Element {
  const { play } = useSound();
  const reduced = useReducedMotion();
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: 0, from: 'bot', text: bot.greeting }]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState('');
  const idRef = useRef(1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);
  const demoIndexRef = useRef(0);
  const demoTimerRef = useRef(0);
  const interactedRef = useRef(false);
  const inViewRef = useRef(false);
  const pageVisibleRef = useRef(true);

  const later = (fn: () => void, ms: number): void => { timersRef.current.push(window.setTimeout(fn, ms)); };

  useEffect(() => { setMessages([{ id: 0, from: 'bot', text: bot.greeting }]); }, [bot.greeting]);
  useEffect(() => { const box = scrollRef.current; if (box) box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' }); }, [messages, typing]);
  useEffect(() => () => { timersRef.current.forEach((t) => window.clearTimeout(t)); window.clearInterval(demoTimerRef.current); }, []);

  const canDemo = (): boolean => !reduced && !interactedRef.current && inViewRef.current && pageVisibleRef.current;

  const pushBot = (text: string): void => {
    setTyping(true);
    later(() => {
      idRef.current += 1;
      setMessages((prev) => [...prev.slice(-7), { id: idRef.current, from: 'bot', text }]);
      setTyping(false);
    }, 900);
  };

  const startDemo = (): void => {
    if (reduced) return;
    window.clearInterval(demoTimerRef.current);
    demoTimerRef.current = window.setInterval(() => {
      if (!canDemo()) return;
      const step = DEMO_SCRIPT[demoIndexRef.current % DEMO_SCRIPT.length];
      demoIndexRef.current += 1;
      idRef.current += 1;
      setMessages((prev) => [...prev.slice(-7), { id: idRef.current, from: 'user', text: step.q }]);
      pushBot(step.a);
    }, 8000);
  };

  const stopDemo = (): void => {
    interactedRef.current = true;
    window.clearInterval(demoTimerRef.current);
  };

  useEffect(() => {
    const root = scrollRef.current?.parentElement;
    if (!root) return;
    const io = new IntersectionObserver((entries) => { inViewRef.current = entries[0]?.isIntersecting ?? false; }, { threshold: 0.25 });
    io.observe(root);
    const onVisibility = (): void => { pageVisibleRef.current = document.visibilityState === 'visible'; };
    document.addEventListener('visibilitychange', onVisibility);
    startDemo();
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', onVisibility); window.clearInterval(demoTimerRef.current); };
  }, [reduced]);

  // Локальный fallback если API не подключен
  const getLocalReply = (text: string): string => {
    const lower = text.toLowerCase();
    for (const [key, answer] of Object.entries(FALLBACK_ANSWERS)) {
      if (lower.includes(key)) return answer;
    }
    return bot.fallback;
  };

  const send = async (raw: string): Promise<void> => {
    const text = raw.trim();
    if (!text || typing) return;
    stopDemo();
    play('click');
    idRef.current += 1;
    setMessages((prev) => [...prev.slice(-7), { id: idRef.current, from: 'user', text }]);
    setInput('');
    
    if (onSendMessage) {
      try {
        const apiReply = await onSendMessage(text);
        pushBot(apiReply);
      } catch {
        pushBot(getLocalReply(text));
      }
    } else {
      pushBot(getLocalReply(text));
    }
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>): void => { event.preventDefault(); void send(input); };

  return (
    <div className="glass glass-flow flex h-[560px] flex-col overflow-hidden rounded-3xl">
      <div className="relative flex items-center gap-3 border-b border-white/10 px-5 py-4">
        <div className="mesh-vivid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-accent/40 bg-bg-primary/70"><BrandMark animated className="h-8 w-auto" /></span>
        <div className="relative min-w-0 flex-1">
          <p className="text-sm font-extrabold text-ink">Бот siqre</p>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-accent-soft"><span className="live-dot h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />онлайн · печатает мгновенно</p>
        </div>
        <span className="chip relative">24/7</span>
      </div>

      <div ref={scrollRef} className="relative flex-1 space-y-3 overflow-y-auto px-5 py-4" aria-live="polite" style={{ background: 'radial-gradient(80% 60% at 50% 0%, rgb(var(--accent-primary) / 0.06), transparent 70%)' }}>
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <motion.div key={message.id} layout initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 26 }} className={message.from === 'user' ? 'chat-bubble-user' : 'chat-bubble-bot'}>
              {message.text}
            </motion.div>
          ))}
        </AnimatePresence>
        {typing && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="chat-bubble-bot inline-flex items-center gap-1.5" aria-label="Бот печатает">
            <span className="chat-dot" /><span className="chat-dot" style={{ animationDelay: '0.15s' }} /><span className="chat-dot" style={{ animationDelay: '0.3s' }} />
            <span className="ml-1 text-[10px] font-semibold text-ink-faint">печатает…</span>
          </motion.div>
        )}
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-3">
        {bot.quickReplies.map((reply) => (
          <button key={reply} type="button" onClick={() => void send(reply)} className="shrink-0 rounded-full border border-accent/30 px-3.5 py-1.5 text-[11px] font-bold text-accent-soft transition-all duration-300 hover:bg-accent/10 hover:shadow-glow-sm">{reply}</button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="flex gap-2 border-t border-white/10 px-5 py-4">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Спросите про цену, сроки, ботов…" className="input-glass flex-1" aria-label="Сообщение боту" maxLength={200} />
        <motion.button type="submit" disabled={!input.trim() || typing} whileTap={{ scale: 0.9 }} className="btn-gradient grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white shadow-glow-sm disabled:opacity-50" aria-label="Отправить сообщение"><Send size={16} aria-hidden="true" /></motion.button>
      </form>
      <p className="border-t border-white/5 px-5 py-2.5 text-[10px] font-semibold text-ink-faint">{bot.note}</p>
    </div>
  );
}