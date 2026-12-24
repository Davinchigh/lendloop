import { ConvexError } from "convex/values";

export function fail(message: string): never {
  throw new ConvexError(message);
}
