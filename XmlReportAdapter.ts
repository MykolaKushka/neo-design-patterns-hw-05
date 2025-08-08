import { ReportAdapter } from "./ReportAdapter";
import { DirectoryReport } from "./DirectoryReport";

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/'/g, "&apos;");
}

export class XmlReportAdapter implements ReportAdapter {
  export(report: DirectoryReport): string {
    const extEntries = Object.entries(report.extensions)
      .sort((a, b) => b[1] - a[1]); // спадно за кількістю

    const extensionsXml = extEntries
      .map(([ext, count]) => `    <extension name="${escapeAttr(ext)}" count="${count}"/>`)
      .join("\n");

    return [
      `<?xml version="1.0" encoding="UTF-8"?>`,
      `<report>`,
      `  <files>${report.files}</files>`,
      `  <directories>${report.directories}</directories>`,
      `  <totalSize>${report.totalSize}</totalSize>`,
      `  <extensions>`,
      `${extensionsXml}`,
      `  </extensions>`,
      `</report>`,
    ].join("\n");
  }
}
