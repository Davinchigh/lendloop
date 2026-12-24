import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const workflowDir = path.join(process.cwd(), "n8n", "workflows");

describe("n8n workflow exports", () => {
  const files = readdirSync(workflowDir).filter((file) => file.endsWith(".json"));

  it("includes the three required workflows", () => {
    expect(files.sort()).toEqual([
      "error-workflow.json",
      "overdue-reminders.json",
      "request-notification.json",
    ]);
  });

  it.each(files)("parses %s and keeps secrets out of the export", (file) => {
    const raw = readFileSync(path.join(workflowDir, file), "utf8");
    const workflow = JSON.parse(raw) as {
      name: string;
      nodes: unknown[];
      connections: object;
      settings: object;
    };

    expect(workflow.name).toBeTruthy();
    expect(workflow.nodes.length).toBeGreaterThan(0);
    expect(workflow.connections).toBeTypeOf("object");
    expect(workflow.settings).toBeTypeOf("object");
    expect(raw).not.toMatch(/sk_live|sk_test|BEGIN PRIVATE KEY/);
    expect(raw).toContain("$env.");
  });
});
