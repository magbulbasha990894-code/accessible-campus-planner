import {solve} from './planner.mjs';
import {sample} from './example.mjs';
const q = selector => document.querySelector(selector);
const field = q('#scenario'), error = q('#error'), results = q('#results'), status = q('#status');

function group(title, values) {
  const heading = document.createElement('h3'), list = document.createElement('ul');
  heading.textContent = title;
  for (const value of values.length ? values : ['None']) {
    const item = document.createElement('li');
    item.textContent = value;
    list.append(item);
  }
  results.append(heading, list);
}
function run() {
  error.textContent = '';
  field.removeAttribute('aria-invalid');
  results.replaceChildren();
  try {
    const input = JSON.parse(field.value);
    const plan = solve(input);
    const names = new Map(input.courses.map(c => [c.id,c]));
    status.textContent = `Priority ${plan.score} · ${plan.credits} of ${input.creditCap} credits · ${plan.sections.length} selected sections`;
    group('Selected classes', plan.sections.map(id => {
      const c = names.get(id);
      return `${c.name}: ${c.meetings.map(m => `${m.day} ${m.start}–${m.end}`).join('; ')}`;
    }));
    group('Conflicts between options', plan.conflicts.map(([a,b]) => `${a} conflicts with ${b}`));
    group('Excluded by unavailable time', plan.unavailable);
    group('Alternative sections of the same course', plan.alternatives.map(ids => ids.join(', ')));
  } catch (e) {
    status.textContent = 'No result. Fix the timetable and try again.';
    error.textContent = e instanceof SyntaxError ? 'That is not valid JSON. Restore the example to see the format.' : e.message;
    field.setAttribute('aria-invalid', 'true');
  }
}
function restore() { field.value = JSON.stringify(sample, null, 2); run(); }
q('form').addEventListener('submit', event => { event.preventDefault(); run(); });
q('#reset').addEventListener('click', restore);
restore();
