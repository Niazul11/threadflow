import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Order, Style, QCInspection, Shipment, TACalendarEvent } from '../types';

export const generateCommercialInvoicePDF = (order: Order, shipment?: Shipment) => {
  const doc = new jsPDF();

  // Header
  doc.setFillColor(15, 27, 60); // Deep Navy
  doc.rect(0, 0, 210, 32, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('THREADFLOW GARMENT EXPORTS LTD.', 14, 18);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('EPZ Industrial Area, Sector 4, Chattogram, Bangladesh | VAT/BIN: 001928341-0102', 14, 25);

  doc.setTextColor(15, 27, 60);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('COMMERCIAL INVOICE', 14, 45);

  // Invoice Meta Box
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Invoice No: ${shipment?.invoiceNumber || 'INV-2026-0182'}`, 140, 45);
  doc.text(`Invoice Date: ${new Date().toISOString().split('T')[0]}`, 140, 52);
  doc.text(`PO Number: ${order.poNumber}`, 140, 59);
  doc.text(`Incoterm: ${order.pricingModel} Chattogram Port`, 140, 66);

  // Buyer Info
  doc.setLineWidth(0.5);
  doc.setDrawColor(220, 220, 225);
  doc.line(14, 72, 196, 72);

  doc.setFont('helvetica', 'bold');
  doc.text('BUYER / IMPORTER:', 14, 80);
  doc.setFont('helvetica', 'normal');
  doc.text(order.buyerName, 14, 87);
  doc.text(`Destination: ${order.destinationPort}`, 14, 94);
  doc.text(`Shipping Mode: ${order.shippingMode}`, 14, 101);

  // Table
  const tableData = [
    [
      '1',
      `${order.styleName} (${order.styleNumber})`,
      order.colorway,
      `${order.totalQuantity.toLocaleString()} pcs`,
      `$${(order.unitPriceUSD || 0).toFixed(2)}`,
      `$${order.totalAmountUSD.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
    ],
  ];

  autoTable(doc, {
    startY: 110,
    head: [['Item #', 'Style Description', 'Colorway', 'Quantity', 'Unit Price (FOB)', 'Total Amount (USD)']],
    body: tableData,
    headStyles: { fillColor: [15, 27, 60], textColor: [255, 255, 255], fontStyle: 'bold' },
    styles: { fontSize: 9.5, cellPadding: 4 },
  });

  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY || 150;

  // Total summary
  doc.setFont('helvetica', 'bold');
  doc.text(`TOTAL AMOUNT (USD): $${order.totalAmountUSD.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 120, finalY + 15);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'italic');
  doc.text('Bank Credentials: HSBC Bangladesh | SWIFT: HSBCBDDH | Account: 001-928371-001', 14, finalY + 30);
  doc.text('Certified that the goods described above are of Bangladesh origin and meet BSCI/WRAP compliance standards.', 14, finalY + 36);

  doc.save(`Commercial_Invoice_${order.poNumber}.pdf`);
};

export const generateQcAqlReportPDF = (qc: QCInspection) => {
  const doc = new jsPDF();

  doc.setFillColor(15, 27, 60);
  doc.rect(0, 0, 210, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('QUALITY CONTROL AQL INSPECTION REPORT', 14, 18);

  doc.setTextColor(15, 27, 60);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');

  doc.text(`Report ID: ${qc.id}`, 14, 38);
  doc.text(`Date: ${qc.date}`, 14, 44);
  doc.text(`PO Number: ${qc.poNumber}`, 14, 50);
  doc.text(`Style Number: ${qc.styleNumber}`, 14, 56);
  doc.text(`Inspector: ${qc.inspectorName}`, 14, 62);

  doc.text(`Standard: ${qc.aqlStandard}`, 120, 38);
  doc.text(`Lot Qty: ${qc.totalBatchQuantity.toLocaleString()} pcs`, 120, 44);
  doc.text(`Sample Inspected: ${qc.sampleSizeInspected} pcs`, 120, 50);

  // Result Badge
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  if (qc.result === 'Pass') {
    doc.setTextColor(16, 124, 65); // Green
    doc.text('VERDICT: PASS', 120, 62);
  } else {
    doc.setTextColor(217, 48, 37); // Red
    doc.text('VERDICT: FAIL / REJECTED', 120, 62);
  }

  doc.setTextColor(15, 27, 60);

  const defectRows = (qc.defects || []).map((d, i) => [
    String(i + 1),
    d.code,
    d.name,
    d.category,
    String(d.count),
    d.locationOnGarment,
  ]);

  autoTable(doc, {
    startY: 72,
    head: [['#', 'Defect Code', 'Description', 'Category', 'Count', 'Location']],
    body: defectRows.length > 0 ? defectRows : [['-', 'N/A', 'No defects identified during sampling', '-', '0', '-']],
    headStyles: { fillColor: [15, 27, 60], textColor: [255, 255, 255] },
  });

  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY || 120;

  if (qc.rootCauseNotes) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('Root Cause Analysis & Corrective Actions:', 14, finalY + 12);
    doc.setFont('helvetica', 'normal');
    doc.text(qc.rootCauseNotes, 14, finalY + 18, { maxWidth: 180 });
  }

  doc.save(`QC_Report_${qc.poNumber}.pdf`);
};

export const generateTaSchedulePDF = (events: TACalendarEvent[], poNumber: string) => {
  const doc = new jsPDF();

  doc.setFillColor(15, 27, 60);
  doc.rect(0, 0, 210, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(`TIME & ACTION (T&A) CALENDAR — ${poNumber}`, 14, 18);

  const filtered = events.filter((e) => e.poNumber === poNumber);

  const rows = filtered.map((e, i) => [
    String(i + 1),
    e.milestoneName,
    e.responsibleDepartment,
    e.plannedDate,
    e.actualDate || '-',
    e.status,
  ]);

  autoTable(doc, {
    startY: 38,
    head: [['#', 'Milestone Task', 'Department', 'Planned Date', 'Actual Date', 'Status']],
    body: rows,
    headStyles: { fillColor: [15, 27, 60], textColor: [255, 255, 255] },
  });

  doc.save(`T_and_A_Calendar_${poNumber}.pdf`);
};
