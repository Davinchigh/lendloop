import { httpRouter } from "convex/server";
import type { Id } from "./_generated/dataModel";
import { internal } from "./_generated/api";
import { env, httpAction } from "./_generated/server";
import { todayUtc } from "./lib/dates";
import { reminderIdempotencyKey } from "./lib/idempotency";
import {
  readSignatureHeaders,
  requireWebhookSecret,
  verifySignedRequest,
} from "./security";

const http = httpRouter();

http.route({
  path: "/api/n8n/overdue-loans",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    const denied = await authorizeN8nRequest(request, "GET", "");
    if (denied) {
      return denied;
    }

    const loans = await ctx.runQuery(internal.loans.listOverdueApproved, {
      today: todayUtc(),
    });
    return jsonResponse({ loans });
  }),
});

http.route({
  path: "/api/n8n/reminder-status",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const body = await request.text();
    const denied = await authorizeN8nRequest(request, "POST", body);
    if (denied) {
      return denied;
    }

    const payload = parseJson(body);
    if (!payload || typeof payload.loanId !== "string") {
      return jsonResponse({ error: "Invalid payload" }, 400);
    }

    const utcDate =
      typeof payload.utcDate === "string" ? payload.utcDate : todayUtc();
    const idempotencyKey =
      typeof payload.idempotencyKey === "string"
        ? payload.idempotencyKey
        : reminderIdempotencyKey(payload.loanId, utcDate);

    const result = await ctx.runMutation(internal.automation.recordEvent, {
      loanId: payload.loanId as Id<"loans">,
      type: "reminder",
      status: payload.status === "failed" ? "failed" : "sent",
      message: payload.status === "failed" ? "Reminder failed" : "Reminder sent",
      idempotencyKey,
    });

    return jsonResponse(result);
  }),
});

http.route({
  path: "/api/n8n/notification-status",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const body = await request.text();
    const denied = await authorizeN8nRequest(request, "POST", body);
    if (denied) {
      return denied;
    }

    const payload = parseJson(body);
    if (
      !payload ||
      typeof payload.loanId !== "string" ||
      typeof payload.idempotencyKey !== "string"
    ) {
      return jsonResponse({ error: "Invalid payload" }, 400);
    }

    const result = await ctx.runMutation(internal.automation.recordEvent, {
      loanId: payload.loanId as Id<"loans">,
      type: "notification",
      status: payload.status === "failed" ? "failed" : "logged",
      message:
        payload.status === "failed" ? "Notification failed" : "Notification sent",
      idempotencyKey: payload.idempotencyKey,
    });

    return jsonResponse(result);
  }),
});

http.route({
  path: "/api/n8n/automation-error",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const body = await request.text();
    const denied = await authorizeN8nRequest(request, "POST", body);
    if (denied) {
      return denied;
    }

    const payload = parseJson(body);
    if (!payload || typeof payload.idempotencyKey !== "string") {
      return jsonResponse({ error: "Invalid payload" }, 400);
    }

    const result = await ctx.runMutation(internal.automation.recordEvent, {
      loanId:
        typeof payload.loanId === "string"
          ? (payload.loanId as Id<"loans">)
          : undefined,
      type: "error",
      status: "failed",
      message: "Automation error",
      idempotencyKey: payload.idempotencyKey,
    });

    return jsonResponse(result);
  }),
});

async function authorizeN8nRequest(
  request: Request,
  method: string,
  body: string,
): Promise<Response | null> {
  try {
    const headers = readSignatureHeaders(request.headers);
    const url = new URL(request.url);
    await verifySignedRequest({
      secret: requireWebhookSecret(env.LENDLOOP_WEBHOOK_SECRET),
      method,
      path: url.pathname,
      body,
      timestamp: headers.timestamp,
      signature: headers.signature,
    });
    return null;
  } catch {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }
}

function parseJson(body: string): Record<string, unknown> | null {
  try {
    const value = JSON.parse(body) as unknown;
    if (!value || typeof value !== "object") {
      return null;
    }
    return value as Record<string, unknown>;
  } catch {
    return null;
  }
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export default http;
