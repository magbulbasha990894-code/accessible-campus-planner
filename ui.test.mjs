import test from 'node:test';
import assert from 'node:assert/strict';

// Framework-free integration check: load the real UI module and drive its
// event handlers by means of a small DOM harness. This is not a browser audit.
class Element {
  value = '';
  textContent = '';
  children = [];
  attrs = new Map();
  listeners = new Map();
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  removeAttribute(key) { this.attrs.delete(key); }
  setAttribute(key,value) { this.attrs.set(key,value); }
  addEventListener(key, value) { this.listeners.set(key,value); }
}

test('UI loads demo, announces errors and can restore a good plan', async () => {
  const map = new Map(['#scenario','#error','#results','#status','form','#reset'].map(k => [k,new Element()]));
  globalThis.document = { querySelector: s => map.get(s), createElement: () => new Element() };
  try {
    await import('./ui.mjs');
    assert.match(map.get('#status').textContent, /Priority 22/);
    assert.equal(map.get('#results').children.length, 8);
    map.get('#scenario').value = '{x: bad';
    let prevented = false;
    map.get('form').listeners.get('submit')({preventDefault() { prevented = true; }});
    assert.equal(prevented, true);
    assert.match(map.get('#error').textContent, /not valid JSON/);
    assert.equal(map.get('#scenario').attrs.get('aria-invalid'), 'true');
    assert.equal(map.get('#results').children.length, 0);
    map.get('#reset').listeners.get('click')();
    assert.equal(map.get('#error').textContent, '');
    assert.match(map.get('#status').textContent, /Priority 22/);
    assert.equal(map.get('#scenario').attrs.has('aria-invalid'), false);
  } finally {
    delete globalThis.document;
  }
});
