import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { years, quarters, parseCSV, validateDataset, selectRows, sumPassengers, meanPassengers, composition, annualChange, toCSV } from '../data.js';
const rows = parseCSV(await readFile(new URL('../data/flights.csv', import.meta.url), 'utf8'));

test('dataset asli lengkap: 144 bulan unik, 12 tahun, tanpa nilai hilang', () => {
  validateDataset(rows); assert.equal(rows.length, 144);
  assert.equal(new Set(rows.map(r => `${r.year}-${r.month}`)).size, 144);
  years.forEach(y => assert.equal(selectRows(rows, y).length, 12));
  assert.deepEqual(rows[0], { year: 1949, month: 1, quarter: 'Q1', passengers: 112000 });
});
test('konversi ribuan dan agregasi tahunan/triwulan cocok dengan nilai sumber', () => {
  assert.equal(sumPassengers(selectRows(rows, 1949)), 1520000);
  assert.equal(sumPassengers(selectRows(rows, 1960)), 5714000);
  assert.equal(sumPassengers(selectRows(rows, 1960, 'Q3')), 1736000);
  assert.ok(Math.abs(meanPassengers(selectRows(rows, 1960)) - 5714000 / 12) < 1e-8);
});
test('pie mempertahankan total penumpang di semua tahun dan filter', () => {
  for (const y of years) for (const q of ['all', ...quarters]) {
    const scoped = selectRows(rows, y, q), slices = composition(scoped, q);
    assert.equal(slices.length, q === 'all' ? 4 : 3);
    assert.equal(slices.reduce((n, s) => n + s.value, 0), sumPassengers(scoped));
    assert.ok(slices.every(s => s.value > 0));
  }
});
test('YoY memakai bulan yang sama; 1949 tidak memiliki data pembanding', () => {
  assert.equal(annualChange(rows, rows[0]), null);
  const july = rows.find(r => r.year === 1960 && r.month === 7);
  assert.equal(july.passengers, 622000);
  assert.ok(Math.abs(annualChange(rows, july) - (622 / 548 - 1) * 100) < 1e-9);
});
test('CSV ekspor mempertahankan skema dan satuan asli serta hanya cakupan filter', () => {
  const scoped = selectRows(rows, 1960, 'Q3'), csv = toCSV(scoped);
  assert.equal(csv.split('\r\n').length, 4);
  assert.match(csv, /1960,July,622/); assert.doesNotMatch(csv, /January/);
  assert.deepEqual(parseCSV(csv), scoped);
  assert.deepEqual(parseCSV(toCSV(rows)), rows);
});
test('header salah, angka rusak, duplikat, dan dataset tidak lengkap ditolak', () => {
  assert.throws(() => parseCSV('wrong,header\nx,y'));
  assert.throws(() => parseCSV('year,month,passengers\n1960,July,NaN'));
  assert.throws(() => parseCSV('year,month,passengers\n1960,July,622\n1960,July,622'));
  assert.throws(() => validateDataset(rows.slice(1)));
});