import { describe, expect, it } from "vitest";
import { mmss, money } from "@/lib/utils";

describe("utils", () => {
  it("formats cents as dollars", () => { expect(money(249)).toBe("$2.49"); expect(money(0)).toBe("$0.00"); });
  it("formats a countdown", () => { expect(mmss(65_000)).toBe("1:05"); expect(mmss(-5)).toBe("0:00"); });
});
