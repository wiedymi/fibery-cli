import { createRuntime, type Runtime } from "mcporter";

const FIBERY_SERVER = "fibery";
const FIBERY_URL = "https://mcp.fibery.io/mcp";

let runtime: Runtime | null = null;

export async function getRuntime(): Promise<Runtime> {
  if (runtime) return runtime;

  runtime = await createRuntime({
    servers: [
      {
        name: FIBERY_SERVER,
        command: {
          kind: "stdio",
          command: "npx",
          args: ["-y", "mcp-remote", FIBERY_URL, "--transport", "http-only"],
          cwd: process.cwd(),
        },
        lifecycle: { mode: "ephemeral" },
      },
    ],
    clientInfo: { name: "fibery-cli", version: "1.0.0" },
  });

  return runtime;
}

export async function callTool(name: string, args: Record<string, unknown> = {}) {
  const rt = await getRuntime();
  return rt.callTool(FIBERY_SERVER, name, { args });
}

export async function closeRuntime() {
  if (runtime) {
    await runtime.close();
    runtime = null;
  }
}
