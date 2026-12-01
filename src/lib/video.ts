export type VideoSource =
  | { kind: 'youtube' | 'vimeo' | 'drive'; embedUrl: string; poster: string | null }
  | { kind: 'file'; src: string; poster: null };

const YOUTUBE_ID = /^[\w-]{11}$/;

/**
 * Turns an admin-provided link into a playable source. Only known hosts become iframes,
 * so a stored URL can never embed an arbitrary page.
 */
export function parseVideoUrl(raw: string | null | undefined): VideoSource | null {
  const value = raw?.trim();
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:') return null;
  const host = url.hostname.replace(/^www\.|^m\./, '');

  if (host === 'youtu.be' || host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const id =
      host === 'youtu.be'
        ? url.pathname.slice(1)
        : url.searchParams.get('v') ?? url.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]+)/)?.[1] ?? '';
    if (!YOUTUBE_ID.test(id)) return null;
    // Privacy-enhanced mode: YouTube sets no cookies until the visitor plays
    return {
      kind: 'youtube',
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
      poster: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }

  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const id = url.pathname.match(/(\d{6,})/)?.[1];
    if (!id) return null;
    return { kind: 'vimeo', embedUrl: `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1`, poster: null };
  }

  if (host === 'drive.google.com') {
    const id = url.pathname.match(/\/file\/d\/([\w-]{10,})/)?.[1] ?? url.searchParams.get('id');
    if (!id || !/^[\w-]{10,}$/.test(id)) return null;
    return { kind: 'drive', embedUrl: `https://drive.google.com/file/d/${id}/preview`, poster: null };
  }

  if (/\.(mp4|webm|mov)$/i.test(url.pathname)) return { kind: 'file', src: url.toString(), poster: null };
  return null;
}
