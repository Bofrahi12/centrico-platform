// Immersive tour data-layer tests (2026-12-13).
// Run: npx tsx tests/immersive-tour.ts
import assert from 'node:assert';
import { PHOTO_ROOMS, orderUnitPhotos } from '../lib/editorial';
import { buildTour, TOUR_TOP5_UNITS, TOUR_UNITS, tourEnabledForUnit } from '../lib/tour';

let passed = 0;
const check = (name: string, fn: () => void) => {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
};

const photosFor = (slug: string) =>
  orderUnitPhotos(
    slug,
    Object.keys(PHOTO_ROOMS[slug]).map((n) => ({
      url: `/media/units/${slug}-${n}.jpg`,
      alt: '',
    })),
  );

// 2026-12-13 Booking photos: every unit now has a bathroom photo.
const NO_BATHROOM: string[] = [];
// Entrance added 2026-12-13 for C3/C4/C11 (own numbered door, Booking).
const NO_ENTRANCE = [
  'centrico-5', 'centrico-7', 'centrico-8',
  'centrico-10', 'centrico-12', 'centrico-14',
];

for (let n = 1; n <= 17; n += 1) {
  const slug = `centrico-${n}`;
  check(`${slug}: tour builds, living+bedroom cards, honest rooms`, () => {
    const tour = buildTour(photosFor(slug), 'fr', `Centrico ${n}`);
    assert.ok(tour, 'tour must exist for classified photos');
    const rooms = tour!.rooms.map((r) => r.room);
    assert.ok(rooms.includes('living') && rooms.includes('bedroom'));
    // Every card photo belongs to this unit — never substituted.
    for (const r of tour!.rooms) assert.ok(r.url.includes(`${slug}-`), r.url);
    assert.ok(tour!.opener.url.includes(`${slug}-`));
    assert.ok(tour!.living.url.includes(`${slug}-`));
    if (NO_BATHROOM.includes(slug)) assert.ok(!rooms.includes('bathroom'), 'no bathroom card');
    else assert.ok(rooms.includes('bathroom'));
    if (slug === 'centrico-6') assert.ok(rooms.includes('kitchen'), 'kitchen card (Booking photo 2026-12-13)');
    if (NO_ENTRANCE.includes(slug)) {
      assert.notEqual(tour!.opener.room, 'entrance');
      assert.ok(['terrace', 'living'].includes(tour!.opener.room));
    } else {
      assert.equal(tour!.opener.room, 'entrance');
    }
    // Opener and living settle are different photos when the unit has
    // the photos for it (all 17 do: entrance/terrace or 2nd living).
    assert.notEqual(tour!.opener.url, tour!.living.url);
  });
}

check('admin-uploaded (unclassified) photos disable the tour', () => {
  const photos = orderUnitPhotos('centrico-2', [
    { url: '/api/photos/abc123.jpg', alt: '' },
    { url: '/media/units/centrico-2-1.jpg', alt: '' },
  ]);
  assert.equal(buildTour(photos, 'fr', 'Centrico 2'), null);
});

check('empty photo set disables the tour', () => {
  assert.equal(buildTour([], 'fr', 'Centrico 2'), null);
});

check('labels localize FR/AR/EN/ES', () => {
  const fr = buildTour(photosFor('centrico-2'), 'fr', 'Centrico 2')!;
  const ar = buildTour(photosFor('centrico-2'), 'ar', 'سنتريكو 2')!;
  const en = buildTour(photosFor('centrico-2'), 'en', 'Centrico 2')!;
  const es = buildTour(photosFor('centrico-2'), 'es', 'Centrico 2')!;
  assert.equal(fr.rooms[0].label, 'Séjour');
  assert.equal(ar.rooms[0].label, 'الصالون');
  assert.equal(en.rooms[0].label, 'Living room');
  assert.equal(es.rooms[0].label, 'Salón');
});


check('tour expanded to all 17 units (Phase 3, 2026-12-14)', () => {
  assert.equal(TOUR_UNITS.size, 17);
  for (let n = 1; n <= 17; n += 1) {
    assert.equal(tourEnabledForUnit(`centrico-${n}`), true, `centrico-${n}`);
  }
  assert.equal(tourEnabledForUnit('centrico-18'), false);
  assert.equal(tourEnabledForUnit('unknown'), false);
});

check('missing rooms get no card, never substituted (all 17)', () => {
  // Entrance missing C5/C7/C8/C10/C12/C14: no entrance card, opener is
  // terrace/living with its real label. Every card photo is the unit's own.
  for (let n = 1; n <= 17; n += 1) {
    const slug = `centrico-${n}`;
    const tour = buildTour(photosFor(slug), 'fr', `Centrico ${n}`)!;
    const rooms = tour.rooms.map((r) => r.room);
    if (NO_ENTRANCE.includes(slug)) assert.ok(!rooms.includes('entrance'), slug);
    else assert.ok(rooms.includes('entrance'), slug);
    assert.equal(new Set(rooms).size, rooms.length, `${slug} duplicate room card`);
    for (const r of tour.rooms) assert.ok(r.url.startsWith(`/media/units/${slug}-`), r.url);
  }
});

check('feature-flag rollback: IMMERSIVE_TOUR=top5 and =off', () => {
  const prev = process.env.IMMERSIVE_TOUR;
  try {
    process.env.IMMERSIVE_TOUR = 'top5';
    assert.deepEqual([...TOUR_TOP5_UNITS].sort(),
      ['centrico-1', 'centrico-15', 'centrico-16', 'centrico-17', 'centrico-2']);
    for (let n = 1; n <= 17; n += 1) {
      const slug = `centrico-${n}`;
      assert.equal(tourEnabledForUnit(slug), TOUR_TOP5_UNITS.has(slug), slug);
    }
    process.env.IMMERSIVE_TOUR = 'off';
    for (let n = 1; n <= 17; n += 1)
      assert.equal(tourEnabledForUnit(`centrico-${n}`), false);
  } finally {
    if (prev === undefined) delete process.env.IMMERSIVE_TOUR;
    else process.env.IMMERSIVE_TOUR = prev;
  }
});

console.log(`\n${passed} passed, 0 failed`);
