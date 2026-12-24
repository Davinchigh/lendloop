import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const workflowDir = path.join(process.cwd(), "n8n", "workflows");
const secretPattern =
  /(sk_live|sk_test|pk_live|BEGIN PRIVATE KEY|LENDLOOP_WEBHOOK_SECRET\s*[:=]\s*['\"][^'\"]+['\"])/;

const files = (await readdir(workflowDir)).filter((file) =>
  file.endsWith(".json"),
);

if (files.length === 0) {
  throw new Error("No n8n workflow JSON files found");
}

for (const file of files) {
  const raw = await readFile(path.join(workflowDir, file), "utf8");
  const workflow = JSON.parse(raw);

  if (!workflow.name || !Array.isArray(workflow.nodes) || !workflow.connections) {
    throw new Error(`${file} is missing required n8n workflow fields`);
  }
  if (!workflow.settings || typeof workflow.settings !== "object") {
    throw new Error(`${file} is missing settings`);
  }
  if (secretPattern.test(raw)) {
    throw new Error(`${file} appears to contain a hardcoded secret`);
  }

  console.log(`Validated ${file}`);
}
