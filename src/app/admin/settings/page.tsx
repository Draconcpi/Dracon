'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { CircleCheck, KeyRound, LoaderCircle, Save, Type } from 'lucide-react';
import MagicButton from '@/components/ui/MagicButton';

const settingFields = [
  { key: 'site_title', label: 'Título do site (aba do navegador e Google)', type: 'text', help: '' },
  { key: 'site_description', label: 'Descrição do site (Google e redes sociais)', type: 'textarea', help: '' },
  { key: 'company_name', label: 'Nome completo ou razão social', type: 'text', help: 'Obrigatório por lei para quem vende serviços pela internet (Decreto 7.962/2013). Aparece no rodapé e nas políticas.' },
  { key: 'company_document', label: 'CPF ou CNPJ', type: 'text', help: 'Ex.: CNPJ 00.000.000/0001-00 (MEI) ou CPF.' },
  { key: 'company_address', label: 'Endereço (pode ser cidade/UF se atender só online)', type: 'text', help: 'O decreto pede endereço físico; consulte um contador se não quiser publicar o residencial.' },
  { key: 'social_instagram', label: 'Instagram (URL completa)', type: 'url', help: 'Deixe vazio para esconder.' },
  { key: 'social_twitter', label: 'X / Twitter (URL completa)', type: 'url', help: '' },
  { key: 'social_artstation', label: 'ArtStation (URL completa)', type: 'url', help: '' },
  { key: 'social_behance', label: 'Behance (URL completa)', type: 'url', help: '' },
] as const;

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.success) setSettings(data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          Object.fromEntries(settingFields.map(({ key }) => [key, settings[key] ?? '']))
        ),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const updateSetting = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const [passwordStatus, setPasswordStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [changingPassword, setChangingPassword] = useState(false);

  const changePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const value = (name: string) => (form.elements.namedItem(name) as HTMLInputElement).value;
    if (value('newPassword') !== value('confirmPassword')) {
      setPasswordStatus({ ok: false, text: 'A confirmação não confere com a nova senha.' });
      return;
    }
    setChangingPassword(true);
    setPasswordStatus(null);
    try {
      const res = await fetch('/api/auth/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: value('currentPassword'), newPassword: value('newPassword') }),
      });
      const data = await res.json();
      setPasswordStatus({ ok: res.ok, text: data.message || data.error || 'Erro ao alterar a senha.' });
      if (res.ok) form.reset();
    } catch {
      setPasswordStatus({ ok: false, text: 'Erro de conexão.' });
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) return <div className="text-gray-400">Carregando...</div>;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white glow-text">Configurações</h1>
        <p className="text-gray-400 text-sm mt-1">Como o site aparece no Google, nas abas e ao ser compartilhado</p>
      </div>

      <Link
        href="/admin/content"
        className="card-arcane mb-6 flex max-w-2xl items-center gap-3 p-4 text-sm text-gray-300 hover:text-white"
      >
        <Type className="h-5 w-5 flex-shrink-0 text-dracon-purple-300" />
        Para editar os textos das páginas (títulos, descrições, botões, rodapé...), use <strong>Textos do Site</strong>.
      </Link>

      <div className="card-arcane p-8 max-w-2xl space-y-6">
        {settingFields.map((field) => (
          <div key={field.key}>
            <label htmlFor={field.key} className="block text-sm text-gray-300 mb-2 font-medium">{field.label}</label>
            {field.type === 'textarea' ? (
              <textarea
                id={field.key}
                className="input-arcane min-h-[100px]"
                value={settings[field.key] || ''}
                onChange={(e) => updateSetting(field.key, e.target.value)}
              />
            ) : (
              <input
                id={field.key}
                type={field.type}
                className="input-arcane"
                value={settings[field.key] || ''}
                onChange={(e) => updateSetting(field.key, e.target.value)}
                placeholder={field.type === 'url' ? 'https://' : undefined}
              />
            )}
            {field.help && <p className="mt-1 text-xs text-gray-500">{field.help}</p>}
          </div>
        ))}

        <div className="flex items-center gap-4 pt-4">
          <MagicButton onClick={handleSave} disabled={saving}>
            {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? 'Salvando...' : 'Salvar Configurações'}
          </MagicButton>
          {saved && (
            <span className="flex items-center gap-2 text-green-400 text-sm">
              <CircleCheck className="h-4 w-4" /> Salvo com sucesso!
            </span>
          )}
        </div>
      </div>

      <form onSubmit={changePassword} className="card-arcane mt-8 max-w-2xl space-y-5 p-8">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
          <KeyRound className="h-5 w-5 text-dracon-orange-300" /> Senha do administrador
        </h2>
        <p className="text-sm text-gray-400">Mínimo de 12 caracteres. Ao trocar, todas as outras sessões abertas são encerradas.</p>
        {[
          { name: 'currentPassword', label: 'Senha atual', autoComplete: 'current-password' },
          { name: 'newPassword', label: 'Nova senha', autoComplete: 'new-password' },
          { name: 'confirmPassword', label: 'Confirme a nova senha', autoComplete: 'new-password' },
        ].map((f) => (
          <div key={f.name}>
            <label htmlFor={f.name} className="mb-2 block text-sm font-medium text-gray-300">{f.label}</label>
            <input id={f.name} name={f.name} type="password" autoComplete={f.autoComplete} minLength={f.name === 'currentPassword' ? 1 : 12} maxLength={200} className="input-arcane" required />
          </div>
        ))}
        <div className="flex items-center gap-4">
          <MagicButton type="submit" disabled={changingPassword}>
            {changingPassword ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
            Alterar senha
          </MagicButton>
          {passwordStatus && (
            <span role="status" className={`text-sm ${passwordStatus.ok ? 'text-green-400' : 'text-red-400'}`}>{passwordStatus.text}</span>
          )}
        </div>
      </form>
    </div>
  );
}
