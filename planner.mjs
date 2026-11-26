/** Exact portfolio planner for a small weekly timetable. All slots are campus-local. */
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MAX_COURSES = 16;
const MAX_COMBINATIONS = 400000;
function integer(n, low, high, field) {
  if (!Number.isInteger(n) || n < low || n > high)
    throw new Error(`${field} must be a whole number from ${low} to ${high}.`);
}
function minutes(raw) {
  if (typeof raw !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(raw))
    throw new Error('Use 24-hour HH:MM times.');
  const [h, m] = raw.split(':').map(Number);
  return h * 60 + m;
}
function meeting(raw, buffer) {
  if (!raw || !DAYS.includes(raw.day)) throw new Error('Meeting day must be Mon–Sun.');
  const start = minutes(raw.start), end = minutes(raw.end);
  if (end <= start) throw new Error('A meeting must end after it starts on the same day.');
  return { day: raw.day, start, end, reservedEnd: Math.min(1440, end + buffer) };
}
function clash(a, b) {
  return a.day === b.day && a.start < b.reservedEnd && b.start < a.reservedEnd;
}
function sortById(a, b) {
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}
function normalize(input) {
  if (!input || !Array.isArray(input.courses) || input.courses.length > MAX_COURSES)
    throw new Error(`Provide at most ${MAX_COURSES} course options.`);
  if (!Array.isArray(input.unavailable) || input.unavailable.length > 30)
    throw new Error('Provide an unavailable list with at most 30 time blocks.');
  integer(input.creditCap, 1, 40, 'Credit cap');
  integer(input.travelMinutes, 0, 90, 'Travel buffer');
  const ids = new Set();
  const unavailable = input.unavailable.map(x => meeting(x, 0));
  const courses = input.courses.map(c => {
    if (!c || typeof c.id !== 'string' || !/^[A-Za-z0-9-]{1,32}$/.test(c.id) || ids.has(c.id))
      throw new Error('Course section IDs must be unique, with 1–32 letters, digits or hyphens.');
    ids.add(c.id);
    if (typeof c.name !== 'string' || typeof c.group !== 'string' || !c.group.trim()
      || !c.name.trim() || !Array.isArray(c.meetings) || !c.meetings.length || c.meetings.length > 7)
      throw new Error('Every item needs a name, a course group and 1–7 meetings.');
    integer(c.priority, 0, 100, 'Priority');
    integer(c.credits, 1, 20, 'Course credits');
    const times = c.meetings.map(x => meeting(x, input.travelMinutes));
    if (times.some((m, i) => times.slice(0, i).some(n => clash(m, n))))
      throw new Error(`${c.id} has internal clashes or insufficient travel time.`);
    return {...c, meetings: times};
  }).sort(sortById);
  const grouped = Map.groupBy ? Map.groupBy(courses, c => c.group) :
    courses.reduce((m, c) => m.set(c.group, [...(m.get(c.group) || []), c]), new Map());
  const combos = [...grouped.values()].reduce((n, list) => n * (list.length + 1), 1);
  if (combos > MAX_COMBINATIONS) throw new Error('Search is too large; trim the section list.');
  return {courses, groups: [...grouped.values()], unavailable};
}

export function solve(input) {
  const { courses, groups, unavailable } = normalize(input);
  const unavailableIds = new Set(courses.filter(c => c.meetings.some(
    a => unavailable.some(b => clash({ ...a, reservedEnd: a.end }, b)))).map(c => c.id));
  const conflicts = courses.flatMap((a, i) => courses.slice(i + 1).flatMap(b =>
    a.group !== b.group && a.meetings.some(x => b.meetings.some(y => clash(x,y)))
      ? [[a.id, b.id]] : []));
  const peers = new Map(courses.map(c => [c.id, new Set()]));
  for (const [a, b] of conflicts) { peers.get(a).add(b); peers.get(b).add(a); }
  const ceil = Array(groups.length + 1).fill(0);
  for (let i = groups.length - 1; i >= 0; --i)
    ceil[i] = ceil[i + 1] + Math.max(0, ...groups[i].map(c => c.priority));
  function preferable(a, b) {
    return a.score > b.score || (a.score === b.score && (a.credits > b.credits ||
      (a.credits === b.credits && a.sections.join(',') < b.sections.join(','))));
  }
  let best = {sections: [], score: 0, credits: 0}, explored = 0;
  const selected = [];
  function search(i, score, credits) {
    if (score + ceil[i] < best.score) return;
    if (i === groups.length) {
      explored++;
      const candidate = { sections: [...selected].sort(), score, credits };
      if (preferable(candidate, best)) best = candidate;
      return;
    }
    for (const c of groups[i]) {
      if (credits + c.credits > input.creditCap || unavailableIds.has(c.id)
          || selected.some(id => peers.get(c.id).has(id))) continue;
      selected.push(c.id);
      search(i + 1, score + c.priority, credits + c.credits);
      selected.pop();
    }
    search(i + 1, score, credits);
  }
  search(0, 0, 0);
  return { ...best, explored, conflicts, unavailable: [...unavailableIds],
    alternatives: groups.filter(g => g.length > 1).map(g => g.map(c => c.id)) };
}
