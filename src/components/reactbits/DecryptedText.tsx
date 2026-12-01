'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/** Elder Futhark: the scramble alphabet for every "spell" on the site. */
export const RUNES = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';

interface DecryptedTextProps {
  text: string;
  /** Milliseconds between frames. */
  speed?: number;
  /** Frames before everything settles when not sequential. */
  maxIterations?: number;
  /** Reveal one letter per frame instead of all at once. */
  sequential?: boolean;
  revealDirection?: 'start' | 'end' | 'center';
  characters?: string;
  animateOn?: 'view' | 'hover';
  /** Wait before an in-view reveal starts, in ms. */
  delay?: number;
  className?: string;
  encryptedClassName?: string;
}

const isSpace = (char: string) => /\s/.test(char);

/**
 * Adapted from React Bits "DecryptedText": letters cycle through runes before settling on the real text.
 * Scrambled glyphs sit over an invisible copy of the original letter, so the line never shifts.
 */
export default function DecryptedText({
  text,
  speed = 45,
  maxIterations = 12,
  sequential = false,
  revealDirection = 'start',
  characters = RUNES,
  animateOn = 'hover',
  delay = 0,
  className = '',
  encryptedClassName = '',
}: DecryptedTextProps) {
  const chars = useMemo(() => Array.from(text), [text]);
  const pool = useMemo(() => Array.from(characters), [characters]);
  const root = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | undefined>(undefined);

  // Deterministic first frame so server and client markup agree; null means "show the real letter"
  const [glyphs, setGlyphs] = useState<(string | null)[]>(() =>
    chars.map((char, i) =>
      animateOn === 'view' && !isSpace(char) ? pool[((char.codePointAt(0) ?? 0) + i * 7) % pool.length] : null
    )
  );

  const run = useCallback(() => {
    window.clearInterval(timer.current);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setGlyphs(chars.map(() => null));
      return;
    }

    const order = chars.map((_, i) => i).filter((i) => !isSpace(chars[i]));
    if (revealDirection === 'end') order.reverse();
    if (revealDirection === 'center') {
      const middle = (chars.length - 1) / 2;
      order.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle));
    }

    const revealed = new Set<number>();
    let frame = 0;
    const scramble = () =>
      chars.map((char, i) => (isSpace(char) || revealed.has(i) ? null : pool[Math.floor(Math.random() * pool.length)]));

    setGlyphs(scramble());
    timer.current = window.setInterval(() => {
      frame += 1;
      if (sequential) {
        const next = order.shift();
        if (next !== undefined) revealed.add(next);
      }
      if (sequential ? order.length === 0 : frame >= maxIterations) {
        window.clearInterval(timer.current);
        setGlyphs(chars.map(() => null));
        return;
      }
      setGlyphs(scramble());
    }, speed);
  }, [chars, pool, speed, maxIterations, sequential, revealDirection]);

  useEffect(() => {
    if (animateOn !== 'view' || !root.current) return;
    let wait: number | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        wait = window.setTimeout(run, delay);
      },
      { threshold: 0.1 }
    );
    observer.observe(root.current);
    return () => {
      observer.disconnect();
      window.clearTimeout(wait);
      window.clearInterval(timer.current);
    };
  }, [animateOn, delay, run]);

  useEffect(() => () => window.clearInterval(timer.current), []);

  return (
    <span ref={root} className={`inline-block ${className}`} onMouseEnter={animateOn === 'hover' ? run : undefined}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {chars.map((char, i) => {
          const glyph = glyphs[i];
          if (!glyph) return <span key={i}>{char}</span>;
          return (
            <span key={i} className="relative inline-block">
              <span className="invisible">{char}</span>
              <span className={`rune-glyph absolute inset-0 flex justify-center ${encryptedClassName}`}>{glyph}</span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
