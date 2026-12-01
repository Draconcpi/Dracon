'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import SmoothScroll from '@/components/motion/SmoothScroll';
import MagicCursor from '@/components/motion/MagicCursor';
import ClickSpark from '@/components/reactbits/ClickSpark';

// Heavy WebGL sky, client-only
const CosmicBackground = dynamic(() => import('@/components/ui/CosmicBackground'), { ssr: false });

/** Client-only atmosphere. The sky shows everywhere; the enchantments skip the admin, which keeps native scrolling and a plain cursor. */
export default function MagicLayer() {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) return <CosmicBackground />;

  return (
    <>
      <CosmicBackground />
      <SmoothScroll />
      <MagicCursor />
      <ClickSpark />
    </>
  );
}
