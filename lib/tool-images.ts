const TOOL_IMAGE_SLUGS = new Set([
  "camp-stove",
  "camping-chairs",
  "circular-saw",
  "cordless-drill",
  "extension-ladder",
  "folding-table",
  "four-person-tent",
  "hedge-trimmer",
  "leaf-blower",
  "pressure-canner",
  "pressure-washer",
  "stand-mixer",
  "wheelbarrow",
]);

const CATEGORY_IMAGE_SLUGS: Record<string, string> = {
  "Power Tools": "power-tools",
  Garden: "garden",
  Kitchen: "kitchen",
  Camping: "camping",
  Home: "home",
  Outdoor: "outdoor",
};

export type ToolImageSize = "full" | "sm";

const IMAGE_VERSION = "v4c";

export function slugifyToolName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function resolveCategoryImage(
  category: string,
  size: ToolImageSize = "full",
): string {
  const slug = CATEGORY_IMAGE_SLUGS[category] ?? "home";
  const file =
    size === "sm"
      ? `/images/categories/${slug}-sm.jpg`
      : `/images/categories/${slug}.jpg`;
  return `${file}?v=${IMAGE_VERSION}`;
}

export function resolveToolImage(
  name: string,
  category = "Home",
  size: ToolImageSize = "full",
): string {
  const slug = slugifyToolName(name);
  if (TOOL_IMAGE_SLUGS.has(slug)) {
    const file =
      size === "sm"
        ? `/images/tools/${slug}-sm.jpg`
        : `/images/tools/${slug}.jpg`;
    return `${file}?v=${IMAGE_VERSION}`;
  }
  return resolveCategoryImage(category, size);
}
