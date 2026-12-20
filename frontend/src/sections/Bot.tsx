import { Clock, MessageSquare, Users } from 'lucide-react';
import { useRef, useState } from 'react';
import { ChatBot } from '../components/ui/ChatBot';
import { Reveal } from '../components/fx/Reveal';
import { SectionHead } from '../components/ui/SectionHead';
import { useConfig } from '../state/ConfigContext';

const FEATURES = [
  { icon: Clock, title: 'Отвечает за 2 секунды', text: 'Цены, сроки, стек и слоты — без ожидания человека.' },
  { icon: MessageSquare, title: 'Знает весь сайт', text: 'Ответы живут в конфиге и обновляются вместе с контентом.' },
  { icon: Users, title: 'Передаёт диалог мне', text: 'Нестандартный вопрос уходит мне лично с контекстом переписки.' },
];

interface BotMessage { role: 'user' | 'assistant'; content: string; }

async function sendToBotAPI(message: string, history: BotMessage[]): Promise<string> {
  try {
    const response = await fetch('/api/bot/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history }),
    });
    
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    return data.reply || 'Извините, произошла ошибка. Попробуйте ещё раз.';
  } catch (error) {
    console.error('[Bot API Error]:', error);
    return 'Сервис временно недоступен. Напишите мне напрямую в Telegram @siqre — отвечу быстрее!';
  }
}

export function Bot(): JSX.Element {
  const { config } = useConfig();
  const [isLoading, setIsLoading] = useState(false);
  const historyRef = useRef<BotMessage[]>([]);

  const handleSendMessage = async (message: string): Promise<string> => {
    setIsLoading(true);
    try {
      const reply = await sendToBotAPI(message, historyRef.current);
      historyRef.current.push({ role: 'user', content: message });
      historyRef.current.push({ role: 'assistant', content: reply });
      if (historyRef.current.length > 10) historyRef.current = historyRef.current.slice(-10);
      return reply;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section id="bot" className="section-shell cv-auto" aria-labelledby="bot-title">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
        <div>
          <SectionHead kicker="// Бот 24/7" title={config.bot.title} subtitle={config.bot.subtitle} />
          <div className="mt-8 flex flex-col gap-3 md:mt-10 md:gap-4">
            {FEATURES.map((feature, index) => (
              <Reveal key={feature.title} delay={index * 0.08}>
                <div className="panel flex items-start gap-4 rounded-2xl p-4 md:p-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent-soft">
                    <feature.icon size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-base font-extrabold text-ink">{feature.title}</p>
                    <p className="mt-1 text-sm font-medium leading-relaxed text-ink-muted">{feature.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <Reveal delay={0.15}>
          <div className="relative">
            {isLoading && (
              <div className="absolute inset-0 z-10 flex items-center justify-center rounded-3xl bg-bg-primary/50 backdrop-blur-sm">
                <div className="spinner h-8 w-8" />
              </div>
            )}
            <ChatBot 
              bot={config.bot} 
              onSendMessage={handleSendMessage}
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}