import { SEVERITIES, type Finding, type ProjectScan, type Report, type Severity } from '../types';
import { severityCounts } from './logic';
import { scannerLabel } from '../components/ScanExperience';

/**
 * Direct PDF export for the security report.
 *
 * Generated entirely on the frontend from the exact scan/report/findings
 * data already fetched through the existing API functions — no new backend
 * endpoint and no change to backend report storage. jsPDF + AutoTable are
 * lazy-loaded so they stay out of the initial bundle.
 *
 * Safety: finding `evidence`/code snippets are never included (they can
 * contain secret-like values), and no tokens or credentials are written.
 */

export interface ReportPdfData {
  scan: ProjectScan;
  report: Report;
  findings: Finding[];
  /** Injectable for tests; defaults to the real generation time. */
  generatedAt?: Date;
  /** Optional logo data URL; omitted gracefully when unavailable. */
  logoDataUrl?: string | null;
}

export function sanitizeFilenamePart(value: string): string {
  const cleaned = value
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
  return cleaned || 'project';
}

export function reportPdfFilename(projectName: string, date: Date): string {
  const iso = date.toISOString().slice(0, 10);
  return `SHIELD-X-Security-Report-${sanitizeFilenamePart(projectName)}-${iso}.pdf`;
}

const NAVY: [number, number, number] = [8, 13, 24];
const PANEL: [number, number, number] = [17, 27, 45];
const CYAN: [number, number, number] = [34, 211, 238];
const INK: [number, number, number] = [15, 23, 42];
const MUTED: [number, number, number] = [100, 116, 139];
const LINE: [number, number, number] = [203, 213, 225];
const SEVERITY_RGB: Record<Severity, [number, number, number]> = {
  Critical: [220, 38, 38],
  High: [234, 88, 12],
  Medium: [217, 119, 6],
  Low: [37, 99, 235],
  Informational: [100, 116, 139],
};

