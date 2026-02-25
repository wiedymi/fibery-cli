#!/usr/bin/env bun
import { Command } from "commander";
import { registerAllCommands } from "./commands/index.js";
import { closeRuntime } from "./client.js";
import { setOutputFormat, type OutputFormat } from "./utils/format.js";

const program = new Command();

program
  .name("fibery")
  .description("CLI for Fibery.io - query databases, manage entities, and search guides")
  .version("1.0.0")
  .option("-f, --format <format>", "Output format: table, json, minimal", "table")
  .hook("preAction", (thisCommand) => {
    const opts = thisCommand.opts();
    if (opts.format) {
      setOutputFormat(opts.format as OutputFormat);
    }
  });

registerAllCommands(program);

async function main() {
  try {
    await program.parseAsync(process.argv);
  } catch (err: any) {
    console.error("Error:", err.message);
    process.exit(1);
  } finally {
    await closeRuntime();
  }
}

main();
