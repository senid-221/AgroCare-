/**
 * Live outbreak reporting for AgroVet.
 *
 * WOAH WAHIS and FAO EMPRES-i expose no open machine-readable interface
 * (WAHIS sits behind a bot challenge and EMPRES-i serves only its app shell),
 * so AgroCare reads public outbreak *report* feeds instead. Items are treated as
 * news-level signals, never as confirmed surveillance records, and are discarded
 * when they fall outside the freshness window.
 */

export const DEFAULT_OUTBREAK_FEED_URLS = [
  'https://outbreaknewstoday.com/feed/',
];

export type OutbreakEvent = {
  title: string;
  url: string;
  publishedAt: string;
  source: string;
  diseases: string[];
  places: string[];
};

export type OutbreakIntel = {
  status: 'live' | 'stale' | 'no_match' | 'unavailable' | 'disabled';
  fetchedAt: string;
  newestPublishedAt: string | null;
  windowDays: number;
  events: OutbreakEvent[];
  note: string;
};

const DISEASE_TERMS: Array<{ label: string; pattern: RegExp }> = [
  { label: 'Foot-and-mouth disease', pattern: /foot[- ]and[- ]mouth|\bFMD\b/i },
  { label: 'Lumpy skin disease', pattern: /lumpy skin/i },
  { label: 'Peste des petits ruminants', pattern: /peste des petits ruminants|\bPPR\b/i },
  { label: 'Newcastle disease', pattern: /newcastle/i },
  { label: 'Avian influenza', pattern: /avian influenza|bird flu|\bH5N1\b|\bH5\b|\bH9N2\b/i },
  { label: 'African swine fever', pattern: /african swine/i },
  { label: 'Classical swine fever', pattern: /classical swine|hog cholera/i },
  { label: 'Contagious bovine pleuropneumonia', pattern: /pleuropneumonia|\bCBPP\b/i },
  { label: 'Rift Valley fever', pattern: /rift valley fever/i },
  { label: 'Anthrax', pattern: /\banthrax\b/i },
  { label: 'Rabies', pattern: /\brabies\b/i },
  { label: 'Brucellosis', pattern: /brucellosis/i },
  { label: 'Haemorrhagic septicaemia', pattern: /haemorrhagic septicaemia|hemorrhagic septicemia/i },
  { label: 'African horse sickness', pattern: /horse sickness/i },
  { label: 'Swine influenza', pattern: /swine influenza|\bH1N1\b/i },
];

const GEO_TERMS: Array<{ label: string; pattern: RegExp; tier: 1 | 2 }> = [
  { label: 'Rwanda', pattern: /\bRwanda\b/i, tier: 1 },
  { label: 'Burundi', pattern: /\bBurundi\b/i, tier: 1 },
  { label: 'Uganda', pattern: /\bUganda\b/i, tier: 1 },
  { label: 'Kenya', pattern: /\bKenya\b/i, tier: 1 },
  { label: 'Tanzania', pattern: /\bTanzania\b/i, tier: 1 },
  { label: 'Democratic Republic of the Congo', pattern: /Democratic Republic of the Congo|\bDRC\b/i, tier: 1 },
  { label: 'South Sudan', pattern: /South Sudan/i, tier: 1 },
  { label: 'Ethiopia', pattern: /Ethiopia/i, tier: 1 },
  { label: 'East Africa', pattern: /East Africa|Eastern Africa|\bEAC\b/i, tier: 2 },
  { label: 'Africa', pattern: /\bAfrica(n|n's)?\b/i, tier: 2 },
];

const ENTITY_MAP: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  '#8211': '-', '#8212': '-', '#8216': "'", '#8217': "'", '#8220': '"', '#8221': '"', '#038': '&',
};

function decodeEntities(value: string): string {
  return value
    .replace(/&#(\d+);/g, (match, digits) => ENTITY_MAP[`#${digits}`] ?? String.fromCodePoint(Number(digits)))
    .replace(/&([a-z]+);/gi, (match, name) => ENTITY_MAP[name.toLowerCase()] ?? match);
}

function readTag(block: string, tag: string): string {
  const match = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i').exec(block);
  if (!match) return '';
  const raw = match[1].replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, '$1').trim();
  return decodeEntities(raw);
}

function feedLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'outbreak feed';
  }
}

