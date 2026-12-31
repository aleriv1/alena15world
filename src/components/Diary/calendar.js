// Use the publication day on the WordPress site, independent of the reader's time zone.
export function archiveMonths(posts, pageSize) {
  const months = new Map();
  posts.forEach(({ id, date, title }, index) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})(?:T|$)/.exec(date);
    if (!match || !Number.isSafeInteger(id) || id < 1) return;
    const [, year, month, day] = match;
    const key = year + "-" + month;
    const number = Number(day);
    if (+month < 1 || +month > 12 || number < 1) return;
    const length = new Date(Date.UTC(+year, +month, 0)).getUTCDate();
    if (number > length) return;

    if (!months.has(key)) {
      const first = new Date(Date.UTC(+year, +month - 1, 1));
      months.set(key, {
        key,
        first,
        offset: (first.getUTCDay() + 6) % 7,
        length,
        days: new Map(),
        latest: number,
      });
    }
    const group = months.get(key);
    group.latest = Math.max(group.latest, number);
    if (!group.days.has(number)) group.days.set(number, []);
    group.days.get(number).push({
      id,
      title: title?.rendered,
      page: Math.floor(index / pageSize) + 1,
    });
  });
  return [...months.values()].sort((a, b) => b.first - a.first);
}
