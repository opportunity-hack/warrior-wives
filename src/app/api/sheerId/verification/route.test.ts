import { describe, expect, it, vi } from "vitest";

vi.mock("@/prisma", () => ({ default: { user: {} } }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`redirect:${path}`);
  }),
}));

import { GET, POST } from "./route";
import { isValidVerificationId, parseUserId } from "./validation";

describe("isValidVerificationId", () => {
  it("accepts opaque alphanumeric tokens", () => {
    expect(isValidVerificationId("abc123")).toBe(true);
    expect(isValidVerificationId("aB3-_xYz9")).toBe(true);
  });

  it("rejects path injection attempts", () => {
    expect(isValidVerificationId("../admin")).toBe(false);
    expect(isValidVerificationId("a/b")).toBe(false);
    expect(isValidVerificationId("a%2Fb")).toBe(false);
    expect(isValidVerificationId("a?x=1")).toBe(false);
    expect(isValidVerificationId("a#frag")).toBe(false);
    expect(isValidVerificationId("..")).toBe(false);
    expect(isValidVerificationId("")).toBe(false);
    expect(isValidVerificationId("a".repeat(129))).toBe(false);
    expect(isValidVerificationId(null)).toBe(false);
    expect(isValidVerificationId(123)).toBe(false);
  });
});

describe("parseUserId", () => {
  it("accepts positive integers", () => {
    expect(parseUserId("42")).toBe(42);
  });

  it("rejects non-numeric and non-positive values", () => {
    expect(parseUserId("0")).toBeNull();
    expect(parseUserId("-1")).toBeNull();
    expect(parseUserId("1.5")).toBeNull();
    expect(parseUserId("1 OR 1=1")).toBeNull();
    expect(parseUserId(null)).toBeNull();
  });
});

describe("handlers reject invalid input before any upstream fetch", () => {
  it("GET returns 400 for a path-injection verificationId", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const response = await GET(
      new Request(
        "https://example.com/api/sheerId/verification?userId=1&verificationId=" +
          encodeURIComponent("../../admin")
      )
    );
    expect(response.status).toBe(400);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it("POST returns 400 for a path-injection verificationId", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const response = await POST(
      new Request("https://example.com/api/sheerId/verification", {
        method: "POST",
        body: JSON.stringify({ verificationId: "../admin" }),
        headers: { "Content-Type": "application/json" },
      })
    );
    expect(response.status).toBe(400);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