/** Accepts only absolute https links so a malformed feed cannot inject a script URL. */
function safeLink(url: string): string {
  const value = url.trim();
  return /^https:\/\/[^\s"'<>]{5,400}$/.test(value) ? value : '';
}

export function parseOutbreakFeed(xml: string, sourceUrl: string, now: Date, windowDays: number): {
  events: OutbreakEvent[];
  newestPublishedAt: string | null;
} {
  const source = feedLabel(sourceUrl);
  const cutoff = now.getTime() - windowDays * 86_400_000;
  const events: OutbreakEvent[] = [];
  let newestPublishedAt: number | null = null;

  for (const block of xml.split(/<item[\s>]/i).slice(1)) {
    const title = readTag(block, 'title').slice(0, 220);
    const url = safeLink(readTag(block, 'link'));
    const publishedRaw = readTag(block, 'pubDate');
    const categories = [...block.matchAll(/<category[^>]*>([\s\S]*?)<\/category>/gi)]
      .map((match) => decodeEntities(match[1].replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, '$1').trim()))
      .join(' | ');
    const publishedAt = Date.parse(publishedRaw);
    if (!Number.isFinite(publishedAt)) continue;
    newestPublishedAt = Math.max(newestPublishedAt ?? 0, publishedAt);
    if (publishedAt < cutoff || publishedAt > now.getTime() + 86_400_000) continue;
    if (!title || !url) continue;

    const haystack = `${title} ${categories} ${readTag(block, 'description').slice(0, 900)}`;
    const diseases = DISEASE_TERMS.filter((term) => term.pattern.test(haystack)).map((term) => term.label);
    if (!diseases.length) continue;
    const places = GEO_TERMS.filter((geo) => geo.pattern.test(haystack));
    if (!places.length) continue;

    events.push({
      title,
      url,
      publishedAt: new Date(publishedAt).toISOString(),
      source,
      diseases: diseases.slice(0, 4),
      places: places.map((place) => place.label).slice(0, 4),
    });
  }

  const tierOf = (place: string) => GEO_TERMS.find((geo) => geo.label === place)?.tier ?? 2;
  events.sort((a, b) => {
    const proximity = Math.min(...a.places.map(tierOf)) - Math.min(...b.places.map(tierOf));
    if (proximity !== 0) return proximity;
    return Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
  });

  return { events: events.slice(0, 6), newestPublishedAt: newestPublishedAt === null ? null : new Date(newestPublishedAt).toISOString() };
}

const cache = new Map<string, { at: number; value: OutbreakIntel }>();
const CACHE_MS = 30 * 60_000;

function enabled(): boolean {
  return process.env.OUTBREAK_INTEL_ENABLED !== 'false';
}

function windowDays(): number {
  const value = Number(process.env.OUTBREAK_INTEL_WINDOW_DAYS);
  return Number.isFinite(value) && value >= 1 && value <= 180 ? Math.round(value) : 45;
}

function feedUrls(): string[] {
  const configured = (process.env.OUTBREAK_FEED_URLS || '')
    .split(',')
    .map((value) => value.trim())
    .filter((value) => /^https:\/\/[^\s]+$/.test(value));
  return configured.length ? configured.slice(0, 4) : DEFAULT_OUTBREAK_FEED_URLS;
}

