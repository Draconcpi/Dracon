'use client';

import Link from 'next/link';
import { useI18n } from '@/i18n';

/** Unticked by default (LGPD art. 8: consent must be a free, explicit act). */
export default function ConsentCheckbox({ id }: { id: string }) {
  const { t } = useI18n();
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        name="consent"
        type="checkbox"
        required
        className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded border-dracon-purple-100/40 bg-dracon-dark accent-dracon-orange-500"
      />
      <label htmlFor={id} className="text-sm leading-relaxed text-dracon-mist">
        {t('legal.consent.before')}{' '}
        <Link href="/privacy" target="_blank" className="text-dracon-starlight underline underline-offset-2 hover:text-white">
          {t('legal.privacy.title')}
        </Link>
        {t('legal.consent.after')}
      </label>
    </div>
  );
}
