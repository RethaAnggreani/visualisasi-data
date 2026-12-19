// AirPassengers: source values are in thousands; internal values use passengers.
export const years = Array.from({ length: 12 }, (_, i) => 1949 + i);
export const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];
export const quarterNames = { Q1: 'Triwulan 1', Q2: 'Triwulan 2', Q3: 'Triwulan 3', Q4: 'Triwulan 4' };
export const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const sourceMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function parseCSV(text) {
  const lines = text.replace(/^\uFEFF/, '').trim().split(/\r?\n/);
  if (lines.shift() !== 'year,month,passengers') throw new Error('Kolom CSV penerbangan tidak sesuai.');
  const seen = new Set();
  const rows = lines.map(line => {
    const fields = line.split(',');
    if (fields.length !== 3) throw new Error('Baris CSV tidak valid.');
    const [yearText, monthText, countText] = fields;
    const year = Number(yearText);
    const month = sourceMonths.indexOf(monthText) + 1;
    const passengers = Number(countText) * 1000;
    const key = `${year}-${month}`;
    if (!years.includes(year) || month < 1 || !Number.isSafeInteger(passengers) || passengers <= 0 || seen.has(key)) throw new Error('Dataset berisi nilai tidak valid atau bulan duplikat.');
    seen.add(key);
    return { year, month, quarter: `Q${Math.ceil(month / 3)}`, passengers };
  });
  if (!rows.length) throw new Error('Dataset kosong.');
  return rows;
}
export function validateDataset(rows) {
  if (rows.length !== 144 || years.some(year => selectRows(rows, year).length !== 12)) throw new Error('Dataset tidak lengkap: diperlukan 12 bulan untuk setiap tahun 1949–1960.');
}
export const selectRows = (rows, year, quarter = 'all') => rows.filter(r => r.year === Number(year) && (quarter === 'all' || r.quarter === quarter));
export const sumPassengers = rows => rows.reduce((sum, r) => sum + r.passengers, 0);
export const meanPassengers = rows => rows.length ? sumPassengers(rows) / rows.length : 0;
export function composition(rows, quarter = 'all') {
  return quarter === 'all'
    ? quarters.map(key => ({ key, label: quarterNames[key], value: sumPassengers(rows.filter(r => r.quarter === key)) }))
    : rows.map(r => ({ key: r.quarter, label: months[r.month - 1], value: r.passengers }));
}
export function annualChange(rows, row) {
  const previous = rows.find(r => r.year === row.year - 1 && r.month === row.month);
  return previous ? (row.passengers / previous.passengers - 1) * 100 : null;
}
export function toCSV(rows) {
  // Keep the original schema and source unit (thousands) for interoperability.
  return '\uFEFFyear,month,passengers\r\n' + rows.map(r => [r.year, sourceMonths[r.month - 1], r.passengers / 1000].join(',')).join('\r\n');
}