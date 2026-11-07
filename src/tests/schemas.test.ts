import { describe, expect, it } from "vitest";
import { cancelSchema, loginSchema, paymentSchema, productSchema, registerSchema } from "@/modules/zod";

const issue = (r: { success: boolean; error?: { issues: { message: string }[] } }) => r.error?.issues.map((i) => i.message) ?? [];

describe("zod schemas", () => {
  it("login needs a valid email", () => { expect(issue(loginSchema.safeParse({ email: "nope", password: "x" }))).toContain("Enter a valid email address"); });
  it("register checks password length and match", () => {
    const bad = registerSchema.safeParse({ name: "Al", email: "a@b.co", phone: "", password: "short", confirm: "other" });
    expect(issue(bad)).toEqual(expect.arrayContaining(["Password must be 8-72 characters"]));
    expect(registerSchema.safeParse({ name: "Ali Khan", email: "a@b.co", phone: "", password: "Secret123456", confirm: "Secret123456" }).success).toBe(true);
  });
  it("cancel needs a note for Other", () => {
    expect(cancelSchema.safeParse({ reason: "Other", note: "" }).success).toBe(false);
    expect(cancelSchema.safeParse({ reason: "Other", note: "Plans changed" }).success).toBe(true);
    expect(cancelSchema.safeParse({ reason: "Changed my mind", note: "" }).success).toBe(true);
  });
  it("payment validates card number, expiry and cvc", () => {
    expect(paymentSchema.safeParse({ number: "4242 4242 4242 4242", name: "Ayesha", expiry: "12/40", cvc: "123" }).success).toBe(true);
    expect(paymentSchema.safeParse({ number: "4242", name: "Ayesha", expiry: "01/20", cvc: "12" }).success).toBe(false);
  });
  it("product max must be at least min", () => {
    const base = { name: "Kiwi", categoryId: "c-veg", price: "1.20", unit: "kg", minQty: "5", maxQty: "2", description: "", active: true };
    expect(productSchema.safeParse(base).success).toBe(false);
    expect(productSchema.safeParse({ ...base, maxQty: "8" }).success).toBe(true);
  });
});
