import { motion, type Variants } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useInteractions';

type Tag = 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';

interface KineticTextProps {
  text: string;
  as?: Tag;
  className?: string;
  delay?: number;
}

const charVariants: Variants = {
  hidden: { y: '115%', rotate: 4 },
  visible: { y: '0%', rotate: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

/** Посимвольное появление с масками слов. Screen-reader читает целый текст через aria-label. */
export function KineticText({ text, as = 'span', className, delay = 0 }: KineticTextProps): JSX.Element {
  const reduced = useReducedMotion();
  const HtmlTag = as;
  const words = text.split(' ');

  const containerVariants: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.016, delayChildren: delay } },
  };

  if (reduced) {
    return (
      <HtmlTag className={className} aria-label={text}>
        <motion.span aria-hidden="true" className="inline-block" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.4, delay }}>
          {text}
        </motion.span>
      </HtmlTag>
    );
  }

  return (
    <HtmlTag className={className} aria-label={text}>
      <motion.span aria-hidden="true" className="inline" variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.3 }}>
        {words.map((word, wordIndex) => (
          <span
            key={`${word}-${wordIndex}`}
            className="-mb-[0.1em] inline-block overflow-hidden whitespace-pre pb-[0.1em] align-bottom"
            style={{ marginRight: '0.26em' }}
          >
            {word.split('').map((char, charIndex) => (
              <motion.span key={`${char}-${charIndex}`} className="inline-block will-change-transform" variants={charVariants}>
                {char}
              </motion.span>
            ))}
          </span>
        ))}
      </motion.span>
    </HtmlTag>
  );
}