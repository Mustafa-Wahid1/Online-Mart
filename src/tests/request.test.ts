import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api-error";
import { request } from "@/lib/networking/request";

describe("request()", () => {
  it("returns parsed JSON", async () => { expect(await request<{ status: string }>("/health")).toEqual({ status: "ok" }); });
  it("throws ApiError with the server message", async () => {
    await expect(request("/products/missing")).rejects.toMatchObject({ status: 404, message: "Product not found" });
    await expect(request("/products/missing")).rejects.toBeInstanceOf(ApiError);
  });
});
