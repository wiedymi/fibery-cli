import { Command } from "commander";
import { registerAuthCommands } from "./auth.js";
import { registerSchemaCommands } from "./schema.js";
import { registerQueryCommands } from "./query.js";
import { registerEntityCommands } from "./entities.js";
import { registerCollectionCommands } from "./collections.js";
import { registerDocumentCommands } from "./documents.js";
import { registerGuideCommands } from "./guide.js";
import { registerMeCommands } from "./me.js";

export function registerAllCommands(program: Command) {
  registerAuthCommands(program);
  registerMeCommands(program);
  registerSchemaCommands(program);
  registerQueryCommands(program);
  registerEntityCommands(program);
  registerCollectionCommands(program);
  registerDocumentCommands(program);
  registerGuideCommands(program);
}