async function loadFeed(url: string, now: Date, days: number): Promise<{ events: OutbreakEvent[]; newestPublishedAt: string | null }> {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'AgroCare-OutbreakIntel/1.0 (livestock decision support)', Accept: 'application/rss+xml, application/xml, text/xml' },
    signal: AbortSignal.timeout(12_000),
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`feed responded ${response.status}`);
  const xml = (await response.text()).slice(0, 900_000);
  if (!/<item[\s>]/i.test(xml)) throw new Error('feed contained no items');
  return parseOutbreakFeed(xml, url, now, days);
}

/**
 * Reads public outbreak report feeds. Returns `stale` when the feed is reachable but
 * its newest item is outside the window, so callers never present old news as current.
 */
export async function getOutbreakIntel(options: { now?: Date; force?: boolean } = {}): Promise<OutbreakIntel> {
  const now = options.now ?? new Date();
  const days = windowDays();
  const cacheKey = feedUrls().join('|') + '|' + days;

  if (!enabled()) {
    return { status: 'disabled', fetchedAt: now.toISOString(), newestPublishedAt: null, windowDays: days, events: [], note: 'Outbreak feed lookup disabled by OUTBREAK_INTEL_ENABLED=false.' };
  }
  if (!options.force) {
    const hit = cache.get(cacheKey);
    if (hit && now.getTime() - hit.at < CACHE_MS) return hit.value;
  }

  const settled = await Promise.allSettled(feedUrls().map((url) => loadFeed(url, now, days)));
  const ok = settled.filter((item) => item.status === 'fulfilled').map((item) => item.value as Awaited<ReturnType<typeof loadFeed>>);
  if (!ok.length) {
    const failed: OutbreakIntel = {
      status: 'unavailable', fetchedAt: now.toISOString(), newestPublishedAt: null, windowDays: days, events: [],
      note: 'No outbreak report feed could be reached; no live outbreak signal was used in this assessment.',
    };
    cache.set(cacheKey, { at: now.getTime(), value: failed });
    return failed;
  }

  const events = ok.flatMap((feed) => feed.events);
  const newest = ok.map((feed) => feed.newestPublishedAt).filter((value): value is string => typeof value === 'string')
    .sort((a, b) => Date.parse(b) - Date.parse(a))[0] ?? null;

  let value: OutbreakIntel;
  if (events.length) {
    value = {
      status: 'live', fetchedAt: now.toISOString(), newestPublishedAt: newest, windowDays: days, events,
      note: 'Public outbreak report feeds only. These are news-level reports, not official surveillance records or confirmed cases in this herd.',
    };
  } else if (newest && Date.parse(newest) < now.getTime() - days * 86_400_000) {
    value = {
      status: 'stale', fetchedAt: now.toISOString(), newestPublishedAt: newest, windowDays: days, events: [],
      note: 'The outbreak report feed was reachable but its newest item is older than the reporting window, so no live outbreak signal was used.',
    };
  } else {
    value = {
      status: 'no_match', fetchedAt: now.toISOString(), newestPublishedAt: newest, windowDays: days, events: [],
      note: 'Recent outbreak reports did not mention a livestock disease relevant to this case.',
    };
  }
  cache.set(cacheKey, { at: now.getTime(), value });
  return value;
}

export function describeOutbreakIntelForPrompt(intel: OutbreakIntel): string {
  if (intel.status !== 'live' || !intel.events.length) {
    return `Live outbreak lookup: ${intel.status} (${intel.note})`;
  }
  const lines = intel.events.map((event) =>
    `- ${event.title} | ${event.places.join(', ')} | ${event.diseases.join(', ')} | reported ${event.publishedAt.slice(0, 10)} | ${event.source}`
  );
  return [
    `Live outbreak reports fetched at ${intel.fetchedAt.slice(0, 16)} (window ${intel.windowDays} days, newest item ${intel.newestPublishedAt?.slice(0, 10) ?? 'unknown'}):`,
    ...lines,
    'These are news-level outbreak reports, not confirmed cases in the farmer herd. Mention them only when the disease and species plausibly relate; never claim AgroCare verified a local case.',
  ].join('\n');
}
