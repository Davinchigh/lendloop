export const TOOL_CATEGORIES = [
  "Power Tools",
  "Garden",
  "Kitchen",
  "Camping",
  "Home",
  "Outdoor",
] as const;

export const TOOL_CONDITIONS = ["Like New", "Good", "Fair"] as const;

export const LOAN_STATUSES = [
  "pending",
  "approved",
  "declined",
  "returned",
  "cancelled",
] as const;

export const USER_ROLES = ["admin", "user"] as const;

export const AUTOMATION_EVENT_TYPES = [
  "notification",
  "reminder",
  "error",
] as const;

export const AUTOMATION_EVENT_STATUSES = [
  "sent",
  "failed",
  "logged",
  "skipped",
] as const;

export const SIGNATURE_HEADER = "X-LendLoop-Signature";
export const TIMESTAMP_HEADER = "X-LendLoop-Timestamp";
export const REPLAY_WINDOW_MS = 5 * 60 * 1000;

export type ToolCategory = (typeof TOOL_CATEGORIES)[number];
export type ToolCondition = (typeof TOOL_CONDITIONS)[number];
export type LoanStatus = (typeof LOAN_STATUSES)[number];
export type UserRole = (typeof USER_ROLES)[number];
export type AutomationEventType = (typeof AUTOMATION_EVENT_TYPES)[number];
export type AutomationEventStatus = (typeof AUTOMATION_EVENT_STATUSES)[number];
