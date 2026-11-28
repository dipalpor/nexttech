import { jsPDF } from 'jspdf';
import { CONFIG } from './config.js';
import { formatPKR } from './storage.js';

/**
 * Rasterize SVG or PNG logo URL to PNG dataURL for clean jsPDF embedding
 */
async function loadLogoAsPngDataUrl(logoSrc) {
  const tryLoad = (src) =>
    new Promise((resolve) => {
      if (!src) {
        resolve(null);
        return;
      }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const scale = 2;
          const w = img.naturalWidth || 540;
          const h = img.naturalHeight || 120;
          canvas.width = w * scale;
          canvas.height = h * scale;
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve({
            dataUrl: canvas.toDataURL('image/png'),
            aspect: w / h
          });
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });

  const primary = await tryLoad(logoSrc);
  if (primary) return primary;
  return await tryLoad('/assets/nexttech_brand_logo.svg');
}

function formatReadableDate(dateStr) {
  if (!dateStr) return '—';
  const dt = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return dateStr;
  return dt.toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' });
}

function calculateExpiryDate(dateStr) {
  if (!dateStr) return '—';
  const dt = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return '—';
  dt.setDate(dt.getDate() + 7);
  return dt.toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' });
}

function drawBrandedHeader(doc, logoInfo, badgeTitle, subtitleText) {
  const pageWidth = doc.internal.pageSize.getWidth();

  // Sky Blue header background (#0284C7)
  doc.setFillColor(2, 132, 199);
  doc.rect(0, 0, pageWidth, 34, 'F');

  // Accent sky-300 bottom stripe
  doc.setFillColor(125, 211, 252);
  doc.rect(0, 34, pageWidth, 1.8, 'F');

  // White rounded pill for logo
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(14, 5, 76, 24, 2.5, 2.5, 'F');

  if (logoInfo?.dataUrl) {
    const maxW = 70;
    const maxH = 20;
    let drawW = maxW;
    let drawH = maxW / (logoInfo.aspect || 4.5);
    if (drawH > maxH) {
      drawH = maxH;
      drawW = maxH * (logoInfo.aspect || 4.5);
    }
    const x = 14 + (76 - drawW) / 2;
    const y = 5 + (24 - drawH) / 2;
    doc.addImage(logoInfo.dataUrl, 'PNG', x, y, drawW, drawH);
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(2, 132, 199);
    doc.text('NEXT TECH', 20, 19);
  }

  // Right badge
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(pageWidth - 78, 7, 64, 10, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(2, 132, 199);
  doc.text(badgeTitle, pageWidth - 46, 13.5, { align: 'center' });

  // Slogan under badge
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(224, 242, 254);
  doc.text(subtitleText, pageWidth - 14, 24, { align: 'right' });
}

function drawFooter(doc, settings, yPos) {
  const pageWidth = doc.internal.pageSize.getWidth();
  doc.setDrawColor(203, 213, 225);
  doc.line(14, yPos, pageWidth - 14, yPos);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text(`${CONFIG.storeName} — Karachi, Pakistan`, 14, yPos + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(settings.storeAddress || CONFIG.storeInfo.address, 14, yPos + 11);
  doc.text(
    `WhatsApp: +${settings.whatsappNumber || CONFIG.whatsappNumber}  |  Email: ${settings.storeEmail || CONFIG.storeInfo.email}`,
    14,
    yPos + 16
  );
  doc.text(settings.workingHours || CONFIG.storeInfo.workingHours, 14, yPos + 21);

  // Authorized Signature line
  doc.setDrawColor(148, 163, 184);
  doc.line(pageWidth - 68, yPos + 16, pageWidth - 14, yPos + 16);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('AUTHORIZED SIGNATURE / STAMP', pageWidth - 41, yPos + 21, { align: 'center' });
}

function renderInvoicePage(doc, invoiceData, settings, logoInfo) {
  const pageWidth = doc.internal.pageSize.getWidth();
  drawBrandedHeader(doc, logoInfo, 'DIGITAL INVOICE', 'Quality Never Compromise');

  let y = 44;

  // Customer Info & Invoice Meta Cards
  doc.setFillColor(240, 249, 255);
  doc.setDrawColor(186, 230, 253);
  doc.roundedRect(14, y, 92, 32, 2.5, 2.5, 'FD');
  doc.roundedRect(110, y, pageWidth - 124, 32, 2.5, 2.5, 'FD');

  // Left card: Bill To
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(3, 105, 161);
  doc.text('BILLED TO (CUSTOMER)', 18, y + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(invoiceData.customerName?.trim() || 'Walk-in Customer', 18, y + 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text(`Phone: ${invoiceData.customerPhone || '—'}`, 18, y + 19);
  doc.text(`City / Address: ${invoiceData.customerCity || 'Karachi'}`, 18, y + 25);

  // Right card: Invoice details
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(3, 105, 161);
  doc.text('INVOICE / ORDER DETAILS', 114, y + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`Invoice #: ${invoiceData.invoiceNo}`, 114, y + 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text(`Date: ${formatReadableDate(invoiceData.issueDate)}`, 114, y + 19);
  doc.text(`Payment: ${invoiceData.paymentMethod || 'Cash on Delivery'}`, 114, y + 25);

  y += 40;

  // Line Items Table Header
  doc.setFillColor(2, 132, 199);
  doc.roundedRect(14, y, pageWidth - 28, 9, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text('#', 18, y + 6);
  doc.text('PRODUCT / DESCRIPTION', 26, y + 6);
  doc.text('QTY', 132, y + 6, { align: 'center' });
  doc.text('UNIT PRICE', 162, y + 6, { align: 'right' });
  doc.text('AMOUNT', pageWidth - 18, y + 6, { align: 'right' });

  y += 11;

  const items = invoiceData.items || [];
  items.forEach((item, idx) => {
    if (idx % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y - 4, pageWidth - 28, 12, 'F');
    }
    doc.setDrawColor(226, 232, 240);
    doc.line(14, y + 8, pageWidth - 14, y + 8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(String(idx + 1), 18, y + 1.5);

    const titleLines = doc.splitTextToSize(item.name || 'Tech Product', 96);
    doc.text(titleLines[0] || '', 26, y + 1.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    const subMeta = [
      item.category || '',
      item.serialNumber ? `S/N: ${item.serialNumber}` : ''
    ]
      .filter(Boolean)
      .join('  |  ');
    if (subMeta) {
      doc.text(subMeta, 26, y + 6);
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(String(item.quantity || 1), 132, y + 2, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.text(formatPKR(item.unitPrice || 0), 162, y + 2, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.text(formatPKR((Number(item.unitPrice) || 0) * (Number(item.quantity) || 1)), pageWidth - 18, y + 2, {
      align: 'right'
    });

    y += 13;
  });

  y += 4;

  // Totals Card (Right) + Payment Note (Left)
  const subtotal = items.reduce(
    (sum, i) => sum + (Number(i.unitPrice) || 0) * (Number(i.quantity) || 1),
    0
  );
  const deliveryFee = Number(invoiceData.deliveryFee) || 0;
  const discount = Number(invoiceData.discount) || 0;
  const grandTotal = Math.max(0, subtotal + deliveryFee - discount);

  // Payment box on left
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, y, 96, 32, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(2, 132, 199);
  doc.text('PAYMENT & WARRANTY SUMMARY', 18, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Easypaisa: ${settings.easypaisaTitle || CONFIG.payment.easypaisa.accountTitle} (${settings.easypaisaNumber || CONFIG.payment.easypaisa.number})`,
    18,
    y + 12
  );
  doc.text(
    invoiceData.warrantyType === '7days'
      ? `Warranty: 7 Days Check Warranty (Valid till ${calculateExpiryDate(invoiceData.issueDate)})`
      : 'Accessories: Checked & Tested on Delivery (No 7-Day Warranty)',
    18,
    y + 18
  );
  if (invoiceData.notes) {
    const noteLines = doc.splitTextToSize(`Note: ${invoiceData.notes}`, 88);
    doc.text(noteLines[0], 18, y + 24);
  }

  // Totals box on right
  doc.setFillColor(240, 249, 255);
  doc.setDrawColor(186, 230, 253);
  doc.roundedRect(116, y, pageWidth - 130, 32, 2, 2, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text('Subtotal:', 121, y + 7);
  doc.text(formatPKR(subtotal), pageWidth - 18, y + 7, { align: 'right' });

  doc.text('Delivery Fee:', 121, y + 13);
  doc.text(formatPKR(deliveryFee), pageWidth - 18, y + 13, { align: 'right' });

  if (discount > 0) {
    doc.setTextColor(22, 163, 74);
    doc.text('Discount:', 121, y + 19);
    doc.text(`- ${formatPKR(discount)}`, pageWidth - 18, y + 19, { align: 'right' });
  }

  doc.setDrawColor(125, 211, 252);
  doc.line(120, y + 22, pageWidth - 18, y + 22);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(2, 132, 199);
  doc.text('GRAND TOTAL:', 121, y + 29);
  doc.text(formatPKR(grandTotal), pageWidth - 18, y + 29, { align: 'right' });

  drawFooter(doc, settings, 258);
}

function renderWarrantyCardPage(doc, invoiceData, settings, logoInfo) {
  const pageWidth = doc.internal.pageSize.getWidth();
  drawBrandedHeader(doc, logoInfo, 'OFFICIAL WARRANTY CARD', 'Quality Never Compromise');

  let y = 44;

  // Outer card frame
  doc.setDrawColor(2, 132, 199);
  doc.setLineWidth(0.6);
  doc.roundedRect(14, y, pageWidth - 28, 178, 3, 3, 'S');
  doc.setLineWidth(0.2);

  y += 8;

  // Customer & Date cards
  const colW = (pageWidth - 44) / 2;
  doc.setFillColor(240, 249, 255);
  doc.setDrawColor(186, 230, 253);
  doc.roundedRect(20, y, colW, 28, 2, 2, 'FD');
  doc.roundedRect(24 + colW, y, colW, 28, 2, 2, 'FD');

  // Customer Box
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(3, 105, 161);
  doc.text('CUSTOMER NAME', 24, y + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(invoiceData.customerName?.trim() || '_________________________', 24, y + 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Phone: ${invoiceData.customerPhone || '—'}`, 24, y + 19);
  if (invoiceData.customerCity) {
    doc.text(`City: ${invoiceData.customerCity}`, 24, y + 24);
  }

  // Date & Invoice Box
  const rx = 28 + colW;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(3, 105, 161);
  doc.text('PURCHASE / ISSUE DATE', rx, y + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text(formatReadableDate(invoiceData.issueDate), rx, y + 13);

  if (invoiceData.warrantyType === '7days') {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(5, 150, 105);
    doc.text(`Valid Until (7 Days): ${calculateExpiryDate(invoiceData.issueDate)}`, rx, y + 19);
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(180, 83, 9);
    doc.text('Policy: Checked on Delivery Only', rx, y + 19);
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Invoice / Order #: ${invoiceData.invoiceNo}`, rx, y + 24.5);

  y += 34;

  // Product / Model Box
  const productSummary = (invoiceData.items || [])
    .map((item) => {
      const qtyStr = Number(item.quantity) > 1 ? ` (Qty: ${item.quantity})` : '';
      const snStr = item.serialNumber ? ` [S/N: ${item.serialNumber}]` : '';
      return `• ${item.name}${qtyStr}${snStr}`;
    })
    .join('\n');

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(20, y, pageWidth - 40, 34, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('COVERED PRODUCT(S) & SERIAL NUMBER', 24, y + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  const prodLines = doc.splitTextToSize(productSummary || '—', pageWidth - 48);
  doc.text(prodLines.slice(0, 4), 24, y + 13);

  y += 40;

  // Optional Remarks
  if (invoiceData.notes) {
    doc.setFillColor(255, 251, 235);
    doc.setDrawColor(253, 230, 138);
    doc.roundedRect(20, y, pageWidth - 40, 13, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(146, 64, 14);
    doc.text(`Remarks: ${invoiceData.notes}`, 24, y + 8);
    y += 18;
  }

  // Warranty Terms Box
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(20, y, pageWidth - 40, 58, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(2, 132, 199);
  const termsHeading =
    invoiceData.warrantyType === '7days'
      ? '7 DAYS CHECK WARRANTY & 3 DAYS REPLACEMENT POLICY'
      : 'TECH ACCESSORIES POLICY (CHECKED ON DELIVERY)';
  doc.text(termsHeading, 24, y + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(51, 65, 85);

  if (invoiceData.warrantyType === '7days') {
    const terms = [
      '1. 7 Days Check Warranty covers motherboard, RAM, SSD/storage health, display panel, keyboard, Wi-Fi, ports, and original power adapter from the date of delivery.',
      '2. 3 Days Replacement Guarantee applies if the unit arrives damaged in transit or differs from the stated hardware specifications.',
      '3. Exclusions: Physical damage, cracked screen or broken hinges, liquid spills, short circuit / burnt components due to power surge, or tampered warranty seals.',
      '4. Present this Digital Invoice / Order # and Warranty Card on WhatsApp to claim fast technical support or replacement.'
    ];
    let ty = y + 16;
    terms.forEach((line) => {
      const wrapped = doc.splitTextToSize(line, pageWidth - 50);
      doc.text(wrapped, 24, ty);
      ty += wrapped.length * 4.5 + 1.5;
    });
  } else {
    const accTerms = [
      '1. Tech Accessories (chargers, mice, cables, etc.) are thoroughly inspected and tested on delivery.',
      '2. Tech Accessories do NOT carry a 7-day check warranty or 3-day replacement policy after delivery acceptance.'
    ];
    let ty = y + 18;
    accTerms.forEach((line) => {
      const wrapped = doc.splitTextToSize(line, pageWidth - 50);
      doc.text(wrapped, 24, ty);
      ty += wrapped.length * 5 + 3;
    });
  }

  drawFooter(doc, settings, 232);
}

export async function downloadInvoicePdf(invoiceData, settings) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const logoInfo = await loadLogoAsPngDataUrl(
    settings.customLogo || CONFIG.logoUrl || '/assets/nexttech_brand_logo.svg'
  );
  renderInvoicePage(doc, invoiceData, settings, logoInfo);
  const safeNum = (invoiceData.invoiceNo || 'NextTech').replace(/[^a-zA-Z0-9_-]/g, '');
  doc.save(`NextTech_Invoice_${safeNum}.pdf`);
}

export async function downloadWarrantyCardPdf(invoiceData, settings) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const logoInfo = await loadLogoAsPngDataUrl(
    settings.customLogo || CONFIG.logoUrl || '/assets/nexttech_brand_logo.svg'
  );
  renderWarrantyCardPage(doc, invoiceData, settings, logoInfo);
  const safeNum = (invoiceData.invoiceNo || 'NextTech').replace(/[^a-zA-Z0-9_-]/g, '');
  doc.save(`NextTech_Warranty_Card_${safeNum}.pdf`);
}

export async function downloadCombinedInvoiceAndWarrantyPdf(invoiceData, settings) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const logoInfo = await loadLogoAsPngDataUrl(
    settings.customLogo || CONFIG.logoUrl || '/assets/nexttech_brand_logo.svg'
  );
  renderInvoicePage(doc, invoiceData, settings, logoInfo);
  doc.addPage();
  renderWarrantyCardPage(doc, invoiceData, settings, logoInfo);
  const safeNum = (invoiceData.invoiceNo || 'NextTech').replace(/[^a-zA-Z0-9_-]/g, '');
  doc.save(`NextTech_Invoice_&_Warranty_${safeNum}.pdf`);
}
