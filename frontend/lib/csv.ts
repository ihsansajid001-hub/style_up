type Cell = string | number;

// Text that starts like a formula gets a quote in front, so a spreadsheet does not run it
const toCell = (value: Cell) => {
  const text = typeof value === 'string' && /^[=+\-@\t\r]/.test(value) ? `'${value}` : String(value);
  return `"${text.replace(/"/g, '""')}"`;
};

export const toCsv = (rows: Cell[][]) => rows.map(row => row.map(toCell).join(',')).join('\n');

export function downloadCsv(name: string, rows: Cell[][]) {
  const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${name}-${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
