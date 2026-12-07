import { describe, expect, it } from "vitest";
import { classifySignupFailure } from "@/lib/signup-errors";

describe("signup failure classification", () => {
  it("reads the actual weak password error from a non-success function response", async () => {
    const error = {
      message: "Edge Function returned a non-2xx status code",
      context: new Response(JSON.stringify({ error: "Password is known to be weak and easy to guess, please choose a different one." }), { status: 400 }),
    };
    expect(await classifySignupFailure(null, error)).toBe("weak-password");
    expect(await error.context.json()).toHaveProperty("error");
  });

  it("recognizes the Auth weak_password code", async () => {
    expect(await classifySignupFailure({ code: "weak_password" }, null)).toBe("weak-password");
  });

  it("distinguishes duplicate accounts from weak passwords", async () => {
    expect(await classifySignupFailure({ error: "A user with this email address has already been registered", code: "email_exists" }, null)).toBe("duplicate-username");
  });

  it("distinguishes transport failures", async () => {
    expect(await classifySignupFailure(null, { name: "FunctionsFetchError", message: "Failed to send a request to the Edge Function" })).toBe("network");
  });

  it("handles unexpected non-JSON responses without throwing", async () => {
    expect(await classifySignupFailure(null, { context: new Response("unavailable", { status: 500 }) })).toBe("unknown");
  });
});