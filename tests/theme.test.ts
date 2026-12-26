import { describe, expect, it } from "vitest";
import { isTheme, resolveTheme } from "../lib/theme";

describe("resolveTheme", () => {
  it("uses a stored light or dark preference", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("falls back to the system preference when nothing is stored", () => {
    expect(resolveTheme(null, false)).toBe("light");
    expect(resolveTheme(null, true)).toBe("dark");
    expect(resolveTheme("system", true)).toBe("dark");
  });

  it("accepts only light and dark as stored themes", () => {
    expect(isTheme("light")).toBe(true);
    expect(isTheme("dark")).toBe(true);
    expect(isTheme("system")).toBe(false);
  });
});
