export const GATE_TARGET_MIN = 4;
export const GATE_TARGET_MAX = 60;
export const GATE_CHOICE_COUNT = 6;
export const GATE_MAX_ATTEMPTS = 3;
export const GATE_COOLDOWN_SECONDS = 60;
export const GATE_CHALLENGE_TTL_SECONDS = 10 * 60;
export const GATE_TOKEN_TTL_SECONDS = 5 * 60;

const UNITS = [
  "",
  "واحد",
  "اثنان",
  "ثلاثة",
  "أربعة",
  "خمسة",
  "ستة",
  "سبعة",
  "ثمانية",
  "تسعة",
];
const COMBINING = [
  "",
  "أحد",
  "اثنا",
  "ثلاثة",
  "أربعة",
  "خمسة",
  "ستة",
  "سبعة",
  "ثمانية",
  "تسعة",
];
const TENS = [
  "",
  "عشرة",
  "عشرون",
  "ثلاثون",
  "أربعون",
  "خمسون",
  "ستون",
  "سبعون",
  "ثمانون",
  "تسعون",
];

/** Arabic number words for 1 to 99, enough for the Parent Gate. */
export function arabicNumberWord(value: number): string {
  if (!Number.isInteger(value) || value < 1 || value > 99)
    throw new RangeError("Arabic number words cover 1 to 99 only");
  if (value < 10) return UNITS[value]!;
  if (value === 10) return TENS[1]!;
  if (value < 20) return `${COMBINING[value - 10]!} عشر`;
  const unit = value % 10;
  const ten = Math.floor(value / 10);
  return unit === 0 ? TENS[ten]! : `${UNITS[unit]!} و${TENS[ten]!}`;
}

export interface GeneratedChallenge {
  readonly target: number;
  readonly answerWord: string;
  readonly prompt: string;
  readonly choices: readonly string[];
}

function randomInt(random: () => number, min: number, max: number): number {
  const span = max - min + 1;
  const bounded = Math.min(Math.max(random(), 0), 0.999999999);
  return min + Math.floor(bounded * span);
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = randomInt(random, 0, index);
    [copy[index], copy[swap]] = [copy[swap]!, copy[index]!];
  }
  return copy;
}

/** Six distinct number words including the target, shuffled. Terminates for any random source. */
export function generateGateChallenge(
  random: () => number = Math.random,
): GeneratedChallenge {
  const target = randomInt(random, GATE_TARGET_MIN, GATE_TARGET_MAX);
  const pool: number[] = [];
  for (let value = GATE_TARGET_MIN; value <= GATE_TARGET_MAX; value += 1) {
    if (value !== target) pool.push(value);
  }
  const distractors = shuffle(pool, random).slice(0, GATE_CHOICE_COUNT - 1);
  const numbers = [target, ...distractors];
  const answerWord = arabicNumberWord(target);
  return {
    target,
    answerWord,
    prompt: `اضغط على الرقم ${answerWord}`,
    choices: shuffle(numbers, random).map(arabicNumberWord),
  };
}
