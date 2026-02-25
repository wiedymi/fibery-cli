import { Command } from "commander";
import { callTool } from "../client.js";
import { formatGuideResult, error, extractData, extractText, getOutputFormat } from "../utils/format.js";

export function registerGuideCommands(program: Command) {
  program
    .command("guide <query>")
    .description("Search the Fibery User Guide")
    .action(async (query) => {
      try {
        const result = (await callTool("search_guide", { query })) as any;

        if (getOutputFormat() === "json") {
          const text = extractText(result);
          try {
            console.log(JSON.stringify(JSON.parse(text), null, 2));
          } catch {
            console.log(text);
          }
        } else {
          const data = extractData(result);
          console.log(formatGuideResult(data));
        }
      } catch (err: any) {
        error(err.message || "Failed to search guide");
        process.exit(1);
      }
    });
}
