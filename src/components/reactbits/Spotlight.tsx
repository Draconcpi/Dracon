'use client';

import { useEffect, useRef } from 'react';

interface SpotlightProps {
  color?: string;
  /** Radius of the light, in px. */
  size?: number;
}

/**
 * Adapted from React Bits "SpotlightCard": a soft light follows the cursor across the parent panel.
 * Drop it inside any `relative` element instead of wrapping it, so forms and panels keep their markup.
 */
export default function Spotlight({ color = 'rgba(192, 132, 252, 0.16)', size = 420 }: SpotlightProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const light = ref.current;
    const host = light?.parentElement;
    if (!light || !host) return;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const box = host.getBoundingClientRect();
      light.style.setProperty('--spot-x', `${event.clientX - box.left}px`);
      light.style.setProperty('--spot-y', `${event.clientY - box.top}px`);
      light.style.opacity = '1';
    };
    const onLeave = () => {
      light.style.opacity = '0';
    };

    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);
    return () => {
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <span
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 !m-0 rounded-[inherit] opacity-0 transition-opacity duration-500"
      style={{ background: `radial-gradient(${size}px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${color}, transparent 70%)` }}
    />
  );
}