function fmtDate(value?: string): string {
  if (!value) return 'Not recorded';
  const d = new Date(value);
  return Number.isNaN(+d) ? value : d.toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

/** Build the PDF and return it as a Blob (does not trigger a download). */
export async function buildReportPdf(data: ReportPdfData): Promise<{ blob: Blob; filename: string; pages: number }> {
  const [{ jsPDF }, autoTableModule] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);
  const autoTable = autoTableModule.default;
  const { scan, report, findings } = data;
  const generatedAt = data.generatedAt ?? new Date();
  const counts = severityCounts(findings);

  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentW = pageW - margin * 2;
  const bottomLimit = pageH - 18;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > bottomLimit) {
      doc.addPage();
      y = margin + 6;
    }
  };

  const heading = (text: string, size = 14) => {
    ensureSpace(12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(size);
    doc.setTextColor(...INK);
    doc.text(text, margin, y);
    y += 2.5;
    doc.setDrawColor(...CYAN);
    doc.setLineWidth(0.6);
    doc.line(margin, y, margin + 18, y);
    y += 6;
  };

  const paragraph = (text: string, opts: { size?: number; bold?: boolean; color?: [number, number, number]; gap?: number } = {}) => {
    const size = opts.size ?? 10;
    doc.setFont('helvetica', opts.bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...(opts.color ?? INK));
    const lines = doc.splitTextToSize(text, contentW) as string[];
    const lineH = size * 0.52;
    for (const line of lines) {
      ensureSpace(lineH + 1);
      doc.text(line, margin, y);
      y += lineH;
    }
    y += opts.gap ?? 2;
  };

  const labelled = (label: string, text?: string) => {
    if (!text?.trim()) return;
    paragraph(`${label}: ${text.trim()}`, { size: 9.5, gap: 1.6 });
  };

  /* ------------------------------ Cover header ----------------------------- */
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageW, 52, 'F');
  doc.setFillColor(...CYAN);
  doc.rect(0, 52, pageW, 1.2, 'F');
  let headerX = margin;
  if (data.logoDataUrl) {
    try {
      doc.addImage(data.logoDataUrl, 'JPEG', margin, 10, 30, 30);
      headerX = margin + 36;
    } catch { /* logo is decorative; continue without it */ }
  }
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  doc.text('SHIELD-X', headerX, 22);
  doc.setFontSize(13);
  doc.setTextColor(...CYAN);
  doc.text('Security Assessment Report', headerX, 31);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(148, 163, 184);
  doc.text('Scan · Understand · Secure', headerX, 38);
  doc.text(`Assessment status: ${scan.scan_status}`, headerX, 45);
  y = 64;

  /* --------------------------- Project information -------------------------- */
  heading('Project Information');
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 9.5, cellPadding: 2.4, textColor: INK, lineColor: LINE },
    columnStyles: {
      0: { cellWidth: 42, fontStyle: 'bold', fillColor: [241, 245, 249] },
      1: { cellWidth: contentW - 42 },
    },
    body: [
      ['Project', scan.project_name],
      ['Repository', scan.repository_url],
      ['Branch', scan.branch ?? 'Default branch (name unavailable)'],
      ['Scan ID', scan.scan_project_id],
      ['Scan date', fmtDate(scan.started_at)],
      ['Scan completed', fmtDate(scan.completed_at)],
      ['Report generated', fmtDate(report.generated_at)],
      ['Assessment status', scan.scan_status],
      ['Total findings', String(findings.length)],
    ],
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  /* ----------------------------- Executive summary -------------------------- */
  heading('Executive Summary');
  paragraph(report.summary?.trim() || 'No executive summary was stored with this report.');
  if (scan.scan_status === 'Partial') {
    paragraph(
      'This is a partial assessment: one or more scanners did not complete. '
      + 'Findings from completed scanners are preserved below; areas covered only by '
      + 'incomplete scanners were not fully assessed.',
      { bold: true },
    );
  }
  if (findings.length === 0) {
    paragraph(
      'No findings were recorded for this scan. That does not guarantee the '
      + 'application is completely secure.',
      { bold: true },
    );
  }

  /* ----------------------------- Severity overview -------------------------- */
  heading('Severity Overview');
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 9.5, cellPadding: 2.4, textColor: INK, lineColor: LINE },
    headStyles: { fillColor: PANEL, textColor: [255, 255, 255], fontStyle: 'bold' },
    head: [['Severity', 'Findings']],
    body: [
      ...SEVERITIES.map((s) => [s, String(counts[s])]),
      ['Total', String(findings.length)],
    ],
    didParseCell: (cell) => {
      if (cell.section === 'body' && cell.column.index === 0) {
        const sev = SEVERITIES.find((s) => s === cell.cell.raw);
        if (sev) {
          cell.cell.styles.textColor = SEVERITY_RGB[sev];
          cell.cell.styles.fontStyle = 'bold';
        }
      }
    },
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  /* ----------------------------- Scanner outcomes --------------------------- */
  heading('Scanner Outcomes');
  const scanners = report.scanners ?? [];
  if (scanners.length > 0) {
    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: 'grid',
      styles: { fontSize: 9.5, cellPadding: 2.4, textColor: INK, lineColor: LINE, overflow: 'linebreak' },
      headStyles: { fillColor: PANEL, textColor: [255, 255, 255], fontStyle: 'bold' },
      columnStyles: { 0: { cellWidth: 38 }, 1: { cellWidth: 30 }, 2: { cellWidth: contentW - 68 } },
      head: [['Scanner', 'Status', 'Details']],
      body: scanners.map((s) => [
        scannerLabel(s.scanner),
        s.status ? `${s.status[0]?.toUpperCase()}${s.status.slice(1)}` : 'Unknown',
        s.error ?? '—',
      ]),
    });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
  } else {
    paragraph('Scanner-level outcomes were not stored with this report.', { color: MUTED });
  }
  if (report.ai_status) {
    labelled('AI explanations', report.ai_status === 'generated'
      ? 'Generated for scanner findings (advisory; not scanner evidence)'
      : report.ai_status);
  }

  /* --------------------------------- Findings ------------------------------- */
  heading(`Findings (${findings.length})`);
  if (findings.length === 0) {
    paragraph('No findings were recorded for this scan.', { color: MUTED });
  }
  for (const sev of SEVERITIES) {
    const group = findings.filter((f) => f.severity === sev);
    if (group.length === 0) continue;
    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...SEVERITY_RGB[sev]);
    doc.text(`${sev} — ${group.length} finding${group.length === 1 ? '' : 's'}`, margin, y);
    y += 7;
    group.forEach((f, idx) => {
      ensureSpace(16);
      paragraph(`${idx + 1}. ${f.title}`, { size: 11, bold: true, gap: 1.2 });
      const location = f.file_path
        ? `${f.file_path}${f.line_number != null ? `:${f.line_number}` : ''}`
        : 'Location not recorded';
      labelled('Location', location);
      labelled('Scanner', f.scanner ? scannerLabel(f.scanner) : undefined);
      labelled('Rule ID', f.rule_id || undefined);
      labelled('Status', f.status);
      labelled('Category', f.category);
      labelled('Confidence', f.confidence);
      labelled('CWE', f.cwe_id);
      labelled('Original scanner description', f.description);
      labelled('AI explanation', f.explanation);
      labelled('Potential impact', f.impact);
      labelled('Scanner recommendation', f.recommendation);
      labelled('AI remediation guidance', f.remediation);
      labelled('Verification', f.verification);
      labelled('Reference', f.reference_url);
      y += 3;
      ensureSpace(4);
      doc.setDrawColor(...LINE);
      doc.setLineWidth(0.25);
      doc.line(margin, y, pageW - margin, y);
      y += 6;
    });
  }

  /* --------------------------- Checks and limitations ----------------------- */
  heading('Checks Performed');
  if (report.checks_performed.length > 0) {
    for (const c of report.checks_performed) paragraph(`•  ${c}`, { size: 9.5, gap: 1.2 });
  } else {
    paragraph('No completed checks were recorded.', { color: MUTED });
  }
  y += 3;
  heading('Checks Not Performed');
  if (report.checks_not_performed.length > 0) {
    for (const c of report.checks_not_performed) paragraph(`•  ${c}`, { size: 9.5, gap: 1.2 });
  } else {
    paragraph('None recorded.', { color: MUTED });
  }
  y += 3;
  heading('Limitations');
  const limitations = report.limitations.length > 0 ? report.limitations : [
    'Findings reflect the checks performed at scan time; code changed after the scan is not covered.',
    'Static scanning cannot detect every vulnerability; runtime and configuration issues may be missed.',
    'AI explanations are advisory and are not scanner evidence.',
  ];
  for (const l of limitations) paragraph(`•  ${l}`, { size: 9.5, gap: 1.2 });

  /* ------------------------------ Final summary ----------------------------- */
  y += 3;
  heading('Assessment Summary');
  paragraph(
    `${scan.project_name} was assessed with status "${scan.scan_status}". `
    + `${findings.length} finding(s) were recorded `
    + `(${SEVERITIES.map((s) => `${s}: ${counts[s]}`).join(', ')}). `
    + 'Review each finding, apply the remediation guidance, then re-scan to verify fixes. '
    + 'A finding counts as resolved only when a follow-up scan no longer detects it.',
  );
  labelled('PDF generated', generatedAt.toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }));
  paragraph(
    'Disclaimer: SHIELD-X is an AI-assisted assessment tool. Scanners detect findings; '
    + 'AI only explains them. This report does not guarantee that the application is '
    + 'completely secure and is not a replacement for a professional security audit.',
    { size: 9, color: MUTED },
  );

  /* --------------------------- Header/footer/pages -------------------------- */
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p += 1) {
    doc.setPage(p);
    if (p > 1) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      doc.text('SHIELD-X — Security Assessment Report', margin, 10);
      doc.setDrawColor(...LINE);
      doc.setLineWidth(0.25);
      doc.line(margin, 12, pageW - margin, 12);
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text('SHIELD-X · Scan · Understand · Secure', margin, pageH - 10);
    doc.text(`Page ${p} of ${pages}`, pageW - margin, pageH - 10, { align: 'right' });
  }

  return {
    blob: doc.output('blob'),
    filename: reportPdfFilename(scan.project_name, generatedAt),
    pages,
  };
}

/** Build the PDF from displayed data and trigger a real file download. */
export async function downloadReportPdf(data: ReportPdfData): Promise<string> {
  let logoDataUrl = data.logoDataUrl ?? null;
  if (!logoDataUrl) {
    try {
      const { default: logoUrl } = await import('../assets/brand/logo.jpg');
      const res = await fetch(logoUrl);
      if (res.ok) {
        const blob = await res.blob();
        logoDataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('logo read failed'));
          reader.readAsDataURL(blob);
        });
      }
    } catch { logoDataUrl = null; }
  }
  const { blob, filename } = await buildReportPdf({ ...data, logoDataUrl });
  const url = URL.createObjectURL(blob);
  try {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  return filename;
}
