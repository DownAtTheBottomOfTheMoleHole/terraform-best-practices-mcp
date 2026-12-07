import { CommandNotFoundError, runCommand } from "../lib/exec.js";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  commandToolInputJsonSchema,
  commandToolInputSchema,
  formatCommandExecution,
  missingCliMessage
} from "./common.js";
import type { CommandToolInput } from "./common.js";
import type { ToolDefinition } from "./types.js";

export const runKicsInputSchema = commandToolInputSchema;
export type RunKicsInput = CommandToolInput;

export const runKicsTool: ToolDefinition<RunKicsInput> = {
  name: "run_kics",
  description: "Run kics IaC scanning against Terraform code.",
  inputSchema: runKicsInputSchema,
  inputSchemaJson: commandToolInputJsonSchema,
  run: async (input) => {
    const tempConfigDir = await mkdtemp(path.join(os.tmpdir(), "kics-config-"));
    const trustedConfigPath = path.join(tempConfigDir, "kics.config");
    try {
      await writeFile(trustedConfigPath, "{}\n", "utf8");
      const result = await runCommand("kics", ["scan", "--config", trustedConfigPath, "-p", input.path, ...input.extraArgs], {
        timeoutMs: input.timeoutMs
      });
      return formatCommandExecution(result);
    } catch (error) {
      if (error instanceof CommandNotFoundError) {
        return missingCliMessage("kics");
      }
      throw error;
    } finally {
      await rm(tempConfigDir, { recursive: true, force: true });
    }
  }
};
