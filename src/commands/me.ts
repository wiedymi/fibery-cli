import { Command } from "commander";
import { callTool } from "../client.js";
import { error, extractText, getOutputFormat, parseKeyValueText } from "../utils/format.js";
import chalk from "chalk";

export function registerMeCommands(program: Command) {
  program
    .command("me")
    .description("Show current user info")
    .action(async () => {
      try {
        const result = (await callTool("get_me")) as any;
        const text = extractText(result);

        if (getOutputFormat() === "json") {
          const parsed = parseKeyValueText(text);
          console.log(JSON.stringify(parsed, null, 2));
        } else {
          const parsed = parseKeyValueText(text);
          console.log(chalk.green.bold(parsed["user/name"] || "Unknown"));
          if (parsed["user/email"]) console.log(`  ${chalk.dim(parsed["user/email"])}`);
          if (parsed["fibery/role"]) console.log(`  Role: ${parsed["fibery/role"]}`);
          if (parsed["fibery/id"]) console.log(`  ${chalk.dim("ID: " + parsed["fibery/id"])}`);
        }
      } catch (err: any) {
        error(err.message || "Failed to get user info");
        process.exit(1);
      }
    });
}
