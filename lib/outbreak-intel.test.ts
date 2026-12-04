import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  describeOutbreakIntelForPrompt,
  getOutbreakIntel,
  parseOutbreakFeed,
} from './outbreak-intel.ts';

const REAL_XML = readFileSync(fileURLToPath(new URL('__fixtures__/outbreak-news-today.xml', import.meta.url)), 'utf8');
const FEED_URL = 'https://outbreaknewstoday.com/feed/';

/** Same RSS structure as the captured live response, with an East African animal case. */
function item(input: { title: string; link: string; pubDate: string; category?: string; description?: string }): string {
  return `<item>
    <title>${input.title}</title>
    <link>${input.link}</link>
    <pubDate>${input.pubDate}</pubDate>
    <category><![CDATA[${input.category ?? 'Africa'}]]></category>
    <description><![CDATA[${input.description ?? 'Livestock reporting.'}]]></description>
  </item>`;
}

function wrapXml(items: string[]): string {
  return `<?xml version="1.0"?><rss version="2.0"><channel><title>Feed</title>${items.join('')}</channel></rss>`;
}

test('real captured feed is rejected as stale rather than served as live', () => {
  const now = new Date('2026-12-03T12:00:00Z');
  const { events, newestPublishedAt } = parseOutbreakFeed(REAL_XML, FEED_URL, now, 45);
  assert.equal(events.length, 0, 'nothing from a months-old feed may be presented as live');
  assert.ok(newestPublishedAt, 'the newest publish date is still reported');
  assert.ok(Date.parse(newestPublishedAt!) < now.getTime() - 45 * 86_400_000);
});

test('decodes numeric entities and strips CDATA from the real dialect', () => {
  const xml = wrapXml([item({
    title: 'Rwanda: Lumpy skin disease &#038; FMD reports rise',
    link: 'https://example.org/rwanda-lsd-741/?utm_source=rss&#038;utm_medium=rss',
    pubDate: 'Thu, 30 Jul 2026 08:08:22 +0000',
    category: 'Africa',
    description: 'Veterinary services confirmed outbreaks of foot-and-mouth disease.',
  })]);
  const { events } = parseOutbreakFeed(xml, FEED_URL, new Date('2026-08-01T00:00:00Z'), 45);
  assert.equal(events.length, 1);
  assert.equal(events[0].title, 'Rwanda: Lumpy skin disease & FMD reports rise');
  assert.equal(events[0].url, 'https://example.org/rwanda-lsd-741/?utm_source=rss&utm_medium=rss');
  assert.deepEqual(events[0].diseases, ['Foot-and-mouth disease', 'Lumpy skin disease']);
});

test('non-https and missing links are dropped', () => {
  const xml = wrapXml([
    item({ title: 'Rwanda anthrax cluster', link: 'javascript:alert(1)', pubDate: 'Thu, 30 Jul 2026 08:08:22 +0000' }),
    item({ title: 'Rwanda anthrax cluster', link: 'http://insecure.example/a', pubDate: 'Thu, 30 Jul 2026 08:08:22 +0000' }),
    item({ title: 'Rwanda anthrax cluster', link: '', pubDate: 'Thu, 30 Jul 2026 08:08:22 +0000' }),
  ]);
  const { events } = parseOutbreakFeed(xml, FEED_URL, new Date('2026-08-01T00:00:00Z'), 45);
  assert.equal(events.length, 0);
});

test('items without an animal disease term or without a listed place are ignored', () => {
  const now = new Date('2026-08-01T00:00:00Z');
  const noDisease = wrapXml([item({ title: 'Rwanda: cholera cases climb', link: 'https://a.example/1', pubDate: 'Thu, 30 Jul 2026 08:00:00 +0000' })]);
  assert.equal(parseOutbreakFeed(noDisease, FEED_URL, now, 45).events.length, 0);
  const noPlace = wrapXml([item({ title: 'H5N1 detected in poultry', link: 'https://a.example/2', pubDate: 'Thu, 30 Jul 2026 08:00:00 +0000', category: 'Asia' })]);
  assert.equal(parseOutbreakFeed(noPlace, FEED_URL, now, 45).events.length, 0);
});

