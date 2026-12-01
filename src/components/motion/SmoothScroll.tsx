'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import { gsap, ScrollTrigger, MOTION_OK } from '@/lib/gsap';

/** Lenis inertia scrolling, driven by GSAP's ticker so every ScrollTrigger scrub stays in lockstep. */
export default function SmoothScroll() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const media = window.matchMedia(MOTION_OK);
    const tick = (time: number) => lenisRef.current?.raf(time * 1000);

    const enable = () => {
      if (lenisRef.current) return;
      const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
      lenis.on('scroll', ScrollTrigger.update);
      lenisRef.current = lenis;
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    };
    const disable = () => {
      if (!lenisRef.current) return;
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenisRef.current.destroy();
      lenisRef.current = null;
    };
    const onChange = () => (media.matches ? enable() : disable());

    onChange();
    media.addEventListener('change', onChange);
    return () => {
      media.removeEventListener('change', onChange);
      disable();
    };
  }, []);

  // A glide still in flight must not carry over into the next page
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    // stop/start both reset Lenis to the actual scroll position with zero velocity
    lenis.stop();
    lenis.start();
  }, [pathname]);

  return null;
}
