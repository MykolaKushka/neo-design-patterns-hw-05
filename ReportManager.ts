import { ReportAdapter } from "./ReportAdapter";
import { JsonReportAdapter } from "./JsonReportAdapter";
import { CsvReportAdapter } from "./CsvReportAdapter";
import { XmlReportAdapter } from "./XmlReportAdapter";
import { AnalyzerFacade } from "./AnalyzerFacade";
import * as fs from "fs";
import * as path from "path";

export class ReportManager {
  private static readonly REPORTS_DIR = "reports";
  private adapter: ReportAdapter;
  private fileExtension: string;
  private facade: AnalyzerFacade;

  constructor(format: string = "json") {
    this.initReportsDirectory();
    [this.adapter, this.fileExtension] = this.getAdapter(format);
    this.facade = new AnalyzerFacade(this.adapter);
  }

  private initReportsDirectory(): void {
    if (!fs.existsSync(ReportManager.REPORTS_DIR)) {
      fs.mkdirSync(ReportManager.REPORTS_DIR, { recursive: true });
    }
  }

  private getAdapter(format: string): [ReportAdapter, string] {
    switch ((format || "").toLowerCase()) {
      case "json":
        return [new JsonReportAdapter(), "json"];
      case "csv":
        return [new CsvReportAdapter(), "csv"];
      case "xml":
        return [new XmlReportAdapter(), "xml"];
      default:
        console.warn(`Unknown format "${format}", defaulting to JSON.`);
        return [new JsonReportAdapter(), "json"];
    }
  }

  private buildReportFilename(): string {
    const timestamp = new Date().toISOString().replace(/:/g, "-");
    return `report-${timestamp}.${this.fileExtension}`;
  }

  private saveReport(content: string): string {
    const filename = this.buildReportFilename();
    const fullPath = path.join(ReportManager.REPORTS_DIR, filename);
    fs.writeFileSync(fullPath, content, "utf8");
    return fullPath;
  }

  public generateReport(targetPath: string): void {
    try {
      const content = this.facade.generateReport(targetPath);
      const savedPath = this.saveReport(content);
      console.log(`Report generated successfully: ${savedPath}`);
    } catch (err: any) {
      const message = err?.message ?? String(err);
      console.error(`Failed to generate report: ${message}`);
    }
  }
}
