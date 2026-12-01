'use client';

import { Languages } from 'lucide-react';
import type { TranslatedFields } from '@/lib/translations';

export interface TranslationField {
  key: string;
  label: string;
  /** The Portuguese value; when it has text, the English one is required. */
  source: string | string[];
  multiline?: boolean;
  /** One entry per line, stored as a list. */
  list?: boolean;
}

interface Props {
  fields: TranslationField[];
  value: TranslatedFields;
  onChange: (value: TranslatedFields) => void;
  inputClassName?: string;
}

const hasText = (v: string | string[]) => (Array.isArray(v) ? v.some((s) => s.trim()) : v.trim().length > 0);

/** English versions of a record's texts, shown to visitors who switch the site to English. */
export default function TranslationFields({ fields, value, onChange, inputClassName = 'input-arcane' }: Props) {
  const set = (key: string, text: string, list?: boolean) =>
    onChange({ ...value, [key]: list ? text.split('\n') : text });

  return (
    <fieldset className="space-y-3 rounded-lg border border-dracon-orange-300/25 bg-dracon-orange-500/[0.04] p-4">
      <legend className="flex items-center gap-2 px-1 text-sm font-medium text-dracon-orange-200">
        <Languages className="h-4 w-4" aria-hidden /> Versão em inglês (EN)
      </legend>
      <p className="text-xs text-gray-400">Obrigatória para cada campo preenchido em português: é o que aparece quando o visitante muda o site para inglês.</p>
      {fields.map((field) => {
        const id = `en-${field.key}`;
        const current = value[field.key];
        const text = Array.isArray(current) ? current.join('\n') : current ?? '';
        const required = hasText(field.source);
        const props = {
          id,
          className: `${inputClassName} ${field.multiline || field.list ? 'min-h-[90px]' : ''}`,
          value: text,
          required,
          lang: 'en',
        };
        return (
          <div key={field.key}>
            <label htmlFor={id} className="mb-1 block text-sm text-gray-300">
              {field.label} {required && <span className="text-dracon-orange-300">*</span>}
            </label>
            {field.multiline || field.list ? (
              <textarea {...props} onChange={(e) => set(field.key, e.target.value, field.list)} />
            ) : (
              <input type="text" {...props} onChange={(e) => set(field.key, e.target.value)} />
            )}
          </div>
        );
      })}
    </fieldset>
  );
}

/** Builds the payload sent to the API from the form state. */
export function toTranslationsPayload(value: TranslatedFields) {
  const en: TranslatedFields = {};
  for (const [key, v] of Object.entries(value)) {
    en[key] = Array.isArray(v) ? v.map((s) => s.trim()).filter(Boolean) : v.trim();
  }
  return { en };
}

/** Reads a record's stored English texts into form state. */
export function readTranslations(record: { translations?: unknown } | null | undefined): TranslatedFields {
  const en = (record?.translations as { en?: TranslatedFields } | null | undefined)?.en;
  return en && typeof en === 'object' ? { ...en } : {};
}
