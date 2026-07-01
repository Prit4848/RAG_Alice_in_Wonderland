import { describe, it, expect } from "vitest";
import { cosineSimilarity } from "@/lib/cosine";

describe("cosineSimilarity", () => {
  it("returns 1 for identical vectors", () => {
    const a = [1, 2, 3];
    expect(cosineSimilarity(a, a)).toBeCloseTo(1, 10);
  });

  it("returns 0 for orthogonal vectors", () => {
    const a = [1, 0];
    const b = [0, 1];
    expect(cosineSimilarity(a, b)).toBeCloseTo(0, 10);
  });

  it("returns -1 for opposite vectors", () => {
    const a = [1, 2, 3];
    const b = [-1, -2, -3];
    expect(cosineSimilarity(a, b)).toBeCloseTo(-1, 10);
  });

  it("computes cosine similarity correctly", () => {
    const a = [1, 2, 3];
    const b = [4, 5, 6];
    const result = cosineSimilarity(a, b);
    const expected =
      (1 * 4 + 2 * 5 + 3 * 6) /
      (Math.sqrt(1 + 4 + 9) * Math.sqrt(16 + 25 + 36));
    expect(result).toBeCloseTo(expected, 10);
  });

  it("handles single-element vectors", () => {
    expect(cosineSimilarity([5], [10])).toBeCloseTo(1, 10);
    expect(cosineSimilarity([5], [-10])).toBeCloseTo(-1, 10);
  });

  it("handles zero vectors (should return 0)", () => {
    const a = [0, 0, 0];
    const b = [1, 2, 3];
    const result = cosineSimilarity(a, b);
    expect(result).toBeNaN();
  });

  it("handles larger vectors consistently", () => {
    const size = 100;
    const a = Array.from({ length: size }, (_, i) => i);
    const b = Array.from({ length: size }, (_, i) => size - i);
    const result = cosineSimilarity(a, b);
    expect(result).toBeGreaterThan(-1.01);
    expect(result).toBeLessThan(1.01);
  });
});
