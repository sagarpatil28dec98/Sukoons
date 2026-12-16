/**
 * Minimal pure-JS PDF 1.4 generator for creating real downloadable study guides
 * without external dependencies.
 */
function sanitizePdfText(text) {
  return String(text || '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLines(text, maxChars = 84) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current += ' ' + w;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function buildSimplePdf({ title, subtitle, sections }) {
  const contentLines = [];
  contentLines.push('BT');
  contentLines.push('/F2 18 Tf');
  contentLines.push('50 755 Td');
  contentLines.push(`(${sanitizePdfText(title)}) Tj`);
  contentLines.push('/F1 11 Tf');
  contentLines.push('0 -22 Td');
  contentLines.push(`(${sanitizePdfText(subtitle)}) Tj`);

  let yOffset = -28;
  for (const sec of sections) {
    contentLines.push('/F2 13 Tf');
    contentLines.push(`0 ${yOffset} Td`);
    contentLines.push(`(${sanitizePdfText(sec.heading)}) Tj`);
    yOffset = -18;
    contentLines.push('/F1 10.5 Tf');
    for (const item of sec.lines) {
      const wrapped = wrapLines(item, 82);
      for (const line of wrapped) {
        contentLines.push(`0 ${yOffset} Td`);
        contentLines.push(`(${sanitizePdfText(line)}) Tj`);
        yOffset = -15;
      }
      yOffset = -16;
    }
    yOffset = -22;
  }
  contentLines.push('ET');

  const streamData = contentLines.join('\n');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamData, 'utf8')} >>\nstream\n${streamData}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }
  const xrefPos = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

  return Buffer.from(pdf, 'utf8');
}

module.exports = { buildSimplePdf };
