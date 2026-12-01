'use client';

import { createElement, useRef } from 'react';
import { gsap, SplitText as GSAPSplitText, useGSAP, MOTION_OK } from '@/lib/gsap';

type SplitType = 'chars' | 'words' | 'lines' | 'words, chars';

interface SplitTextProps {
  text: string;
  tag?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  id?: string;
  className?: string;
  splitType?: SplitType;
  /** Stagger between pieces, in ms. */
  delay?: number;
  duration?: number;
  ease?: string;
  from?: gsap.TweenVars;
  to?: gsap.TweenVars;
  start?: string;
}

// Each glyph condenses out of an ember glow, like a word being spoken into being
const CONJURE_FROM: gsap.TweenVars = {
  autoAlpha: 0,
  yPercent: 45,
  rotateX: -60,
  filter: 'blur(10px)',
  textShadow: '0 0 22px rgba(253, 186, 116, 0.95)',
};
const CONJURE_TO: gsap.TweenVars = {
  autoAlpha: 1,
  yPercent: 0,
  rotateX: 0,
  filter: 'blur(0px)',
  textShadow: '0 0 0px rgba(253, 186, 116, 0)',
};

/** Adapted from React Bits "SplitText": GSAP SplitText reveals the text piece by piece once it scrolls into view. */
export default function SplitText({
  text,
  tag = 'h2',
  id,
  className = '',
  splitType = 'words, chars',
  delay = 28,
  duration = 1.3,
  ease = 'expo.out',
  from = CONJURE_FROM,
  to = CONJURE_TO,
  start = 'top 88%',
}: SplitTextProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const split = GSAPSplitText.create(el, {
          type: splitType,
          autoSplit: true,
          // Returning the tween lets SplitText keep its progress when fonts load or the line breaks change
          onSplit: (self) => {
            const pieces = splitType.includes('chars') ? self.chars : splitType === 'lines' ? self.lines : self.words;
            return gsap.fromTo(pieces, from, {
              ...to,
              duration,
              ease,
              stagger: delay / 1000,
              scrollTrigger: { trigger: el, start, once: true },
            });
          },
        });
        return () => split.revert();
      });
    },
    { scope: ref, dependencies: [text], revertOnUpdate: true }
  );

  return createElement(tag, { ref, id, className: `[perspective:800px] ${className}` }, text);
}
