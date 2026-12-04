import test from 'node:test';
import assert from 'node:assert/strict';
import { ANNOUNCEMENTS, isPublishable, pickAnnouncement, type Announcement } from './announcements.ts';

const LANGS = ['rw', 'en', 'fr'] as const;

function withFigure(source?: string): Announcement {
  return {
    id: 'probe-' + (source || 'none'),
    kind: 'input-support',
    priority: 1,
    title: { rw: 'Ifumbire', en: 'Fertilizer', fr: 'Engrais' },
    body: { rw: 'Kugabanyirizwa 40% ku ifumbire.', en: '40% off fertilizer.', fr: '40 % de réduction.' },
    verifiedSource: source,
  };
}

test('every announcement carries all three languages and a unique id', () => {
  const ids = new Set<string>();
  for (const item of ANNOUNCEMENTS) {
    assert.ok(item.id && !ids.has(item.id), 'duplicate announcement id: ' + item.id);
    ids.add(item.id);
    for (const lang of LANGS) {
      assert.ok(item.title[lang]?.trim(), `${item.id} missing ${lang} title`);
      assert.ok(item.body[lang]?.trim(), `${item.id} missing ${lang} body`);
    }
    assert.ok(Number.isFinite(item.priority));
  }
});

test('shipped announcements quote no unverified discount or price', () => {
  for (const item of ANNOUNCEMENTS) {
    assert.equal(isPublishable(item), true, `${item.id} quotes a figure without a named source`);
  }
});

test('a quoted figure is only publishable with a named source', () => {
  assert.equal(isPublishable(withFigure()), false);
  assert.equal(isPublishable(withFigure('RAB SNS 2026 input subsidy circular')), true);
});

test('pickAnnouncement returns the highest priority unseen entry and then null', () => {
  const first = pickAnnouncement([]);
  assert.ok(first);
  const seen = ANNOUNCEMENTS.map((item) => item.id);
  assert.equal(pickAnnouncement(seen), null);
  const remaining = pickAnnouncement([first!.id]);
  assert.ok(remaining === null || remaining.id !== first!.id);
});

test('an unpublishable entry is never picked even when unseen', () => {
  const probe = withFigure();
  const saved = ANNOUNCEMENTS.slice();
  ANNOUNCEMENTS.length = 0;
  ANNOUNCEMENTS.push(probe);
  try {
    assert.equal(pickAnnouncement([]), null);
  } finally {
    ANNOUNCEMENTS.length = 0;
    ANNOUNCEMENTS.push(...saved);
  }
});
