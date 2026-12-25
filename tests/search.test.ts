import { describe, expect, it } from "vitest";
import { matchesQuery } from "../lib/search";

describe("matchesQuery", () => {
  it("matches tool names without caring about case", () => {
    expect(matchesQuery("Cordless drill Power Tools", "drill")).toBe(true);
  });

  it("returns every row when the search is empty", () => {
    expect(matchesQuery("Stand mixer", "  ")).toBe(true);
  });

  it("rejects a name that does not contain the query", () => {
    expect(matchesQuery("Camp stove", "ladder")).toBe(false);
  });
});
