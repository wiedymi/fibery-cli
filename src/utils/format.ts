import chalk from "chalk";

export type OutputFormat = "table" | "json" | "minimal";

let outputFormat: OutputFormat = "table";

export function setOutputFormat(format: OutputFormat) {
  outputFormat = format;
}

export function getOutputFormat(): OutputFormat {
  return outputFormat;
}

export function output(data: unknown) {
  if (outputFormat === "json") {
    console.log(JSON.stringify(data, null, 2));
    return;
  }
  console.log(data);
}

export function extractData(result: any, listKey?: string): any {
  let data = result;

  if (result?.content?.[0]?.text) {
    try {
      data = JSON.parse(result.content[0].text);
    } catch {
      return result.content[0].text;
    }
  }

  if (listKey && data && typeof data === "object" && listKey in data) {
    return data[listKey];
  }

  if (data && typeof data === "object" && !Array.isArray(data)) {
    const keys = Object.keys(data);
    if (keys.length >= 1) {
      const arrayKey = keys.find((k) => Array.isArray(data[k]));
      if (arrayKey) {
        return data[arrayKey];
      }
    }
  }

  return data;
}

export function extractText(result: any): string {
  if (result?.content?.[0]?.text) {
    return result.content[0].text;
  }
  if (typeof result === "string") return result;
  return JSON.stringify(result, null, 2);
}

export function formatDatabase(db: any, minimal = false): string {
  if (minimal) {
    return `${chalk.cyan(db.name || db.type || db)}`;
  }

  const lines = [`${chalk.cyan.bold(db.name || db.type || db)}`];
  if (db.description) {
    lines.push(`  ${chalk.dim(db.description.slice(0, 100))}${db.description.length > 100 ? "..." : ""}`);
  }
  if (db.fields) {
    const fieldCount = Array.isArray(db.fields) ? db.fields.length : Object.keys(db.fields).length;
    lines.push(`  ${chalk.dim(`${fieldCount} fields`)}`);
  }
  return lines.filter(Boolean).join("\n");
}

export function formatDatabaseList(databases: any[]): string {
  if (outputFormat === "json") {
    return JSON.stringify(databases, null, 2);
  }

  if (!databases || databases.length === 0) {
    return chalk.dim("No databases found");
  }

  if (outputFormat === "minimal") {
    return databases.map((d) => formatDatabase(d, true)).join("\n");
  }

  return databases.map((d) => formatDatabase(d)).join("\n\n");
}

export function formatField(field: any): string {
  const typePart = field.type ? chalk.dim(`(${field.type})`) : "";
  const requiredPart = field.required ? chalk.red("*") : "";
  return `  ${chalk.yellow(field.name || field.title || field)}${requiredPart} ${typePart}`;
}

export function formatEntity(entity: any, minimal = false): string {
  if (minimal) {
    const name = entity["fibery/public-id"] || entity.Name || entity.name || entity["fibery/id"];
    return `${chalk.cyan(name || "?")} ${entity.Name || entity.name || ""}`;
  }

  const lines: string[] = [];
  for (const [key, value] of Object.entries(entity)) {
    if (key === "fibery/id") {
      lines.push(`${chalk.dim("ID:")} ${chalk.cyan(value as string)}`);
    } else if (key === "fibery/public-id") {
      lines.push(`${chalk.dim("Public ID:")} ${chalk.cyan.bold(value as string)}`);
    } else {
      const displayKey = key.split("/").pop() || key;
      const displayVal = typeof value === "object" ? JSON.stringify(value) : String(value);
      lines.push(`${chalk.dim(displayKey + ":")} ${displayVal}`);
    }
  }
  return lines.join("\n");
}

export function formatEntityList(entities: any[]): string {
  if (outputFormat === "json") {
    return JSON.stringify(entities, null, 2);
  }

  if (!entities || entities.length === 0) {
    return chalk.dim("No entities found");
  }

  if (outputFormat === "minimal") {
    return entities.map((e) => formatEntity(e, true)).join("\n");
  }

  return entities.map((e) => formatEntity(e)).join("\n---\n");
}

export function formatGuideResult(result: any): string {
  if (outputFormat === "json") {
    return JSON.stringify(result, null, 2);
  }

  if (Array.isArray(result)) {
    return result
      .map((r: any) => {
        const title = r.title ? chalk.blue.bold(r.title) : "";
        const score = r.score ? chalk.dim(` (${r.score})`) : "";
        const content = r.content || r.text || "";
        return [title + score, content].filter(Boolean).join("\n");
      })
      .join("\n\n---\n\n");
  }

  return typeof result === "string" ? result : JSON.stringify(result, null, 2);
}

export function formatUser(user: any): string {
  if (outputFormat === "json") {
    return JSON.stringify(user, null, 2);
  }

  const lines = [
    `${chalk.green.bold(user.name || "Unknown")}`,
    user.email ? `  ${chalk.dim(user.email)}` : "",
    user.role ? `  Role: ${user.role}` : "",
    user.id ? `  ${chalk.dim("ID: " + user.id)}` : "",
  ];
  return lines.filter(Boolean).join("\n");
}

export function parseKeyValueText(text: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const line of text.split("\n")) {
    const idx = line.indexOf(": ");
    if (idx > 0) {
      result[line.slice(0, idx).trim()] = line.slice(idx + 2).trim();
    }
  }
  return result;
}

export function success(message: string) {
  console.log(chalk.green("✓"), message);
}

export function error(message: string) {
  console.error(chalk.red("✗"), message);
}

export function info(message: string) {
  console.log(chalk.blue("ℹ"), message);
}
