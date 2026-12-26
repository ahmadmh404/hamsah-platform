import { buildGateViewState, initialGateState } from "../lib/view-model";

describe("gate view model", () => {
  it("disables choices while loading, verifying, or cooling down", () => {
    const loading = buildGateViewState({
      ...initialGateState(),
      phase: "loading",
    });
    expect(loading.choicesDisabled).toBe(true);

    const verifying = buildGateViewState({
      ...initialGateState(),
      phase: "ready",
      verifying: true,
      challenge: {
        challengeId: "123e4567-e89b-42d3-a456-426614174000",
        prompt: "اضغط على الرقم ثلاثة",
        choices: ["a", "b", "c", "d", "e", "f"],
        attemptsRemaining: 3,
        cooldownSecondsRemaining: 0,
      },
    });
    expect(verifying.choicesDisabled).toBe(true);
    expect(verifying.locked).toBe(false);

    const locked = buildGateViewState({
      ...initialGateState(),
      phase: "ready",
      cooldownSeconds: 60,
    });
    expect(locked.locked).toBe(true);
    expect(locked.choicesDisabled).toBe(true);

    const ready = buildGateViewState({
      ...initialGateState(),
      phase: "ready",
      challenge: {
        challengeId: "123e4567-e89b-42d3-a456-426614174000",
        prompt: "اضغط على الرقم ثلاثة",
        choices: ["a", "b", "c", "d", "e", "f"],
        attemptsRemaining: 3,
        cooldownSecondsRemaining: 0,
      },
    });
    expect(ready.choicesDisabled).toBe(false);
  });
});
