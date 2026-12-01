'use client';

import { useRef } from 'react';
import { RUNES } from '@/components/reactbits/DecryptedText';
import { gsap, useGSAP, MOTION_OK, EASE } from '@/lib/gsap';

const INTERACTIVE = 'a, button, [role="button"], label, select, summary';

/** A wisp of starlight trails the pointer and swells into a turning rune circle over anything clickable. */
export default function MagicCursor() {
  const aura = useRef<HTMLDivElement>(null);
  const sigil = useRef<HTMLDivElement>(null);
  const ring = useRef<SVGSVGElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`(hover: hover) and (pointer: fine) and ${MOTION_OK}`, () => {
      const layers = [aura.current, sigil.current];
      gsap.set(layers, { xPercent: -50, yPercent: -50 });
      gsap.set(ring.current, { scale: 0.35, autoAlpha: 0 });

      // The aura lags behind the sigil, so the light seems to stream after the pointer
      const auraX = gsap.quickTo(aura.current, 'x', { duration: 1.1, ease: 'power3.out' });
      const auraY = gsap.quickTo(aura.current, 'y', { duration: 1.1, ease: 'power3.out' });
      const sigilX = gsap.quickTo(sigil.current, 'x', { duration: 0.35, ease: 'power3.out' });
      const sigilY = gsap.quickTo(sigil.current, 'y', { duration: 0.35, ease: 'power3.out' });
      const spin = gsap.to(ring.current, { rotate: 360, duration: 20, ease: 'none', repeat: -1 });

      let shown = false;
      let charged = false;
      const last = { x: -1, y: -1 };

      const charge = (target: EventTarget | Element | null) => {
        const over = target instanceof Element && Boolean(target.closest(INTERACTIVE));
        if (over === charged) return;
        charged = over;
        gsap.to(ring.current, { scale: over ? 1 : 0.35, autoAlpha: over ? 0.85 : 0, duration: 0.6, ease: EASE, overwrite: 'auto' });
        spin.timeScale(over ? 3 : 1);
      };

      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        last.x = event.clientX;
        last.y = event.clientY;
        auraX(event.clientX);
        auraY(event.clientY);
        sigilX(event.clientX);
        sigilY(event.clientY);
        if (!shown) {
          shown = true;
          gsap.to(layers, { autoAlpha: 1, duration: 0.6, overwrite: 'auto' });
        }
        charge(event.target);
      };
      // Content slides under a still pointer while scrolling
      const onScroll = () => {
        if (shown) charge(document.elementFromPoint(last.x, last.y));
      };
      const onDown = () => {
        gsap.fromTo(sigil.current, { scale: 0.7 }, { scale: 1, duration: 0.9, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' });
      };
      const onLeave = () => {
        shown = false;
        gsap.to(layers, { autoAlpha: 0, duration: 0.5, overwrite: 'auto' });
      };

      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerdown', onDown, { passive: true });
      window.addEventListener('scroll', onScroll, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      return () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerdown', onDown);
        window.removeEventListener('scroll', onScroll);
        document.documentElement.removeEventListener('pointerleave', onLeave);
      };
    });
  });

  return (
    <>
      <div
        ref={aura}
        aria-hidden
        className="pointer-events-none invisible fixed left-0 top-0 z-[5] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(168,85,244,0.13)_0%,rgba(249,115,22,0.05)_35%,transparent_65%)]"
      />
      <div ref={sigil} aria-hidden className="pointer-events-none invisible fixed left-0 top-0 z-[110] h-16 w-16">
        <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-dracon-orange-200 shadow-[0_0_10px_3px_rgba(251,146,60,0.7)]" />
        <svg ref={ring} viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible">
          <defs>
            <path id="cursor-rune-orbit" d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0" />
          </defs>
          <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(253,186,116,0.5)" strokeWidth="0.75" />
          <circle cx="50" cy="50" r="27" fill="none" stroke="rgba(216,180,254,0.35)" strokeWidth="0.5" strokeDasharray="2 4" />
          <text className="rune-glyph" fill="#fdba74" fontSize="9" letterSpacing="2.4">
            <textPath href="#cursor-rune-orbit">{RUNES}</textPath>
          </text>
        </svg>
      </div>
    </>
  );
}
