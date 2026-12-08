const pad = (n) => String(n).padStart(2, '0');

export function localDate(date) {
  return `${String(date.getFullYear()).padStart(4, '0')}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export function occurrenceTime(rule, index) {
  const anchor = new Date(rule.time);
  if (rule.startDate) {
    const [year, month, day] = rule.startDate.split('-').map(Number);
    anchor.setFullYear(year, month - 1, day);
  }
  if (rule.period === 'weekly' || rule.period === 'biweekly') {
    anchor.setDate(anchor.getDate() + index * (rule.period === 'weekly' ? 7 : 14));
  } else {
    const day = anchor.getDate();
    anchor.setDate(1);
    anchor.setMonth(anchor.getMonth() + index);
    const last = new Date(anchor);
    last.setFullYear(anchor.getFullYear(), anchor.getMonth() + 1, 0);
    const lastDay = last.getDate();
    anchor.setDate(Math.min(day, lastDay));
  }
  return anchor.getTime();
}

export function dueOccurrences(rule, now) {
  const occurrences = [];
  let index = rule.nextIndex;
  while (true) {
    const time = occurrenceTime(rule, index);
    if (!Number.isFinite(time) || time > now || (rule.endDate && localDate(new Date(time)) > rule.endDate)) break;
    occurrences.push({ index, time });
    index++;
  }
  return occurrences;
}

export function futureOccurrences(rule, now, end) {
  const occurrences = [];
  let index = rule.nextIndex;
  while (true) {
    const time = occurrenceTime(rule, index);
    if (!Number.isFinite(time) || time >= end || (rule.endDate && localDate(new Date(time)) > rule.endDate)) break;
    if (time > now) occurrences.push({ index, time });
    index++;
  }
  return occurrences;
}

export function firstIndexAfter(rule, now) {
  const anchor = new Date(occurrenceTime(rule, 0));
  const today = new Date(now);
  let index = rule.period === 'weekly' || rule.period === 'biweekly'
    ? Math.max(0, Math.floor((Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
      - Date.UTC(anchor.getFullYear(), anchor.getMonth(), anchor.getDate()))
      / ((rule.period === 'weekly' ? 7 : 14) * 86400000)) - 1)
    : Math.max(0, (today.getFullYear() - anchor.getFullYear()) * 12 + today.getMonth() - anchor.getMonth() - 1);
  while (occurrenceTime(rule, index) <= now) index++;
  return index;
}
