import { z } from 'zod';

const shortText = z.string().min(1).max(128);
const longText = z.string().min(1).max(2000);

export const bentoItemSchema = z.object({
  id: z.string().min(1),
  title: shortText,
  text: shortText,
  viz: z.enum(['spark', 'pulse', 'bars', 'grid', 'orbit', 'none']),
  metric: z.object({ value: z.string().min(1).max(24), label: z.string().min(1).max(48) }).nullable().optional(),
});

export const botSchema = z.object({
  title: shortText,
  subtitle: shortText,
  greeting: shortText,
  quickReplies: z.array(shortText).min(1).max(6),
  fallback: shortText,
  answers: z.array(z.object({ keys: z.array(shortText).min(1), text: longText })).min(1),
  note: shortText,
});

export const contactsSchema = z.object({
  title: shortText,
  subtitle: shortText,
  phone: z.string().min(5).max(24),
  email: z.string().email(),
  telegram: z.string().url(),
  max: z.string().url(),
  github: z.string().url().nullable(),
  location: shortText,
  socials: z.array(z.object({ label: z.string().min(1).max(32), url: z.string().url() })).max(4),
});

export const navItemSchema = z.object({ href: z.string().startsWith('#'), label: shortText });
export const heroSchema = z.object({
  badge: shortText,
  titleLines: z.array(shortText).length(4),
  accentLine: z.number().int().min(0).max(3),
  subtitle: longText,
  ctaPrimary: shortText,
  ctaSecondary: shortText,
  chips: z.array(shortText).length(3),
});
export const marqueeSchema = z.object({ items: z.array(shortText).min(4).max(12) });
export const compareSchema = z.object({
  title: shortText, subtitle: shortText,
  beforeLabel: shortText, afterLabel: shortText,
  beforeTitle: shortText, afterTitle: shortText,
  beforePoints: z.array(shortText).length(4),
  afterPoints: z.array(shortText).length(4),
});
export const processStepSchema = z.object({
  id: z.string().min(1), phase: z.string().regex(/^\d{2}$/),
  title: shortText, duration: shortText, text: longText,
});
export const faqItemSchema = z.object({ id: z.string().min(1), q: shortText, a: longText });
export const caseStudySchema = z.object({
  id: z.string().min(1), category: shortText, title: shortText, year: z.string().regex(/^\d{4}$/),
  kind: z.enum(['cyber', 'bot', 'luxury', 'food', 'editorial']),
  summary: shortText, tags: z.array(shortText).min(1).max(4),
  challenge: longText, solution: longText, results: z.array(shortText).min(1).max(4),
});
export const brandSchema = z.object({ name: shortText, tagline: shortText, developer: shortText });
export const metaSchema = z.object({ title: shortText, description: z.string().min(1).max(320) });
export const footerSchema = z.object({ note: shortText, legal: shortText });

export const leadPayloadSchema = z.object({
  name: z.string().min(1).max(80),
  email: z.string().email(),
  message: z.string().min(10).max(2000),
  company: z.string().nullable(),
  budget: z.string().nullable(),
  website: z.string().url().nullable(),
  consent: z.boolean(),
});

export const leadResponseSchema = z.object({
  id: z.string(),
  message: z.string(),
});

export const siteConfigSchema = z.object({
  brand: brandSchema,
  meta: metaSchema,
  nav: z.array(navItemSchema).min(4).max(8),
  hero: heroSchema,
  marquee: marqueeSchema,
  compare: compareSchema,
  bento: z.object({ title: shortText, subtitle: shortText, items: z.array(bentoItemSchema).length(6) }),
  showcase: z.object({ title: shortText, subtitle: shortText, cases: z.array(caseStudySchema).length(9) }),
  process: z.object({ title: shortText, subtitle: shortText, steps: z.array(processStepSchema).length(4) }),
  faq: z.object({ title: shortText, items: z.array(faqItemSchema).min(4).max(8) }),
  bot: botSchema,
  contacts: contactsSchema,
  footer: footerSchema,
});

export type NavItem = z.infer<typeof navItemSchema>;
export type HeroConfig = z.infer<typeof heroSchema>;
export type MarqueeConfig = z.infer<typeof marqueeSchema>;
export type CompareConfig = z.infer<typeof compareSchema>;
export type BentoItem = z.infer<typeof bentoItemSchema>;
export type CaseStudy = z.infer<typeof caseStudySchema>;
export type ProcessStep = z.infer<typeof processStepSchema>;
export type FaqItem = z.infer<typeof faqItemSchema>;
export type BotConfig = z.infer<typeof botSchema>;
export type ContactsConfig = z.infer<typeof contactsSchema>;
export type BrandConfig = z.infer<typeof brandSchema>;
export type MetaConfig = z.infer<typeof metaSchema>;
export type FooterConfig = z.infer<typeof footerSchema>;
export type SiteConfig = z.infer<typeof siteConfigSchema>;
export type LeadPayload = z.infer<typeof leadPayloadSchema>;
export type LeadResponse = z.infer<typeof leadResponseSchema>;