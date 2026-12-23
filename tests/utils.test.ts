import { describe, expect, it } from "vitest";
import { average, cn, formatDate, formatScore } from "@/lib/utils";

describe("cn", () => {
  it("une clases y descarta valores falsos", () => {
    expect(cn("a", false, null, undefined, "b")).toBe("a b");
  });
});

describe("average", () => {
  it("promedia una lista", () => {
    expect(average([8, 9, 10])).toBe(9);
  });
  it("devuelve 0 con lista vacia", () => {
    expect(average([])).toBe(0);
  });
});

describe("formatScore", () => {
  it("usa dos decimales", () => {
    expect(formatScore(9.5)).toBe("9.50");
  });
  it("devuelve 0.00 si no es un numero finito", () => {
    expect(formatScore(Number.NaN)).toBe("0.00");
    expect(formatScore(Number.POSITIVE_INFINITY)).toBe("0.00");
  });
});

describe("formatDate", () => {
  it("formatea en espanol de Mexico", () => {
    const text = formatDate("2026-03-05T15:30:00Z");
    expect(text).toMatch(/2026/);
    expect(text).toMatch(/mar/i);
  });
});
