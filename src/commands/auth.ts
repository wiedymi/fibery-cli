import { Command } from "commander";
import { callTool } from "../client.js";
import { success, error, info, extractText, parseKeyValueText } from "../utils/format.js";

export function registerAuthCommands(program: Command) {
  program
    .command("login")
    .description("Authenticate with Fibery via OAuth (opens browser)")
    .action(async () => {
      try {
        info("Connecting to Fibery MCP server...");
        info("If this is your first time, a browser window will open for OAuth authentication.");
        const result = (await callTool("get_me")) as any;
        const text = extractText(result);
        const user = parseKeyValueText(text);
        success(`Authenticated as ${user["user/name"] || user["user/email"] || "unknown"}`);
      } catch (err: any) {
        error(err.message || "Failed to authenticate");
        process.exit(1);
      }
    });
}
