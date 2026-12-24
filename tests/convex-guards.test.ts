import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

function readConvex(file: string): string {
  return readFileSync(path.join(process.cwd(), "convex", file), "utf8");
}

describe("Convex functions use server-side guards", () => {
  it("checks listing ownership in tool mutations", () => {
    const source = readConvex("tools.ts");
    expect(source).toContain("assertCanEditListing");
    expect(source).toContain("assertCanDeleteListing");
    expect(source).toContain("requireCurrentUser");
  });

  it("checks borrower and lender permissions in loan mutations", () => {
    const source = readConvex("loans.ts");
    expect(source).toContain("assertCanRequestTool");
    expect(source).toContain("assertCanCancelRequest");
    expect(source).toContain("assertCanManageIncoming");
    expect(source).toContain("assertTransition");
  });

  it("requires admin for console queries and mutations", () => {
    const source = readConvex("admin.ts");
    expect(source).toContain("requireAdmin");
  });

  it("projects public tools through the minimization helper", () => {
    const source = readConvex("tools.ts");
    expect(source).toContain("toPublicTool");
    expect(source).toContain("listPublicAvailable");
  });
});
