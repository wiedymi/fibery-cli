import { Command } from "commander";
import { callTool } from "../client.js";
import { formatDatabaseList, error, extractText, getOutputFormat } from "../utils/format.js";
import chalk from "chalk";

export function registerSchemaCommands(program: Command) {
  program
    .command("schema")
    .description("Show workspace structure (spaces and databases)")
    .action(async () => {
      try {
        const result = (await callTool("schema")) as any;
        const text = extractText(result);

        if (getOutputFormat() === "json") {
          try {
            console.log(JSON.stringify(JSON.parse(text), null, 2));
          } catch {
            console.log(text);
          }
        } else {
          console.log(text);
        }
      } catch (err: any) {
        error(err.message || "Failed to get schema");
        process.exit(1);
      }
    });

  program
    .command("schema:detail <types...>")
    .description('Get detailed schema for databases (format: "Space/Database")')
    .option("-r, --related", "Include related database schemas")
    .action(async (types, opts) => {
      try {
        const result = (await callTool("schema_detailed", {
          types,
          includeRelatedTypes: opts.related || false,
        })) as any;

        const text = extractText(result);

        if (getOutputFormat() === "json") {
          try {
            console.log(JSON.stringify(JSON.parse(text), null, 2));
          } catch {
            console.log(text);
          }
        } else {
          console.log(text);
        }
      } catch (err: any) {
        error(err.message || "Failed to get detailed schema");
        process.exit(1);
      }
    });
}
