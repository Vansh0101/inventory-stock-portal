const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

// Loads the REAL script.js with a fake browser (document, localStorage, alert)
function loadApp(saved) {
  const els = {}, storage = {}, alerts = [];
  if (saved) storage.inventory = saved;
  const ctx = {
    document: {
      getElementById: id => (els[id] = els[id] || { value: '', textContent: '', innerHTML: '' })
    },
    localStorage: {
      getItem: k => (k in storage ? storage[k] : null),
      setItem: (k, v) => { storage[k] = v; }
    },
    alert: m => alerts.push(m)
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'script.js'), 'utf8'), ctx);
  return { ctx, els, storage, alerts, inv: () => vm.runInContext('inventory', ctx) };
}

function setVal(app, vals) {
  for (const k in vals) app.ctx.document.getElementById(k).value = String(vals[k]);
}
function addItem(app, name, qty = 10, thr = 2, cat = 'Consumables') {
  setVal(app, { itemName: name, category: cat, quantity: qty, threshold: thr });
  app.ctx.registerItem();
}
function move(app, fn, id, qty) {
  setVal(app, { stockItemId: id, stockQty: qty });
  app.ctx[fn]();
}

let failed = 0;
function test(name, fn) {
  try { fn(); console.log('✅ ' + name); }
  catch (e) { failed++; console.log('❌ ' + name + ' -> ' + e.message); }
}

test('Registration stores item with all fields', () => {
  const app = loadApp();
  addItem(app, 'Mouse', 50, 10, 'Computer Accessories');
  const it = app.inv()[0];
  assert.strictEqual(app.inv().length, 1);
  assert.strictEqual(it.name, 'Mouse');
  assert.strictEqual(it.quantity, 50);
  assert.strictEqual(it.threshold, 10);
  assert.ok(it.id.startsWith('ITM'));
});

test('Item IDs are unique across 200 items', () => {
  const app = loadApp();
  for (let i = 0; i < 200; i++) addItem(app, 'Item' + i);
  const ids = new Set(app.inv().map(i => i.id));
  assert.strictEqual(ids.size, 200);
});

test('Duplicate item is rejected', () => {
  const app = loadApp();
  addItem(app, 'Mouse');
  addItem(app, 'mouse');
  assert.strictEqual(app.inv().length, 1);
});

test('Invalid numeric input is rejected', () => {
  const app = loadApp();
  addItem(app, 'Cable', -5, 2);
  addItem(app, 'Router', 'abc', 2);
  assert.strictEqual(app.inv().length, 0);
});

test('Stock-in increases quantity', () => {
  const app = loadApp();
  addItem(app, 'Mouse', 50);
  move(app, 'stockIn', app.inv()[0].id, 10);
  assert.strictEqual(app.inv()[0].quantity, 60);
});

test('Stock-in rejects zero/invalid quantity', () => {
  const app = loadApp();
  addItem(app, 'Mouse', 50);
  move(app, 'stockIn', app.inv()[0].id, 0);
  move(app, 'stockIn', app.inv()[0].id, 'abc');
  assert.strictEqual(app.inv()[0].quantity, 50);
});

test('Stock-out decreases quantity', () => {
  const app = loadApp();
  addItem(app, 'Mouse', 50);
  move(app, 'stockOut', app.inv()[0].id, 20);
  assert.strictEqual(app.inv()[0].quantity, 30);
});

test('Stock-out above available quantity is blocked', () => {
  const app = loadApp();
  addItem(app, 'Mouse', 50);
  move(app, 'stockOut', app.inv()[0].id, 100);
  assert.strictEqual(app.inv()[0].quantity, 50);
  assert.ok(app.alerts.some(a => a.includes('Insufficient')));
});

test('Low-stock alert shows when quantity <= threshold', () => {
  const app = loadApp();
  addItem(app, 'Switch', 5, 5);
  assert.ok(app.els.alertContainer.innerHTML.includes('Low Stock Alert'));
  assert.strictEqual(app.els.lowStockCount.textContent, 1);
});

test('No low-stock alert when quantity > threshold', () => {
  const app = loadApp();
  addItem(app, 'Switch', 20, 5);
  assert.strictEqual(app.els.alertContainer.innerHTML, '');
});

test('Data persists after refresh (localStorage)', () => {
  const app = loadApp();
  addItem(app, 'Mouse', 50);
  const reloaded = loadApp(app.storage.inventory);
  assert.strictEqual(reloaded.inv().length, 1);
  assert.strictEqual(reloaded.inv()[0].name, 'Mouse');
  assert.strictEqual(reloaded.els.totalItems.textContent, 1);
});

console.log(failed ? `\n${failed} TEST(S) FAILED` : '\nALL TESTS PASSED');
process.exit(failed ? 1 : 0);