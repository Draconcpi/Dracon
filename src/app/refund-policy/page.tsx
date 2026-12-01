import type { Metadata } from 'next';
import LegalDocument from '@/components/layout/LegalDocument';

export const metadata: Metadata = {
  title: 'Política de Reembolso',
  description: 'Arrependimento, cancelamento e reembolso de encomendas, conforme o Código de Defesa do Consumidor.',
};

export default function RefundPolicyPage() {
  return <LegalDocument doc="refund" glyph="cassiopeia" />;
}
