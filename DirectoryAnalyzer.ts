import * as fs from "fs";
import * as path from "path";
import { DirectoryReport } from "./DirectoryReport";

export class DirectoryAnalyzer {
  analyze(dirPath: string): DirectoryReport {
    let files = 0;
    let directories = 0;
    let totalSize = 0;
    const extensions: Record<string, number> = {};

    const walk = (current: string) => {
      let entries: fs.Dirent[];
      try {
        entries = fs.readdirSync(current, { withFileTypes: true });
      } catch {
        // Недоступну директорію пропускаємо
        return;
      }

      for (const entry of entries) {
        const full = path.join(current, entry.name);

        try {
          if (typeof entry.isSymbolicLink === "function" && entry.isSymbolicLink()) {
            continue;
          }

          if (entry.isDirectory()) {
            directories += 1; 
            walk(full);
          } else if (entry.isFile()) {
            files += 1;
            let stat: fs.Stats;
            try {
              stat = fs.statSync(full);
              totalSize += stat.size;
            } catch {
              files -= 1;
              continue;
            }

            const ext = path.extname(entry.name) || "<no-ext>";
            extensions[ext] = (extensions[ext] || 0) + 1;
          }
        } catch {
          continue;
        }
      }
    };

    walk(dirPath);

    const report: DirectoryReport = {
      files,
      directories,
      totalSize,
      extensions,
    };
    return report;
  }
}
