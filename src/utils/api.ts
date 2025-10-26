export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080';

/**
 * Build a usable image URL from a backend-provided image value.
 * - If value starts with http(s) return as-is
 * - If value starts with '/' prefix with API_BASE
 * - If value is a plain filename, assume it lives under /uploads and prefix accordingly
 */
export function buildImageUrl(image?: string | null): string {
  if (!image) return '';
  const trimmed = image.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return `${API_BASE}${trimmed}`;
  // plain filename (e.g. 'gold.jpg') -> assume uploads
  return `${API_BASE}/uploads/${trimmed}`;
}

export async function apiFetch(path: string, opts?: RequestInit) {
  const url = path.startsWith('http') ? path : `${API_BASE}${path.startsWith('/') ? path : '/' + path}`;
  const res = await fetch(url, opts);
  return res;
}

export async function apiJson(path: string, opts?: RequestInit) {
  const res = await apiFetch(path, opts);
  const text = await res.text();
  // Try parse JSON when possible
  try {
    const json = text ? JSON.parse(text) : null;
    if (!res.ok) {
      const err = new Error((json && json.message) || res.statusText || 'API error');
      // Attach response data for debugging
      (err as any).status = res.status;
      (err as any).data = json;
      throw err;
    }
    return json;
  } catch (e) {
    // If parsing failed but response ok, throw parse error
    if (res.ok) throw new Error('Failed to parse JSON response');
    throw e;
  }
}
