import type { Metadata } from 'next';
import LegalDocument from '@/components/layout/LegalDocument';

export const metadata: Metadata = {
  title: 'Termos de Serviço',
  description: 'Regras de uso do site, encomendas, licença de uso e direitos autorais das obras.',
};

export default function TermsPage() {
  return <LegalDocument doc="terms" glyph="ursaMajor" />;
}
