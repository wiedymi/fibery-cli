import { Command } from "commander";
import { callTool } from "../client.js";
import { error, extractText, getOutputFormat } from "../utils/format.js";
import chalk from "chalk";

export function registerDocumentCommands(program: Command) {
  program
    .command("doc <secrets...>")
    .description("Get document content by secret(s) (get secrets via query tool)")
    .action(async (secrets) => {
      try {
        const result = (await callTool("get_documents_content", { secrets })) as any;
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
        error(err.message || "Failed to get document content");
        process.exit(1);
      }
    });

  program
    .command("doc:update <secret>")
    .description("Update document content (Markdown)")
    .requiredOption("-c, --content <markdown>", "Document content in Markdown")
    .option("--override", "Replace all content (default: append)")
    .action(async (secret, opts) => {
      try {
        const result = (await callTool("update_document_content", {
          secret,
          content: opts.content,
          override: opts.override || false,
        })) as any;

        const text = extractText(result);

        if (getOutputFormat() === "json") {
          try {
            console.log(JSON.stringify(JSON.parse(text), null, 2));
          } catch {
            console.log(text);
          }
        } else {
          console.log(chalk.green("✓"), opts.override ? "Document content replaced" : "Content appended to document");
        }
      } catch (err: any) {
        error(err.message || "Failed to update document");
        process.exit(1);
      }
    });
}
