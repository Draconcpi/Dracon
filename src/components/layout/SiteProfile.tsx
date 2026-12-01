'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { SiteProfile } from '@/lib/content';

const SiteProfileContext = createContext<SiteProfile>({ company: { name: '', document: '', address: '' }, social: {} });

export function SiteProfileProvider({ profile, children }: { profile: SiteProfile; children: ReactNode }) {
  return <SiteProfileContext.Provider value={profile}>{children}</SiteProfileContext.Provider>;
}

export const useSiteProfile = () => useContext(SiteProfileContext);
