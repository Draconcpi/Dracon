'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Cookie } from 'lucide-react';
import { useI18n } from '@/i18n';

const STORAGE_KEY = 'dracon-cookie-notice';

/**
 * The site stores only what it needs to work (language, this choice; an auth cookie for the admin),
 * so this informs rather than asks. Anything non-essential added later must wait for consent.
 */
export default function CookieNotice() {
  const { t } = useI18n();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(!localStorage.getItem(STORAGE_KEY));
  }, []);

  if (!open || pathname.startsWith('/admin')) return null;

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, new Date().toISOString());
    setOpen(false);
  };

  return (
    <section
      aria-label={t('legal.cookies.label')}
      className="fixed inset-x-3 bottom-3 z-[95] mx-auto flex max-w-3xl flex-col gap-4 rounded-2xl border border-dracon-purple-100/20 bg-dracon-midnight/95 p-5 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur-md sm:flex-row sm:items-center sm:p-6"
    >
      <Cookie className="hidden h-6 w-6 shrink-0 text-dracon-orange-200 sm:block" aria-hidden />
      <p className="text-sm leading-relaxed text-dracon-mist">
        {t('legal.cookies.notice')}{' '}
        <Link href="/privacy#cookies" className="text-dracon-starlight underline underline-offset-2 hover:text-white">
          {t('legal.cookies.more')}
        </Link>
      </p>
      <button
        type="button"
        onClick={dismiss}
        className="btn-primary min-h-11 shrink-0 rounded-lg px-5 text-sm"
      >
        {t('legal.cookies.accept')}
      </button>
    </section>
  );
}
