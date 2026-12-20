import type { SiteConfig } from '../types/site';

export const FALLBACK_CONFIG: SiteConfig = {
  brand: { name: 'siqre', tagline: 'Дизайн · Код · Движение', developer: 'siqre' },
  meta: { title: 'siqre — так выглядит сайт, сделанный правильно', description: 'Живое доказательство: северное сияние вместо шаблонов, честные 60 FPS и код, за который не стыдно.' },
  nav: [
    { href: '#compare', label: 'Разница' },
    { href: '#cases', label: 'Кейсы' },
    { href: '#process', label: 'Процесс' },
    { href: '#faq', label: 'Вопросы' },
    { href: '#bot', label: 'Бот 24/7' },
    { href: '#contact', label: 'Контакт' },
  ],
  hero: {
    badge: 'siqre // дизайн · код · движение',
    titleLines: ['Так бы мог выглядеть', 'ваш сайт,', 'если бы его сделал', 'siqre'],
    accentLine: 2,
    subtitle: 'Живое доказательство: северное сияние вместо шаблонов, честные 60 FPS на любом устройстве и код, за который не стыдно перед инвесторами. Всё сделано мной — от первого скетча до деплоя.',
    ctaPrimary: 'Хочу такой же',
    ctaSecondary: 'Смотреть кейсы',
    chips: ['60 FPS', 'АДАПТИВ 360→4K', 'PYTHON × TS'],
  },
  marquee: { items: ['Сайты под ключ', 'Telegram-боты', 'Поддержка 24/7', 'Адаптив 360→4K', 'Код без any', 'Дизайн, который продаёт'] },
  compare: {
    title: 'Почувствуйте разницу',
    subtitle: 'Тяните разделитель: слева — типовой сайт из конструктора, справа — живой флагман siqre.',
    beforeLabel: 'Обычный сайт', afterLabel: 'siqre',
    beforeTitle: 'Шаблон из конструктора', afterTitle: 'Инженерный флагман',
    beforePoints: ['Шаблонная сетка без характера', '3.5s до первого контента', 'Ноль отклика на действия', 'Конверсия 0.8%'],
    afterPoints: ['Живое сияние и логотип в движении', '0.8s LCP, 99/100 Lighthouse', 'Каждый элемент отвечает', 'Конверсия до 4.2%'],
  },
  bento: {
    title: 'Почему siqre',
    subtitle: 'Шесть причин доверить проект мне — без менеджеров, прослоек и «команды подрядчиков».',
    items: [
      { id: 'speed', title: 'Скорость — это уважение', text: 'Код-спринт, ленивые чанки, ноль лишних килобайтов.', metric: { value: '0.8s', label: 'LCP на 4G' }, viz: 'spark' },
      { id: 'interface', title: 'Живой интерфейс', text: 'Каждый hover и клик отвечает светом, звуком и движением.', metric: null, viz: 'pulse' },
      { id: 'conversion', title: 'Конверсия по науке', text: 'A/B-гипотезы и воронки закладываются в архитектуру.', metric: { value: '+38%', label: 'к предпосылкам' }, viz: 'bars' },
      { id: 'bundle', title: 'Сайт + бот = связка', text: 'Telegram-бот и сайт работают на одном бэкенде.', metric: null, viz: 'grid' },
      { id: 'design', title: 'Дизайн-система', text: 'Токены, компоненты и правила: бренд масштабируется без класса.', metric: null, viz: 'orbit' },
      { id: 'turnkey', title: 'Под ключ', text: 'Стратегия, дизайн, инженерия, деплой и поддержка — один человек.', metric: { value: '14 дней', label: 'средний срок' }, viz: 'none' },
    ],
  },
  showcase: {
    title: 'Кейсы и боты',
    subtitle: 'Девять работ: сайты, витрины и Telegram-боты. Кликните — внутри разбор с цифрами.',
    cases: [
      { id: 'nebula', category: 'SaaS / B2B', title: 'NEBULA — SaaS-платформа', year: '2026', kind: 'cyber', summary: 'Флагманский лендинг облачной аналитики с интерактивными 3D-графиками.', tags: ['WebGL', 'GSAP', 'FastAPI'], challenge: 'Объяснить ценность сложного продукта за 15 секунд.', solution: 'Сценарный скролл, живой калькулятор ROI.', results: ['Конверсия в триал +46%', 'CTR 0.7%', 'LCP 0.9s'] },
      { id: 'sirius', category: 'Telegram / Bot', title: 'SIRIUS — бот-ассистент', year: '2026', kind: 'bot', summary: 'Telegram-бот записи на услуги: слоты, оплата, напоминания.', tags: ['aiogram', 'FastAPI', 'Payments'], challenge: 'Убрать ручную переписку: 200 заявок в неделю.', solution: 'Бот на aiogram с календарём и оплатой.', results: ['−90% ручной работы', 'Запись 24/7', 'NPS 78'] },
      { id: 'atlas', category: 'Недвижимость', title: 'ATLAS — девелопер', year: '2026', kind: 'luxury', summary: 'Инженерный сайт квартала: кинематографичные пролёты.', tags: ['Three.js', 'Lenis', 'CRM'], challenge: 'Продать на этапе котлована.', solution: '3D-пролёты, интерактивные планировки.', results: ['Лиды +62%', 'Средняя сессия 4:12', 'ROI ×3.4'] },
      { id: 'noir', category: 'Telegram / Commerce', title: 'NOIR BOT — магазин в Telegram', year: '2026', kind: 'bot', summary: 'Полноценный магазин внутри Telegram: витрина, корзина, checkout.', tags: ['Bot', 'Checkout', 'Inbox'], challenge: 'Продавать дропы без перехода на сайт.', solution: 'Inline-витрина, корзина с callback-кнопками.', results: ['Sold out за 6 часов', 'Средний чек +28%', '0% возвратов'] },
      { id: 'pulse', category: 'Health / B2C', title: 'PULSE — фитнес-экосистема', year: '2025', kind: 'cyber', summary: 'Промо тренировок: геймифицированный онбординг.', tags: ['React', 'Motion', 'A/B'], challenge: 'Выделиться среди сотен фитнес-лендингов.', solution: 'Кинетическая типографика, звуковой отклик.', results: ['Отказы −27%', 'CVR 5.1%', 'Охват 1.2M'] },
      { id: 'quant', category: 'Fintech / Web3', title: 'QUANT — крипто-аналитика', year: '2026', kind: 'cyber', summary: 'Терминал трейдера: потовые графики и HUD.', tags: ['HUD', 'WebSocket', 'WS'], challenge: 'Рендерить 50k точек в реальном времени.', solution: 'WebGL-графики, виртуализация таблиц.', results: ['60 FPS на 4K', 'Задержка < 80ms', 'MRR ×2.1'] },
      { id: 'gastro', category: 'Food / D2C', title: 'GASTRO — доставка еды', year: '2025', kind: 'food', summary: 'Тёплая витрина доставки: меню, корзина, трекинг.', tags: ['Menu', 'Cart', 'Geo'], challenge: 'Передать вкус через экран.', solution: 'Аппетитная типографика, живой трекинг.', results: ['Повторы +41%', 'AOV 1 850 ₽', 'NPS 82'] },
      { id: 'monocle', category: 'Media / Editorial', title: 'MONOCLE — онлайн-журнал', year: '2025', kind: 'editorial', summary: 'Изятельская вёрстка: крупные кегли, CMS для редакции.', tags: ['Editorial', 'CMS', 'SEO'], challenge: 'Переехать со старого CMS без потери трафика.', solution: 'Дизайн-система, SSR, бесшовные редиректы.', results: ['Трафик +18%', 'Время на сайте 6:32', 'SEO T1'] },
      { id: 'aurum', category: 'Luxury / E-com', title: 'AURUM — мануфактура', year: '2026', kind: 'luxury', summary: 'Витрина часов: макро-3D механизмов, закрытые продажи.', tags: ['3D', 'Luxury', 'Private'], challenge: 'Ощущение бутика онлайн.', solution: 'Макро-рендеры, инвайт-доступ.', results: ['Конверсия инвайтов 12%', 'Средний чек €8 400', 'LTV ×2.3'] },
    ],
  },
  process: {
    title: 'Как я работаю',
    subtitle: 'Четыре карточки складываются в стопку по мере скролла — как документы на подписании.',
    steps: [
      { id: 'brief', phase: '01', title: 'Бриф и стратегия', duration: '2–3 дня', text: 'Созвон 40 минут: цели, аудитория, референсы. На выходе — оффер и план метрик.' },
      { id: 'design', phase: '02', title: 'Дизайн-концепция', duration: '4–6 дней', text: 'Мудборд, ключевые экраны и прототип анимаций. Живой прототип до строчки кода.' },
      { id: 'engine', phase: '03', title: 'Инженерия и движение', duration: '5–10 дней', text: 'TypeScript без any, Python без сюрпризов, 60 FPS на телефоне.' },
      { id: 'launch', phase: '04', title: 'Запуск и рост', duration: '1–2 дня', text: 'Деплой, мониторинг, аналитика. Месяц сопровождения включён в цену.' },
    ],
  },
  faq: {
    title: 'Частые вопросы',
    items: [
      { id: 'price', q: 'Сколько стоит сайт?', a: 'Цена договорная — обсуждаем лично после брифа. Лендинг, бизнес-сайт и флагман оцениваются индивидуально. Напишите мне — рассчитаю в течение дня.' },
      { id: 'terms', q: 'Какие сроки?', a: 'Лендинг 2–3 недели, бизнес-сайт 3–5, флагман от 5. Дедлайн фиксируем в договоре.' },
      { id: 'bots', q: 'Делаешь Telegram-ботов?', a: 'Да: боты записи, магазины, ассистенты и интеграции с CRM.' },
      { id: 'code', q: 'Кому принадлежит код?', a: 'Вам полностью: репозиторий, документация, инструкции по деплою.' },
      { id: 'after', q: 'Что после запуска?', a: 'Месяц сопровождения бесплатно: правки, мониторинг, консультации.' },
      { id: 'mobile', q: 'Сайт будет быстрым на телефоне?', a: 'Да. Требование по умолчанию: 60 FPS, LCP < 1s, адаптив 360px–4K.' },
    ],
  },
  bot: {
    title: 'Бот 24/7',
    subtitle: 'Отвечает мгновенно: цены, сроки, стек. Сложные вопросы передаёт мне лично.',
    greeting: 'Привет! Я бот siqre. Спросите про цену, сроки или стек — отвечу за секунду.',
    quickReplies: ['Сколько стоит сайт?', 'Какие сроки?', 'Делаешь ботов?', 'Хочу бриф'],
    fallback: 'Хороший вопрос! Записал и передал мне. А пока могу рассказать про цены и сроки.',
    answers: [
      { keys: ['цена', 'стоимость', 'сколько'], text: 'Цена договорная — обсуждаем лично после брифа.' },
      { keys: ['срок', 'когда', 'время'], text: 'Лендинг 2–3 недели, бизнес-сайт 3–5, флагман от 5.' },
      { keys: ['бот', 'telegram'], text: 'Да: боты записи, магазины, ассистенты и CRM.' },
      { keys: ['бриф', 'заявка'], text: 'Заполните форму ниже или напишите в Telegram @siqre.' },
    ],
    note: 'Данные не пишутся в базу без вашего согласия.',
  },
  contacts: {
    title: 'Расскажите о задаче',
    subtitle: 'Отвечаю в течение 24 часов: план, референсы и честная вилка бюджета.',
    phone: '+79680578835',
    email: 'sw1chblad3@gmail.com',
    telegram: 'https://t.me/siqre',
    max: 'https://max.ru/siqre',
    github: 'https://github.com/siqre',
    location: 'Россия · Remote worldwide',
    socials: [
      { label: 'Telegram', url: 'https://t.me/siqre' },
      { label: 'Max', url: 'https://max.ru/siqre' },
      { label: 'GitHub', url: 'https://github.com/siqre' },
    ],
  },
  footer: { note: 'Так выглядит сайт, сделанный с любовью к деталям. Сделаем ваш?', legal: 'SIQRE. Все права защищены.' },
};

export async function loadSiteConfig(): Promise<{ config: SiteConfig; source: 'api' | 'fallback' }> {
  try {
    const response = await fetch('/api/config', { signal: AbortSignal.timeout(3000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = (await response.json()) as SiteConfig;
    return { config: data, source: 'api' };
  } catch {
    return { config: FALLBACK_CONFIG, source: 'fallback' };
  }
}