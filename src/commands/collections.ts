import { Command } from "commander";
import { callTool } from "../client.js";
import { success, error, extractText, getOutputFormat } from "../utils/format.js";

export function registerCollectionCommands(program: Command) {
  program
    .command("collection:add <type> <field> <entityId>")
    .description("Add items to a collection field (multi-select or to-many relation)")
    .requiredOption("-i, --items <ids>", "Comma-separated UUIDs to add")
    .action(async (type, field, entityId, opts) => {
      try {
        const items = opts.items.split(",").map((id: string) => ({ "fibery/id": id.trim() }));

        const result = (await callTool("add_collection_items", {
          type,
          field,
          entity: { "fibery/id": entityId },
          items,
        })) as any;

        const text = extractText(result);

        if (getOutputFormat() === "json") {
          try {
            console.log(JSON.stringify(JSON.parse(text), null, 2));
          } catch {
            console.log(text);
          }
        } else {
          success(`Added ${items.length} item(s) to ${field}`);
        }
      } catch (err: any) {
        error(err.message || "Failed to add collection items");
        process.exit(1);
      }
    });

  program
    .command("collection:remove <type> <field> <entityId>")
    .description("Remove items from a collection field")
    .requiredOption("-i, --items <ids>", "Comma-separated UUIDs to remove")
    .action(async (type, field, entityId, opts) => {
      try {
        const items = opts.items.split(",").map((id: string) => ({ "fibery/id": id.trim() }));

        const result = (await callTool("remove_collection_items", {
          type,
          field,
          entity: { "fibery/id": entityId },
          items,
        })) as any;

        const text = extractText(result);

        if (getOutputFormat() === "json") {
          try {
            console.log(JSON.stringify(JSON.parse(text), null, 2));
          } catch {
            console.log(text);
          }
        } else {
          success(`Removed ${items.length} item(s) from ${field}`);
        }
      } catch (err: any) {
        error(err.message || "Failed to remove collection items");
        process.exit(1);
      }
    });
}
