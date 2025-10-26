import { describe, it, expect } from 'vitest';
import { buildImageUrl, API_BASE } from '../api';

describe('buildImageUrl', () => {
  it('returns empty string for null/undefined/empty', () => {
    expect(buildImageUrl(null)).toBe('');
    expect(buildImageUrl(undefined)).toBe('');
    expect(buildImageUrl('')).toBe('');
    expect(buildImageUrl('   ')).toBe('');
  });

  it('returns absolute http(s) URLs unchanged', () => {
    const url = 'https://example.com/image.png';
    expect(buildImageUrl(url)).toBe(url);
  });

  it('prefixes leading slash with API_BASE', () => {
    const val = '/uploads/pic.jpg';
    expect(buildImageUrl(val)).toBe(`${API_BASE}${val}`);
  });

  it('assumes bare filenames are under /uploads', () => {
    const val = 'pic.jpg';
    expect(buildImageUrl(val)).toBe(`${API_BASE}/uploads/${val}`);
  });
});
