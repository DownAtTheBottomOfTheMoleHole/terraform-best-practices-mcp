import { beforeEach, describe, expect, it, vi } from "vitest";

const { runCommandMock } = vi.hoisted(() => ({
  runCommandMock: vi.fn()
}));

vi.mock("../src/lib/exec.js", async () => {
  const actual = await vi.importActual<typeof import("../src/lib/exec.js")>("../src/lib/exec.js");
  return {
    ...actual,
    runCommand: runCommandMock
  };
});

import { runKicsTool } from "../src/tools/run_kics.js";
import { runTrivyTool } from "../src/tools/run_trivy.js";

const commandResult = {
  command: "scanner",
  args: [],
  cwd: process.cwd(),
  exitCode: 0,
  stdout: "ok",
  stderr: "",
  timedOut: false,
  outputTruncated: false
};

describe("scanner command wrappers", () => {
  beforeEach(() => {
    runCommandMock.mockReset();
    runCommandMock.mockResolvedValue(commandResult);
  });

  it("passes an explicit trusted config file to trivy", async () => {
    await runTrivyTool.run({
      path: "/tmp/project",
      extraArgs: [],
      timeoutMs: 1000
    });

    expect(runCommandMock).toHaveBeenCalledTimes(1);
    const [command, args, options] = runCommandMock.mock.calls[0] as [string, string[], Record<string, unknown>];
    expect(command).toBe("trivy");
    expect(args[0]).toBe("--config");
    expect(args[2]).toBe("config");
    expect(args[3]).toBe("/tmp/project");
    expect(options.timeoutMs).toBe(1000);
  });

  it("passes an explicit trusted config file to kics", async () => {
    await runKicsTool.run({
      path: "/tmp/project",
      extraArgs: [],
      timeoutMs: 1000
    });

    expect(runCommandMock).toHaveBeenCalledTimes(1);
    const [command, args, options] = runCommandMock.mock.calls[0] as [string, string[], Record<string, unknown>];
    expect(command).toBe("kics");
    expect(args[0]).toBe("scan");
    expect(args[1]).toBe("--config");
    expect(args[3]).toBe("-p");
    expect(args[4]).toBe("/tmp/project");
    expect(options.timeoutMs).toBe(1000);
  });
});
