'use client';

import { useRef, type ReactNode } from 'react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';

interface MagnetProps {
  children: ReactNode;
  /** Extra reach around the element, in px, where the pull is felt. */
  padding?: number;
  /** Higher numbers pull less. */
  strength?: number;
  className?: string;
}

/** Adapted from React Bits "Magnet": the element leans toward a nearby pointer, eased by GSAP quickTo. */
export default function Magnet({ children, padding = 70, strength = 3.5, className = '' }: MagnetProps) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`(hover: hover) and (pointer: fine) and ${MOTION_OK}`, () => {
        const xTo = gsap.quickTo(inner.current, 'x', { duration: 0.7, ease: 'power3.out' });
        const yTo = gsap.quickTo(inner.current, 'y', { duration: 0.7, ease: 'power3.out' });

        const onMove = (event: PointerEvent) => {
          const box = outer.current!.getBoundingClientRect();
          const dx = event.clientX - (box.left + box.width / 2);
          const dy = event.clientY - (box.top + box.height / 2);
          const near = Math.abs(dx) < box.width / 2 + padding && Math.abs(dy) < box.height / 2 + padding;
          xTo(near ? dx / strength : 0);
          yTo(near ? dy / strength : 0);
        };

        window.addEventListener('pointermove', onMove, { passive: true });
        return () => window.removeEventListener('pointermove', onMove);
      });
    },
    { scope: outer, dependencies: [padding, strength], revertOnUpdate: true }
  );

  return (
    <div ref={outer} className={`inline-block ${className}`}>
      <div ref={inner} className="will-change-transform">
        {children}
      </div>
    </div>
  );
}
