const DAY = 86400000;

export function parseTravelDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? date : null;
}

export function validateKuschelwochenPeriods(periods) {
  if (!Array.isArray(periods) || periods.length > 100) throw new Error("Bitte höchstens 100 Aktionszeiträume angeben.");
  const parsed = periods.map((period) => {
    const startDate = parseTravelDate(period?.startDate);
    const endDate = parseTravelDate(period?.endDate);
    if (!startDate || !endDate || endDate <= startDate) throw new Error("Jeder Zeitraum benötigt ein gültiges Startdatum und ein späteres Enddatum.");
    if ((endDate - startDate) / DAY < 7) throw new Error("Ein Aktionszeitraum muss mindestens sieben Nächte umfassen.");
    return { startDate, endDate };
  }).sort((a, b) => a.startDate - b.startDate);
  if (parsed.some((period, index) => index > 0 && period.startDate < parsed[index - 1].endDate)) {
    throw new Error("Aktionszeiträume dürfen sich nicht überschneiden.");
  }
  return parsed;
}

// Uses existing nightly prices only. Never combines this with Last Minute.
//
// Every full week (7 nights) of the stay that lies inside one Kuschelwochen
// period gives one free night, so 7 → 6, 14 → 12, and a longer stay that only
// partly overlaps a period still gets the free nights for its full weeks there
// (e.g. 01.–31.03. with the period ending 19.03.: 18 nights inside → 2 weeks).
// The free night is worth 1/7 of the nightly prices of its week.
export function applyKuschelwochen({ enabled, start, end, periods, breakdown }) {
  const nights = Math.round((end - start) / DAY);
  if (!enabled || nights < 7 || breakdown.length !== nights || !periods?.length) return null;

  // Nights inside a period, grouped per period (weeks never span two periods).
  const groups = periods.map((period) => {
    const from = new Date(period.startDate);
    const to = new Date(period.endDate);
    const indexes = [];
    for (let i = 0; i < nights; i++) {
      const night = new Date(start.getTime() + i * DAY);
      if (night >= from && night < to) indexes.push(i);
    }
    return indexes;
  });

  const cents = breakdown.map((row) => Math.round(row.base * 100));
  const discounts = new Array(nights).fill(0);
  let freeNights = 0;
  for (const indexes of groups) {
    for (let w = 0; w + 7 <= indexes.length; w += 7) {
      const week = indexes.slice(w, w + 7);
      const weekCents = week.map((i) => cents[i]);
      const saving = Math.round(weekCents.reduce((sum, value) => sum + value, 0) / 7);
      // Largest-remainder allocation keeps the per-night breakdown exact to the cent.
      const share = weekCents.map((value) => Math.floor(value / 7));
      const remainder = saving - share.reduce((sum, value) => sum + value, 0);
      const order = weekCents.map((value, k) => ({ k, fraction: value % 7 }))
        .sort((a, b) => b.fraction - a.fraction || a.k - b.k);
      for (let r = 0; r < remainder; r++) share[order[r].k]++;
      week.forEach((i, k) => { discounts[i] = share[k]; });
      freeNights++;
    }
  }
  if (!freeNights) return null;

  const savingCents = discounts.reduce((sum, value) => sum + value, 0);
  const lastMinuteCents = breakdown.reduce((sum, row) => sum + Math.round(row.discountAmount * 100), 0);
  if (savingCents <= 0 || savingCents < lastMinuteCents) return null;

  breakdown.forEach((row, index) => {
    const inWeek = discounts[index] > 0;
    row.discountType = inWeek ? "KUSCHELWOCHEN" : null;
    row.discountValue = inWeek ? freeNights : 0;
    row.discountAmount = discounts[index] / 100;
    row.discount = 0;
    row.price = (cents[index] - discounts[index]) / 100;
  });
  return { freeNights, paidNights: nights - freeNights, amount: savingCents / 100 };
}
