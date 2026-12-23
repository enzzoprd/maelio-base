import { describe, expect, it } from "vitest";
import { calculate } from "@/lib/calculator";

const deg = { angle: "deg" as const };
const rad = { angle: "rad" as const };
const text = (input: string, options = deg) => {
  const r = calculate(input, options);
  return r.ok ? r.text : `ERREUR: ${r.error}`;
};

describe("calculatrice", () => {
  it("respecte les priorités et les parenthèses", () => {
    expect(text("2+3*4")).toBe("14");
    expect(text("(2+3)*4")).toBe("20");
    expect(text("2^3^2")).toBe("512");
    expect(text("-2^2")).toBe("-4");
    expect(text("2^-1")).toBe("0,5");
  });
  it("accepte la multiplication implicite et les symboles français", () => {
    expect(text("2(3+4)")).toBe("14");
    expect(text("2×3÷4")).toBe("1,5");
    expect(text("2π", rad)).toBe("6,28318530718");
  });
  it("calcule les fonctions en degrés et en radians", () => {
    expect(text("sin(30)")).toBe("0,5");
    expect(text("cos(180)")).toBe("-1");
    expect(text("sin(180)")).toBe("0");
    expect(text("sin(pi/2)", rad)).toBe("1");
    expect(text("atan(1)")).toBe("45");
    expect(text("sqrt(16)")).toBe("4");
    expect(text("ln(e)")).toBe("1");
    expect(text("log(1000)")).toBe("3");
  });
  it("gère factorielle, pourcentage, Rép et virgule", () => {
    expect(text("5!")).toBe("120");
    expect(text("50%")).toBe("0,5");
    expect(text("0,1+0,2")).toBe("0,3");
    expect(calculate("ans*2", { angle: "deg", ans: 21 })).toMatchObject({ ok: true, text: "42" });
  });
  it("complète la parenthèse finale", () => {
    expect(text("(2+3")).toBe("5");
  });
  it("signale les erreurs en français", () => {
    expect(text("1/0")).toMatch(/^ERREUR/);
    expect(text("sqrt(-1)")).toMatch(/^ERREUR/);
    expect(text("tan(90)")).toMatch(/^ERREUR/);
    expect(text("2+")).toMatch(/^ERREUR/);
    expect(text("")).toMatch(/^ERREUR/);
    expect(text("2 3")).toMatch(/^ERREUR/);
    expect(text("foo(2)")).toMatch(/^ERREUR/);
    expect(text("2$3")).toMatch(/^ERREUR/);
    expect(text("(-1)!")).toMatch(/^ERREUR/);
  });
});