test('Rwanda and neighbour reports outrank continent-wide items', () => {
  const xml = wrapXml([
    item({ title: 'Avian influenza spreads across Africa', link: 'https://a.example/af', pubDate: 'Fri, 31 Jul 2026 09:00:00 +0000', category: 'Africa' }),
    item({ title: 'Newcastle disease kills poultry in Rubavu, Rwanda', link: 'https://a.example/rw', pubDate: 'Mon, 27 Jul 2026 09:00:00 +0000', category: 'Africa' }),
  ]);
  const { events } = parseOutbreakFeed(xml, FEED_URL, new Date('2026-08-01T00:00:00Z'), 45);
  assert.equal(events.length, 2);
  assert.equal(events[0].title, 'Newcastle disease kills poultry in Rubavu, Rwanda', 'the newer continent-wide item must not outrank a Rwanda case');
  assert.equal(events[1].title, 'Avian influenza spreads across Africa');
});

test('future-dated items are excluded from events', () => {
  const xml = wrapXml([item({ title: 'Rwanda rabies alert', link: 'https://a.example/future', pubDate: 'Sat, 24 Jan 2026 08:00:00 +0000' })]);
  const { events } = parseOutbreakFeed(xml, FEED_URL, new Date('2025-12-01T00:00:00Z'), 45);
  assert.equal(events.length, 0);
});

test('getOutbreakIntel marks an unreachable feed as unavailable and never throws', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = (async () => new Response('server error', { status: 503 })) as typeof fetch;
  try {
    const intel = await getOutbreakIntel({ now: new Date('2026-08-01T00:00:00Z'), force: true });
    assert.equal(intel.status, 'unavailable');
    assert.equal(intel.events.length, 0);
    assert.match(describeOutbreakIntelForPrompt(intel), /Live outbreak lookup: unavailable/);
  } finally {
    globalThis.fetch = original;
  }
});

test('getOutbreakIntel returns live events and feeds them to the prompt', async () => {
  const original = globalThis.fetch;
  const xml = wrapXml([item({
    title: 'Rwanda confirms lumpy skin disease outbreak in Musanze',
    link: 'https://a.example/rw-lsd',
    pubDate: 'Fri, 31 Jul 2026 08:00:00 +0000',
    category: 'Africa',
    description: 'Lumpy skin disease reported in cattle.',
  })]);
  globalThis.fetch = (async () => new Response(xml, { status: 200 })) as typeof fetch;
  try {
    const intel = await getOutbreakIntel({ now: new Date('2026-08-02T00:00:00Z'), force: true });
    assert.equal(intel.status, 'live');
    assert.equal(intel.events[0].diseases.includes('Lumpy skin disease'), true);
    const prompt = describeOutbreakIntelForPrompt(intel);
    assert.match(prompt, /Musanze/);
    assert.match(prompt, /not confirmed cases in the farmer herd/);
  } finally {
    globalThis.fetch = original;
  }
});

test('OUTBREAK_INTEL_ENABLED=false disables the lookup entirely', async () => {
  const original = globalThis.fetch;
  let called = 0;
  globalThis.fetch = (async () => { called += 1; return new Response('<rss><item></item></rss>'); }) as unknown as typeof fetch;
  process.env.OUTBREAK_INTEL_ENABLED = 'false';
  try {
    const intel = await getOutbreakIntel({ now: new Date('2026-08-02T00:00:00Z'), force: true });
    assert.equal(intel.status, 'disabled');
    assert.equal(called, 0, 'no network call is made when disabled');
  } finally {
    delete process.env.OUTBREAK_INTEL_ENABLED;
    globalThis.fetch = original;
  }
});
