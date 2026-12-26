import { describe, expect, it } from "vitest";
import {
  arabicNumberWord,
  GATE_CHOICE_COUNT,
  generateGateChallenge,
} from "./number-words";

describe("arabicNumberWord", () => {
  it("formats units, tens, and compounds", () => {
    expect(arabicNumberWord(1)).toBe("واحد");
    expect(arabicNumberWord(10)).toBe("عشرة");
    expect(arabicNumberWord(11)).toBe("أحد عشر");
    expect(arabicNumberWord(20)).toBe("عشرون");
    expect(arabicNumberWord(23)).toBe("ثلاثة وعشرون");
    expect(arabicNumberWord(99)).toBe("تسعة وتسعون");
  });

  it("rejects out of range values", () => {
    expect(() => arabicNumberWord(0)).toThrow(RangeError);
    expect(() => arabicNumberWord(100)).toThrow(RangeError);
    expect(() => arabicNumberWord(2.5)).toThrow(RangeError);
  });
});

describe("generateGateChallenge", () => {
  it("builds six distinct choices containing the answer word", () => {
    const challenge = generateGateChallenge(() => 0.5);
    expect(challenge.choices).toHaveLength(GATE_CHOICE_COUNT);
    expect(new Set(challenge.choices).size).toBe(GATE_CHOICE_COUNT);
    expect(challenge.choices).toContain(challenge.answerWord);
    expect(challenge.prompt).toContain(challenge.answerWord);
  });

  it("keeps the target inside the allowed range for extreme random values", () => {
    const low = generateGateChallenge(() => 0);
    expect(low.target).toBe(4);
    expect(new Set(low.choices).size).toBe(GATE_CHOICE_COUNT);
    const high = generateGateChallenge(() => 0.999999999);
    expect(high.target).toBe(60);
    expect(new Set(high.choices).size).toBe(GATE_CHOICE_COUNT);
  });
});
