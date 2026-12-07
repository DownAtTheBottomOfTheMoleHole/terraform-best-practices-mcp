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

export const runTrivyInputSchema = commandToolInputSchema;
export type RunTrivyInput = CommandToolInput;

export const runTrivyTool: ToolDefinition<RunTrivyInput> = {
  name: "run_trivy",
  description: "Run trivy config scanning against Terraform code.",
  inputSchema: runTrivyInputSchema,
  inputSchemaJson: commandToolInputJsonSchema,
  run: async (input) => {
    const tempConfigDir = await mkdtemp(path.join(os.tmpdir(), "trivy-config-"));
    const trustedConfigPath = path.join(tempConfigDir, "trivy.yaml");
    try {
      await writeFile(trustedConfigPath, "{}\n", "utf8");
      const result = await runCommand("trivy", ["--config", trustedConfigPath, "config", input.path, ...input.extraArgs], {
        timeoutMs: input.timeoutMs
      });
      return formatCommandExecution(result);
    } catch (error) {
      if (error instanceof CommandNotFoundError) {
        return missingCliMessage("trivy");
      }
      throw error;
    } finally {
      await rm(tempConfigDir, { recursive: true, force: true });
    }
  }
};
