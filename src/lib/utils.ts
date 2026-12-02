import { type ClassValue, clsx } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date));
}

/** A date input's "YYYY-MM-DD" as UTC midnight; '' or null clears it; anything else is ignored (undefined). */
export function parseDateInput(value: unknown): Date | null | undefined {
  if (value === null || value === '') return null;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

// Stored at UTC midnight, so formatted in UTC to never shift a day
export function formatDisplayDate(date: string | Date | null | undefined, locale: 'pt' | 'en'): string {
  if (!date) return '';
  return new Intl.DateTimeFormat(locale === 'pt' ? 'pt-BR' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(date));
}

export const toDateInput = (date: string | Date | null | undefined) => (date ? new Date(date).toISOString().slice(0, 10) : '');

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}

export function sanitizeInput(input: string): string {
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .trim();
}

// Per-instance limiter: on serverless each warm instance counts separately, so it slows abuse rather than stopping it
const rateLimitMap = new Map<string, { count: number; lastReset: number }>();
const MAX_TRACKED = 5000;

export function rateLimit(ip: string, limit: number = 10, windowMs: number = 60000): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now - record.lastReset > windowMs) {
    if (rateLimitMap.size >= MAX_TRACKED) {
      for (const [key, value] of rateLimitMap) if (now - value.lastReset > windowMs) rateLimitMap.delete(key);
      if (rateLimitMap.size >= MAX_TRACKED) rateLimitMap.clear();
    }
    rateLimitMap.set(ip, { count: 1, lastReset: now });
    return true;
  }

  if (record.count >= limit) {
    return false;
  }

  record.count++;
  return true;
}

export function getClientIp(request: Request): string {
  // Vercel sets x-real-ip itself; x-forwarded-for's first hop can be supplied by the client
  const real = request.headers.get('x-real-ip');
  if (real) return real.trim();
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',').pop()!.trim();
  return '127.0.0.1';
}

/**
 * Converts Google Drive URLs or file IDs into a working image URL.
 * Uses our server-side proxy (/api/image-proxy) to bypass CORS/referrer blocks.
 *
 * Accepts:
 *   - Raw file ID: "1ABCxyz..."
 *   - Share link: "https://drive.google.com/file/d/1ABCxyz.../view?usp=sharing"
 *   - Old direct link: "https://drive.google.com/uc?id=1ABCxyz..."
 *   - Open link: "https://drive.google.com/open?id=1ABCxyz..."
 *   - Already a lh3 thumbnail: returned as-is
 *   - Any other URL (local paths, external): returned as-is
 */
export function resolveImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  // Local paths (e.g. /images/...) → pass through
  if (trimmed.startsWith('/')) return trimmed;

  // Already a googleusercontent thumbnail → pass through
  if (trimmed.includes('lh3.googleusercontent.com')) return trimmed;

  // Extract Google Drive file ID from various URL formats
  let fileId: string | null = null;

  // Format: https://drive.google.com/file/d/FILE_ID/... (also docs.google.com and Workspace /a/domain/)
  const fileMatch = trimmed.match(/(?:drive|docs)\.google\.com\/(?:a\/[^/]+\/)?file\/d\/([^/?#]+)/);
  if (fileMatch) fileId = fileMatch[1];

  // Format: .../uc?id=, open?id=, thumbnail?id= or drive.usercontent.google.com/download?id=
  if (!fileId) {
    const idParam = trimmed.match(
      /(?:(?:drive|docs)\.google\.com\/(?:uc|open|thumbnail)|drive\.usercontent\.google\.com\/download)\?(?:.*&)?id=([^&#]+)/
    );
    if (idParam) fileId = idParam[1];
  }

  // Format: raw file ID (alphanumeric + hyphens/underscores, typically 25-60 chars)
  if (!fileId && /^[a-zA-Z0-9_-]{20,}$/.test(trimmed)) {
    fileId = trimmed;
  }

  if (fileId) {
    // Route through our server-side proxy to avoid CORS/referrer issues
    return `/api/image-proxy?driveId=${encodeURIComponent(fileId)}`;
  }

  // Not a Google Drive URL → return as-is
  return trimmed;
}
