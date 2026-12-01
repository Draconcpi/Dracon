'use client';

import PageHeader from '@/components/ui/PageHeader';
import { useSiteProfile } from '@/components/layout/SiteProfile';
import type { ConstellationId } from '@/lib/constellations';
import { useI18n } from '@/i18n';

/** Privacy policy, terms or refund policy, read from `legal.<doc>` so both languages and admin edits apply. */
export default function LegalDocument({ doc, glyph }: { doc: 'privacy' | 'terms' | 'refund'; glyph: ConstellationId }) {
  const { t } = useI18n();
  const { company } = useSiteProfile();
  const params = {
    company: company.name || 'Dracon',
    document: company.document ? ` (${company.document})` : '',
    email: t('contact.info.emailAddress'),
    updated: t('legal.updatedOn'),
  };
  const read = (key: string) => {
    const value = t(key, params);
    return value === key ? null : value;
  };

  const sections: { id: string; title: string; body: string[] }[] = [];
  for (let i = 0; ; i++) {
    const base = `legal.${doc}.sections.${i}`;
    const title = read(`${base}.title`);
    if (!title) break;
    const body: string[] = [];
    for (let j = 0; ; j++) {
      const paragraph = read(`${base}.body.${j}`);
      if (!paragraph) break;
      body.push(paragraph);
    }
    sections.push({ id: read(`${base}.id`) ?? `s${i + 1}`, title, body });
  }

  return (
    <div className="min-h-screen pb-24">
      <PageHeader title={t(`legal.${doc}.title`)} subtitle={read(`legal.${doc}.intro`) ?? undefined} glyph={glyph} />
      <div className="section-container">
        <div className="grid gap-12 lg:grid-cols-12">
          <nav aria-label={t('legal.contents')} className="lg:col-span-4">
            <ol className="space-y-1 lg:sticky lg:top-28">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="inline-flex min-h-11 items-center gap-3 text-dracon-mist transition-colors hover:text-white">
                    <span className="num w-6 text-sm text-dracon-orange-300">{String(i + 1).padStart(2, '0')}</span>
                    <span className="link-underline pb-0.5">{s.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <article className="space-y-12 lg:col-span-8">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-28">
                <h2 id={`${s.id}-title`} className="font-display text-2xl font-semibold text-dracon-starlight">
                  <span className="num mr-3 text-dracon-orange-300">{String(i + 1).padStart(2, '0')}</span>
                  {s.title}
                </h2>
                <div className="mt-4 max-w-[68ch] space-y-4 text-lg leading-relaxed text-dracon-mist">
                  {s.body.map((p, j) => (
                    <p key={j}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </article>
        </div>
      </div>
    </div>
  );
}
