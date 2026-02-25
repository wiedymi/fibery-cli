import { Command } from "commander";
import { callTool } from "../client.js";
import { formatEntityList, error, extractData, extractText, getOutputFormat } from "../utils/format.js";

export function registerQueryCommands(program: Command) {
  program
    .command("query <type>")
    .description('Query entities from a database (type format: "Space/Database")')
    .option("-s, --select <fields>", "Comma-separated fields to select (e.g. Name,Status)")
    .option("-w, --where <json>", "Where clause as JSON")
    .option("-p, --params <json>", "Query params as JSON")
    .option("-o, --order <field>", "Order by field")
    .option("--desc", "Sort descending")
    .option("-n, --limit <number>", "Limit results", "50")
    .option("--offset <number>", "Offset for pagination", "0")
    .option("--raw <json>", "Raw query JSON (overrides other options)")
    .action(async (type, opts) => {
      try {
        let query: any;
        let params: any;

        if (opts.raw) {
          const raw = JSON.parse(opts.raw);
          query = raw.query || raw;
          params = raw.params;
        } else {
          query = {
            "q/from": type,
            "q/select": buildSelect(type, opts.select),
            "q/limit": parseInt(opts.limit, 10),
            "q/offset": parseInt(opts.offset, 10),
          };

          if (opts.where) {
            query["q/where"] = JSON.parse(opts.where);
          }

          if (opts.order) {
            const field = opts.order.includes("/") ? opts.order : `${type}/${opts.order}`;
            query["q/order-by"] = [[[field], opts.desc ? "q/desc" : "q/asc"]];
          }

          if (opts.params) {
            params = JSON.parse(opts.params);
          }
        }

        const args: Record<string, unknown> = { query };
        if (params) args.params = params;

        const result = (await callTool("query", args)) as any;

        if (getOutputFormat() === "json") {
          const text = extractText(result);
          try {
            console.log(JSON.stringify(JSON.parse(text), null, 2));
          } catch {
            console.log(text);
          }
        } else {
          const entities = extractData(result);
          if (Array.isArray(entities)) {
            console.log(formatEntityList(entities));
          } else {
            console.log(extractText(result));
          }
        }
      } catch (err: any) {
        error(err.message || "Failed to query entities");
        process.exit(1);
      }
    });
}

function getSpace(type: string): string {
  return type.split("/")[0] || type;
}

function buildSelect(type: string, selectOpt?: string): Record<string, any> {
  const space = getSpace(type);

  if (!selectOpt) {
    return {
      Id: "fibery/id",
      PublicId: "fibery/public-id",
      Name: `${space}/name`,
      State: ["workflow/state", "enum/name"],
      Created: "fibery/creation-date",
    };
  }

  const select: Record<string, any> = {};
  for (const field of selectOpt.split(",").map((f) => f.trim())) {
    if (field === "Id" || field === "id") {
      select.Id = "fibery/id";
    } else if (field === "State" || field === "state" || field === "Status" || field === "status") {
      select[field] = ["workflow/state", "enum/name"];
    } else if (field === "Created" || field === "created") {
      select.Created = "fibery/creation-date";
    } else if (field.includes("/")) {
      // Full path provided: "Space/field"
      const alias = field.split("/").pop() || field;
      select[alias] = field;
    } else {
      // Short name: auto-prefix with space
      select[field] = `${space}/${field}`;
    }
  }
  return select;
}
