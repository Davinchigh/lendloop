import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { internal } from "./_generated/api";
import { env, internalAction, type ActionCtx } from "./_generated/server";
import { SIGNATURE_HEADER, TIMESTAMP_HEADER } from "./lib/constants";
import { notificationIdempotencyKey } from "./lib/idempotency";
import { signRequest } from "./security";
import { loanStatusValidator } from "./validators";

const MAX_ATTEMPTS = 4;

export const dispatchLoanEvent = internalAction({
  args: {
    loanId: v.id("loans"),
    status: loanStatusValidator,
  },
  handler: async (ctx, args) => {
    const context = await ctx.runQuery(internal.loans.getNotificationContext, {
      loanId: args.loanId,
    });
    const idempotencyKey = notificationIdempotencyKey(args.loanId, args.status);

    if (!context) {
      await recordNotification(ctx, args.loanId, idempotencyKey, "skipped");
      return;
    }

    const webhookUrl = env.N8N_WEBHOOK_URL;
    const secret = env.LENDLOOP_WEBHOOK_SECRET;
    if (!webhookUrl || !secret) {
      await recordNotification(ctx, args.loanId, idempotencyKey, "skipped");
      return;
    }

    const body = JSON.stringify({
      loanId: context.loanId,
      toolName: context.toolName,
      status: context.status,
      startDate: context.startDate,
      endDate: context.endDate,
      recipientDisplayName: context.recipientDisplayName,
      idempotencyKey,
    });
    const path = new URL(webhookUrl).pathname;
    const delivered = await postWithRetry(webhookUrl, path, body, secret);

    await recordNotification(
      ctx,
      args.loanId,
      idempotencyKey,
      delivered ? "sent" : "failed",
    );
  },
});

async function recordNotification(
  ctx: ActionCtx,
  loanId: Id<"loans">,
  idempotencyKey: string,
  status: "sent" | "failed" | "skipped",
): Promise<void> {
  const message =
    status === "sent"
      ? "Notification sent"
      : status === "failed"
        ? "Notification failed"
        : "Notification skipped";

  await ctx.runMutation(internal.automation.recordEvent, {
    loanId,
    type: "notification",
    status,
    message,
    idempotencyKey,
  });
}

async function postWithRetry(
  url: string,
  path: string,
  body: string,
  secret: string,
): Promise<boolean> {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    try {
      const signed = await signRequest({
        secret,
        method: "POST",
        path,
        body,
      });
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          [TIMESTAMP_HEADER]: signed.timestamp,
          [SIGNATURE_HEADER]: signed.signature,
        },
        body,
      });
      if (response.ok) {
        return true;
      }
    } catch {
      // Retry network failures with backoff.
    }

    await sleep(250 * 2 ** attempt);
  }

  return false;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
