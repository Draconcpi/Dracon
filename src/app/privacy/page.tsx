import type { Metadata } from 'next';
import LegalDocument from '@/components/layout/LegalDocument';

export const metadata: Metadata = {
  title: 'Política de Privacidade',
  description: 'Como o Dracon trata dados pessoais, cookies e seus direitos pela LGPD.',
};

export default function PrivacyPage() {
  return <LegalDocument doc="privacy" glyph="scorpius" />;
}
