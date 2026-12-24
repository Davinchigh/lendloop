import type { ToolCategory } from "./constants";

export type PublicToolSource = {
  name: string;
  category: ToolCategory;
  ownerId?: string;
  description?: string;
  condition?: string;
  email?: string;
};

export type PublicTool = {
  name: string;
  category: ToolCategory;
};

export function toPublicTool(tool: PublicToolSource): PublicTool {
  return {
    name: tool.name,
    category: tool.category,
  };
}

export function publicToolKeys(): Array<keyof PublicTool> {
  return ["name", "category"];
}
