import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatBookmark, generateSlug, normalizeUrl, parseBookmarks } from '../src/components/bookmark-helpers.ts';

test('normalizes links with and without https to the same value', () => {
  assert.equal(normalizeUrl('www.example.com'), 'https://www.example.com');
  assert.equal(normalizeUrl(' https://www.example.com '), normalizeUrl('www.example.com'));
  assert.equal(normalizeUrl('example.com:8080/path?q=1'), 'https://example.com:8080/path?q=1');
  assert.equal(normalizeUrl('http://example.com'), 'http://example.com');
});

test('rejects invalid URLs and unsupported schemes', () => {
  for (const value of ['', 'not a url', 'javascript:alert(1)', 'ftp://example.com']) {
    assert.throws(() => normalizeUrl(value));
  }
});

test('recovers from missing, empty, corrupt, legacy, and non-array storage', () => {
  for (const value of [null, '', '{broken', '"https://example.com"', '{}', 'null', '42']) {
    assert.deepEqual(parseBookmarks(value), []);
  }
});

test('retains only validated bookmarks from an untrusted array', () => {
  const raw = JSON.stringify([
    { url: 'https://example.com', slug: 'mona-7fk2' },
    null,
    'https://legacy.example',
    { url: 'javascript:alert(1)', slug: 'mona-a' },
    { url: 'example.com', slug: 'mona-b' },
    { url: 'https://example.com', slug: '<script>' },
    { url: 42, slug: 'mona-c' },
  ]);
  assert.deepEqual(parseBookmarks(raw), [{ url: 'https://example.com', slug: 'mona-7fk2' }]);
});

test('formats the exact visible separator', () => {
  assert.equal(formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }), 'https://www.example.com :: mona-7fk2');
});

test('generates short base62 slugs without collisions', () => {
  assert.equal(generateSlug([]), 'mona-1');
  assert.equal(generateSlug([{ url: 'https://example.com', slug: 'mona-1' }]), 'mona-2');
  const existing = Array.from({ length: 62 }, (_, i) => ({ url: 'https://example.com', slug: generateSlugFor(i) }));
  assert.equal(generateSlug(existing), 'mona-11');
});

function generateSlugFor(index) {
  const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const value = index + 1;
  return `mona-${value < 62 ? alphabet[value] : '10'}`;
}
