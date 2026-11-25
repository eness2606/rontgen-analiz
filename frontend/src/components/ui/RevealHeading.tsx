'use client';

import { motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/lib/use-reduced-motion';

type Tag = 'h1' | 'h2';

/**
 * Heading whose words rise out of a clip mask, once, when it scrolls into view
 * (or on load with `onLoad`). Screen readers get the plain text.
 */
export function RevealHeading({
  as = 'h2',
  children,
  className = '',
  onLoad = false,
  delay = 0,
  id,
}: {
  as?: Tag;
  children: string;
  className?: string;
  onLoad?: boolean;
  delay?: number;
  id?: string;
}) {
  const reduce = usePrefersReducedMotion();
  const Comp = motion[as];
  const words = children.split(' ');
  const trigger = onLoad ? { animate: 'shown' } : { whileInView: 'shown', viewport: { once: true, margin: '0px 0px -12% 0px' } };

  return (
    <Comp id={id} className={`font-display ${className}`} aria-label={children} initial={reduce ? false : 'hidden'} {...trigger}>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom -mb-[0.12em]">
          <motion.span
            className="inline-block"
            variants={{ hidden: { y: '105%' }, shown: { y: '0%' } }}
            transition={{ duration: 0.8, delay: delay + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
          >
            {w}
            {i < words.length - 1 && ' '}
          </motion.span>
        </span>
      ))}
    </Comp>
  );
}
