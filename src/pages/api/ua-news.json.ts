import type { APIRoute } from 'astro';
import { jsonResponse } from '@/lib/agent-api';

interface UaNewsItem {
  kind: 'dou' | 'devua';
  text: string;
  url: string;
}

const FEED_TIMEOUT_MS = 4500;
const MAX_PER_SOURCE = 8;

const ENTITY_MAP: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  mdash: '-',
  ndash: '-',
  laquo: '"',
  raquo: '"',
};

function decodeXml(raw: string): string {
  const stripped = raw.replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/i, '$1');
  return stripped
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&([a-z]+);/gi, (m, name: string) => ENTITY_MAP[name.toLowerCase()] ?? m)
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return match ? decodeXml(match[1]) : '';
}

function parseRssItems(xml: string, kind: 'dou' | 'devua'): UaNewsItem[] {
  const items: UaNewsItem[] = [];
  const matches = xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi);
  for (const m of matches) {
    if (items.length >= MAX_PER_SOURCE) break;
    const block = m[1];
    const title = extractTag(block, 'title');
    const link = extractTag(block, 'link');
    if (title && /^https?:\/\//i.test(link)) {
      items.push({ kind, text: title, url: link });
    }
  }
  return items;
}

async function fetchRss(feedUrl: string, kind: 'dou' | 'devua'): Promise<UaNewsItem[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FEED_TIMEOUT_MS);
  try {
    const res = await fetch(feedUrl, {
      signal: controller.signal,
      headers: { 'User-Agent': 'kfolio-build/2.0' },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseRssItems(xml, kind);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export const GET: APIRoute = async () => {
  const [douItems, devuaItems] = await Promise.all([
    fetchRss('https://dou.ua/feed/', 'dou'),
    fetchRss('https://dev.ua/rss', 'devua'),
  ]);

  // Interleave DOU and dev.ua items for variety
  const items: UaNewsItem[] = [];
  const maxLen = Math.max(douItems.length, devuaItems.length);
  for (let i = 0; i < maxLen; i++) {
    if (douItems[i]) items.push(douItems[i]);
    if (devuaItems[i]) items.push(devuaItems[i]);
  }

  return jsonResponse({
    endpoint_type: 'ua-tech-news-feed',
    generated_at: new Date().toISOString(),
    sources: ['https://dou.ua/feed/', 'https://dev.ua/rss'],
    items,
  });
};
