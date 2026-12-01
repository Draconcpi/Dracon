'use client';

import { useState } from 'react';
import { Play } from 'lucide-react';
import ArtImage from '@/components/ui/ArtImage';
import { parseVideoUrl } from '@/lib/video';
import { useI18n } from '@/i18n';

interface VideoEmbedProps {
  url: string;
  title: string;
  poster?: string | null;
  className?: string;
}

/**
 * Portfolio video. Third-party players load only after the visitor presses play,
 * so YouTube/Vimeo/Google receive nothing from people who just browse (LGPD).
 */
export default function VideoEmbed({ url, title, poster, className = '' }: VideoEmbedProps) {
  const { t } = useI18n();
  const [playing, setPlaying] = useState(false);
  const source = parseVideoUrl(url);
  if (!source) return null;

  if (source.kind === 'file') {
    return (
      <video
        className={`h-full w-full object-contain ${className}`}
        src={source.src}
        poster={poster ?? undefined}
        controls
        playsInline
        preload="metadata"
        aria-label={title}
      />
    );
  }

  if (playing) {
    return (
      <iframe
        className={`h-full w-full ${className}`}
        src={source.embedUrl}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    );
  }

  const cover = poster || source.poster;
  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className={`group relative flex h-full w-full items-center justify-center overflow-hidden bg-dracon-dark ${className}`}
      aria-label={`${t('video.play')}: ${title}`}
    >
      {cover && <ArtImage src={cover} alt="" fill sizes="70vw" className="object-contain opacity-80" />}
      <span className="relative flex h-20 w-20 items-center justify-center rounded-full border border-white/30 bg-dracon-void/70 backdrop-blur-sm transition-transform duration-500 group-hover:scale-105 group-focus-visible:scale-105">
        <Play className="ml-1 h-8 w-8 fill-current text-dracon-orange-200" aria-hidden />
      </span>
      <span className="absolute inset-x-4 bottom-4 text-center text-xs text-dracon-mist">{t('video.notice')}</span>
    </button>
  );
}
