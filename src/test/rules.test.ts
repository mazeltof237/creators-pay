import { describe, expect, it } from "vitest";
import { parseYouTubeId, splitPayment } from "@/lib/data";

describe("revenu créateur", () => {
  it("retire la commission et les frais du montant payé", () => {
    expect(splitPayment(2500, 0.15, 0.02)).toEqual({ gross: 2500, commission: 375, fees: 50, net: 2075 });
  });
});

describe("lien YouTube", () => {
  it("accepte les liens YouTube valides", () => {
    expect(parseYouTubeId("https://youtu.be/jNQXAC9IVRw")).toBe("jNQXAC9IVRw");
    expect(parseYouTubeId("https://www.youtube.com/watch?t=4&v=jNQXAC9IVRw")).toBe("jNQXAC9IVRw");
  });
  it("refuse les autres sites et les liens incomplets", () => {
    expect(parseYouTubeId("https://example.com/watch?v=jNQXAC9IVRw")).toBeNull();
    expect(parseYouTubeId("https://youtube.com.evil.test/watch?v=jNQXAC9IVRw")).toBeNull();
    expect(parseYouTubeId("https://youtu.be/abc")).toBeNull();
  });
});
