import { describe, expect, it } from "vitest";
import {
  canonicalPayload,
  hmacSha256Hex,
  signRequest,
  timingSafeEqual,
  verifySignedRequest,
} from "../convex/security";

const SECRET = "test-secret";

describe("HMAC signing and verification", () => {
  it("signs and verifies a matching request", async () => {
    const signed = await signRequest({
      secret: SECRET,
      method: "POST",
      path: "/api/n8n/reminder-status",
      body: '{"loanId":"abc"}',
      timestamp: "1700000000000",
    });

    await expect(
      verifySignedRequest({
        secret: SECRET,
        method: "POST",
        path: "/api/n8n/reminder-status",
        body: '{"loanId":"abc"}',
        timestamp: signed.timestamp,
        signature: signed.signature,
        nowMs: 1700000000000,
      }),
    ).resolves.toBeUndefined();
  });

  it("rejects a tampered body", async () => {
    const signed = await signRequest({
      secret: SECRET,
      method: "POST",
      path: "/api/n8n/reminder-status",
      body: '{"loanId":"abc"}',
      timestamp: "1700000000000",
    });

    await expect(
      verifySignedRequest({
        secret: SECRET,
        method: "POST",
        path: "/api/n8n/reminder-status",
        body: '{"loanId":"changed"}',
        timestamp: signed.timestamp,
        signature: signed.signature,
        nowMs: 1700000000000,
      }),
    ).rejects.toThrow("Invalid signature");
  });

  it("rejects a stale timestamp", async () => {
    const signed = await signRequest({
      secret: SECRET,
      method: "GET",
      path: "/api/n8n/overdue-loans",
      body: "",
      timestamp: "1700000000000",
    });

    await expect(
      verifySignedRequest({
        secret: SECRET,
        method: "GET",
        path: "/api/n8n/overdue-loans",
        body: "",
        timestamp: signed.timestamp,
        signature: signed.signature,
        nowMs: 1700000000000 + 6 * 60 * 1000,
      }),
    ).rejects.toThrow("Stale timestamp");
  });

  it("compares signatures without leaking match length through early exit", () => {
    expect(timingSafeEqual("abcd", "abcd")).toBe(true);
    expect(timingSafeEqual("abcd", "abce")).toBe(false);
    expect(timingSafeEqual("abcd", "abc")).toBe(false);
  });

  it("binds method and path into the canonical payload", async () => {
    const payload = canonicalPayload("1", "get", "/api/n8n/overdue-loans", "");
    expect(payload).toBe("1.GET./api/n8n/overdue-loans.");
    expect(await hmacSha256Hex(SECRET, payload)).toHaveLength(64);
  });
});
