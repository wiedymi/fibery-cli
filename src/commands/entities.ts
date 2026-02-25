import { Command } from "commander";
import { callTool } from "../client.js";
import { success, error, extractText, getOutputFormat } from "../utils/format.js";

export function registerEntityCommands(program: Command) {
  program
    .command("create <type>")
    .description('Create an entity (type format: "Space/Database")')
    .requiredOption("-d, --data <json>", "Entity fields as JSON")
    .action(async (type, opts) => {
      try {
        const entity = JSON.parse(opts.data);

        const result = (await callTool("create_entity", { type, entity })) as any;
        const text = extractText(result);

        if (getOutputFormat() === "json") {
          try {
            console.log(JSON.stringify(JSON.parse(text), null, 2));
          } catch {
            console.log(text);
          }
        } else {
          success(`Entity created in ${type}`);
          console.log(text);
        }
      } catch (err: any) {
        error(err.message || "Failed to create entity");
        process.exit(1);
      }
    });

  program
    .command("create:batch <type>")
    .description("Create multiple entities at once")
    .requiredOption("-d, --data <json>", "Array of entity objects as JSON")
    .action(async (type, opts) => {
      try {
        const entities = JSON.parse(opts.data);

        if (!Array.isArray(entities)) {
          error("Data must be a JSON array of entity objects");
          process.exit(1);
        }

        const result = (await callTool("create_entities", { type, entities })) as any;
        const text = extractText(result);

        if (getOutputFormat() === "json") {
          try {
            console.log(JSON.stringify(JSON.parse(text), null, 2));
          } catch {
            console.log(text);
          }
        } else {
          success(`${entities.length} entities created in ${type}`);
          console.log(text);
        }
      } catch (err: any) {
        error(err.message || "Failed to create entities");
        process.exit(1);
      }
    });

  program
    .command("update <type> <id>")
    .description("Update an entity by ID")
    .requiredOption("-d, --data <json>", "Fields to update as JSON")
    .action(async (type, id, opts) => {
      try {
        const fields = JSON.parse(opts.data);
        const entity = { "fibery/id": id, ...fields };

        const result = (await callTool("update_entity", { type, entity })) as any;
        const text = extractText(result);

        if (getOutputFormat() === "json") {
          try {
            console.log(JSON.stringify(JSON.parse(text), null, 2));
          } catch {
            console.log(text);
          }
        } else {
          success(`Entity ${id} updated in ${type}`);
          console.log(text);
        }
      } catch (err: any) {
        error(err.message || "Failed to update entity");
        process.exit(1);
      }
    });
}
