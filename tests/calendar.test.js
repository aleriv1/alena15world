import assert from "node:assert/strict";
import test from "node:test";
import { archiveMonths } from "../src/components/Diary/calendar.js";

function entry(id, date) {
  return { id, date, title: { rendered: "Запись " + id } };
}

test("latest published month and day come first, skipping gaps and grouping same-day posts", () => {
  const months = archiveMonths([
    entry(5, "2026-03-14T20:20:00"),
    entry(4, "2026-03-14T00:02:00"),
    entry(3, "2026-03-01T22:00:00"),
    entry(2, "2025-12-31T23:59:59"),
  ], 2);
  assert.deepEqual(months.map(m => m.key), ["2026-03", "2025-12"]);
  const march = months[0];
  assert.equal(march.latest, 14);
  assert.equal(march.offset, 6);
  assert.equal(march.length, 31);
  assert.deepEqual(march.days.get(14), [
    { id: 5, title: "Запись 5", page: 1 },
    { id: 4, title: "Запись 4", page: 1 },
  ]);
  assert.equal(march.days.get(1)[0].page, 2);
  assert.equal(months[1].offset, 0);
  assert.equal(months[1].latest, 31);
});

test("the WordPress date stays on its local day, including leap day", () => {
  const [leap] = archiveMonths([entry(1, "2024-02-29T23:50:00-03:00")], 5);
  assert.equal(leap.key, "2024-02");
  assert.equal(leap.offset, 3);
  assert.equal(leap.length, 29);
  assert.equal(leap.latest, 29);
});

test("empty feeds and impossible dates do not produce clickable days", () => {
  assert.deepEqual(archiveMonths([], 5), []);
  assert.deepEqual(archiveMonths([
    entry(8, "2025-02-29"), entry(7, "2026-13-01"), entry(6, null),
    entry(5, "2026-03-00"), entry(-1, "2024-01-02"),
  ], 5), []);
});
