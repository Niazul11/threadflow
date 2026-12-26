// Builds a CSV file that opens correctly in Excel and Google Sheets.
import type { Order } from '../types';

function cell(value: string | number): string {
  let text = String(value);
  // A text cell that starts like a formula would be run by the spreadsheet, so a quote mark makes it plain text.
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function ordersToCsv(orders: Order[]): string {
  const header = ['PO number', 'Buyer', 'Style number', 'Style name', 'Colour', 'Order date', 'Ship date', 'Ordered', 'Sewn',
    'Passed QC', 'Shipped', 'Unit price', 'Currency', 'Order value', 'Stage', 'Late'];
  const rows = orders.map((o) => [o.poNumber, o.buyerName, o.styleNumber, o.styleName, o.colorway, o.orderDate, o.shipDate,
    o.totalQuantity, o.completedQuantity, o.passedQcQuantity, o.shippedQuantity, o.unitPrice, o.currency, o.totalAmount,
    o.stage, o.late ? 'Yes' : 'No']);
  return [header, ...rows].map((row) => row.map(cell).join(',')).join('\r\n');
}

export function downloadCsv(name: string, csv: string) {
  // The first character tells Excel that the file is UTF-8.
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
