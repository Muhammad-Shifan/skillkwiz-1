function escapePdfText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

export function createSampleResumePdfBlob(): Blob {
  const encoder = new TextEncoder();

  const heading = escapePdfText('Sample Resume');
  const subheading = escapePdfText('SkillKwiz Prototype');
  const bodyLine = escapePdfText(
    'Placeholder PDF file - No resume uploaded for this sample entry.'
  );

  const streamContent = [
    'BT',
    '/F2 22 Tf',
    '56 760 Td',
    `(${heading}) Tj`,
    '/F2 13 Tf',
    '0 -28 Td',
    `(${subheading}) Tj`,
    '/F1 11 Tf',
    '0 -36 Td',
    `(${bodyLine}) Tj`,
    'ET',
    '',
  ].join('\n');

  const streamByteLength = encoder.encode(streamContent).length;

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamByteLength} >>\nstream\n${streamContent}endstream\nendobj\n`,
  ];

  const header = '%PDF-1.4\n';
  let currentOffset = encoder.encode(header).length;
  const offsets: number[] = [];

  for (const obj of objects) {
    offsets.push(currentOffset);
    currentOffset += encoder.encode(obj).length;
  }

  const xrefOffset = currentOffset;
  const xrefLines: string[] = [
    'xref',
    `0 ${objects.length + 1}`,
    '0000000000 65535 f ',
  ];

  for (const offset of offsets) {
    const paddedOffset = String(offset).padStart(10, '0');
    xrefLines.push(`${paddedOffset} 00000 n `);
  }

  const trailer = [
    'trailer',
    `<< /Size ${objects.length + 1} /Root 1 0 R >>`,
    'startxref',
    String(xrefOffset),
    '%%EOF',
    '',
  ].join('\n');

  const fullPdf = `${header}${objects.join('')}${xrefLines.join('\n')}\n${trailer}`;
  const pdfBytes = encoder.encode(fullPdf);

  return new Blob([pdfBytes], { type: 'application/pdf' });
}
