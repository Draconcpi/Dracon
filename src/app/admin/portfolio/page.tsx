'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarDays, ImageOff, Languages, Layers, Pencil, Plus, Star, Trash2, Video } from 'lucide-react';
import MagicButton from '@/components/ui/MagicButton';
import ArtImage from '@/components/ui/ArtImage';
import ImageUrlField from '@/components/admin/ImageUrlField';
import TranslationFields, { readTranslations, toTranslationsPayload } from '@/components/admin/TranslationFields';
import { missingTranslations, TRANSLATABLE, type TranslatedFields } from '@/lib/translations';
import { formatDisplayDate, toDateInput } from '@/lib/utils';
import { parseVideoUrl } from '@/lib/video';

interface PortfolioItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  imageUrl: string;
  videoUrl: string | null;
  date: string | null;
  series: string | null;
  seriesOrder: number;
  translations: unknown;
  categoryId: string;
  category: { id: string; name: string };
  tags: string[];
  featured: boolean;
  order: number;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

export default function AdminPortfolioPage() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<PortfolioItem | null>(null);
  const [loading, setLoading] = useState(true);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [date, setDate] = useState('');
  const [series, setSeries] = useState('');
  const [seriesOrder, setSeriesOrder] = useState(1);
  const [english, setEnglish] = useState<TranslatedFields>({});
  const [formError, setFormError] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [tags, setTags] = useState('');
  const [featured, setFeatured] = useState(false);
  const [order, setOrder] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [itemsRes, catsRes] = await Promise.all([
        fetch('/api/portfolio'),
        fetch('/api/categories'),
      ]);
      const itemsData = await itemsRes.json();
      const catsData = await catsRes.json();
      if (itemsData.success) setItems(itemsData.data);
      if (catsData.success) setCategories(catsData.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setImageUrl('');
    setVideoUrl('');
    setDate('');
    setSeries('');
    setSeriesOrder(1);
    setEnglish({});
    setFormError('');
    setCategoryId('');
    setTags('');
    setFeatured(false);
    setOrder(0);
    setEditingItem(null);
    setShowForm(false);
  };

  const openEditForm = (item: PortfolioItem) => {
    setTitle(item.title);
    setDescription(item.description);
    setImageUrl(item.imageUrl);
    setVideoUrl(item.videoUrl ?? '');
    setDate(toDateInput(item.date));
    setSeries(item.series ?? '');
    setSeriesOrder(item.seriesOrder || 1);
    setEnglish(readTranslations(item));
    setFormError('');
    setCategoryId(item.categoryId);
    setTags(item.tags.join(', '));
    setFeatured(item.featured);
    setOrder(item.order);
    setEditingItem(item);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const body = {
      title,
      description,
      imageUrl,
      videoUrl: videoUrl.trim() || null,
      date,
      series,
      seriesOrder,
      translations: toTranslationsPayload(english),
      categoryId,
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      featured,
      order,
    };

    const url = editingItem ? `/api/portfolio/${editingItem.id}` : '/api/portfolio';
    const method = editingItem ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      resetForm();
      fetchData();
    } else {
      setFormError((await res.json().catch(() => null))?.error || 'Erro ao salvar.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja deletar este item?')) return;
    const res = await fetch(`/api/portfolio/${id}`, { method: 'DELETE' });
    if (res.ok) fetchData();
  };

  if (loading) return <div className="text-gray-400">Carregando...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white glow-text">Portfólio</h1>
          <p className="text-gray-400 text-sm mt-1">{items.length} obra(s) cadastrada(s)</p>
        </div>
        <MagicButton onClick={() => { resetForm(); setShowForm(true); }}>
          <Plus className="h-4 w-4" /> Nova Obra
        </MagicButton>
      </div>

      {/* Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dracon-void/90 backdrop-blur-sm"
            onClick={() => resetForm()}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-dracon-midnight border border-dracon-purple-800/30 rounded-xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-xl font-display font-bold text-white mb-6">
                {editingItem ? 'Editar Obra' : 'Nova Obra'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-300 mb-1">Título</label>
                  <input type="text" className="input-arcane" value={title} onChange={(e) => setTitle(e.target.value)} required />
                </div>
                <div>
                  <label className="block text-sm text-gray-300 mb-1">Descrição</label>
                  <textarea className="input-arcane min-h-[100px]" value={description} onChange={(e) => setDescription(e.target.value)} required />
                </div>
                <ImageUrlField value={imageUrl} onChange={setImageUrl} label={videoUrl ? 'Capa do vídeo (opcional para YouTube)' : 'Imagem da obra'} required={!videoUrl.trim()} />
                <div>
                  <label htmlFor="video-url" className="block text-sm text-gray-300 mb-1">Vídeo (opcional)</label>
                  <input
                    id="video-url"
                    type="url"
                    className="input-arcane"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://youtu.be/... · vimeo.com/... · drive.google.com/file/d/... · .mp4"
                  />
                  <p className={`mt-1 text-xs ${videoUrl.trim() && !parseVideoUrl(videoUrl) ? 'text-red-400' : 'text-gray-500'}`}>
                    {videoUrl.trim() && !parseVideoUrl(videoUrl)
                      ? 'Link não reconhecido. Use YouTube, Vimeo, Google Drive (arquivo compartilhado) ou um link direto .mp4/.webm.'
                      : 'Aceita YouTube, Vimeo, Google Drive ou link direto .mp4/.webm. No Drive, compartilhe como "Qualquer pessoa com o link".'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm text-gray-300 mb-1">Categoria</label>
                  <select className="input-arcane" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                    <option value="">Selecione...</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="work-date" className="block text-sm text-gray-300 mb-1">Data da obra (opcional)</label>
                  <input id="work-date" type="date" className="input-arcane" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                <div className="grid grid-cols-[1fr_8rem] gap-4">
                  <div>
                    <label htmlFor="work-series" className="block text-sm text-gray-300 mb-1">Subgrupo / sequência (opcional)</label>
                    <input
                      id="work-series"
                      type="text"
                      list="series-options"
                      maxLength={120}
                      className="input-arcane"
                      value={series}
                      onChange={(e) => setSeries(e.target.value)}
                      placeholder="Ex.: Ritual da Lua"
                    />
                    <datalist id="series-options">
                      {Array.from(new Set(items.map((i) => i.series).filter(Boolean))).map((name) => (
                        <option key={name} value={name as string} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label htmlFor="work-part" className="block text-sm text-gray-300 mb-1">Parte nº</label>
                    <input id="work-part" type="number" min={1} className="input-arcane" value={seriesOrder} onChange={(e) => setSeriesOrder(Number(e.target.value))} disabled={!series.trim()} />
                  </div>
                </div>
                <p className="-mt-2 text-xs text-gray-500">Obras com o mesmo nome de subgrupo aparecem juntas, na ordem das partes.</p>
                <div>
                  <label className="block text-sm text-gray-300 mb-1">Tags (separadas por vírgula)</label>
                  <input type="text" className="input-arcane" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="fantasia, magia, estrelas" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-300 mb-1">Ordem</label>
                    <input type="number" className="input-arcane" value={order} onChange={(e) => setOrder(Number(e.target.value))} />
                  </div>
                  <div className="flex items-center gap-3 pt-6">
                    <input type="checkbox" id="featured" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="w-4 h-4" />
                    <label htmlFor="featured" className="text-sm text-gray-300">Destaque</label>
                  </div>
                </div>

                <TranslationFields
                  value={english}
                  onChange={setEnglish}
                  fields={[
                    { key: 'title', label: 'Title', source: title },
                    { key: 'description', label: 'Description', source: description, multiline: true },
                    { key: 'series', label: 'Subgroup / sequence name', source: series },
                  ]}
                />

                {formError && <p role="alert" className="text-sm text-red-400">{formError}</p>}

                <div className="flex gap-3 pt-4">
                  <MagicButton type="submit" variant="primary">
                    {editingItem ? 'Salvar Alterações' : 'Criar Obra'}
                  </MagicButton>
                  <MagicButton variant="secondary" onClick={resetForm}>
                    Cancelar
                  </MagicButton>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Items List */}
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="card-arcane p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative flex h-16 w-16 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-dracon-purple-900/30 text-gray-500">
                <ArtImage
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  sizes="64px"
                  className="object-cover"
                  fallback={<ImageOff className="h-6 w-6" />}
                />
              </div>
              <div>
                <h3 className="text-white font-medium">{item.title}</h3>
                <p className="text-gray-500 text-sm">{item.category?.name} • Ordem: {item.order}</p>
                <div className="flex flex-wrap gap-3">
                  {item.date && (
                    <span className="flex items-center gap-1 text-gray-400 text-xs">
                      <CalendarDays className="h-3 w-3" /> {formatDisplayDate(item.date, 'pt')}
                    </span>
                  )}
                  {item.series && (
                    <span className="flex items-center gap-1 text-dracon-purple-200 text-xs">
                      <Layers className="h-3 w-3" /> {item.series} · parte {item.seriesOrder}
                    </span>
                  )}
                  {item.featured && (
                    <span className="flex items-center gap-1 text-dracon-orange-400 text-xs">
                      <Star className="h-3 w-3 fill-current" /> Destaque
                    </span>
                  )}
                  {item.videoUrl && (
                    <span className="flex items-center gap-1 text-dracon-purple-200 text-xs">
                      <Video className="h-3 w-3" /> Vídeo
                    </span>
                  )}
                  {missingTranslations(item as unknown as Record<string, unknown>, TRANSLATABLE.portfolio).length > 0 && (
                    <span className="flex items-center gap-1 text-amber-300 text-xs">
                      <Languages className="h-3 w-3" /> Tradução EN pendente
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => openEditForm(item)} className="flex items-center gap-1.5 px-3 py-1 text-sm text-dracon-purple-400 hover:text-dracon-purple-300 border border-dracon-purple-800/30 rounded hover:border-dracon-purple-600/50 transition-all">
                <Pencil className="h-3.5 w-3.5" /> Editar
              </button>
              <button onClick={() => handleDelete(item.id)} className="flex items-center gap-1.5 px-3 py-1 text-sm text-red-400/60 hover:text-red-400 border border-red-800/20 rounded hover:border-red-600/40 transition-all">
                <Trash2 className="h-3.5 w-3.5" /> Deletar
              </button>
            </div>
          </div>
        ))}

        {items.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <ImageOff className="mx-auto mb-4 h-10 w-10" />
            <p>Nenhuma obra cadastrada ainda.</p>
          </div>
        )}
      </div>
    </div>
  );
}
