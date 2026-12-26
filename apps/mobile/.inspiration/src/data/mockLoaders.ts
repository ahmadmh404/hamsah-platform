import type { HomeLoader, HomeScenarioKey, HomeSnapshot } from "../types/home";
import { mockSnapshots } from "./mockData";

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

const resolveWith =
  (snapshot: HomeSnapshot, ms = 400): HomeLoader =>
  async () => {
    await delay(ms);
    return snapshot;
  };

/**
 * Mock loaders for each Home scenario.
 * `loading` never settles; `error` fails once then recovers on retry; `error_total` always rejects.
 */
export const createMockLoader = (scenario: HomeScenarioKey): HomeLoader => {
  switch (scenario) {
    case "loading":
      return () => new Promise<HomeSnapshot>(() => undefined);
    case "first_run":
      return resolveWith(mockSnapshots.firstRun);
    case "no_active_situation":
      return resolveWith(mockSnapshots.noActiveSituation);
    case "checkin_due":
      return resolveWith(mockSnapshots.checkInDue);
    case "long_names_max_children":
      return resolveWith(mockSnapshots.longNamesMaxChildren);
    case "error": {
      let attempts = 0;
      return async () => {
        await delay(400);
        attempts += 1;
        return attempts === 1
          ? mockSnapshots.situationsFailed
          : mockSnapshots.default;
      };
    }
    case "error_total":
      return async () => {
        await delay(400);
        throw new Error("network");
      };
    default:
      return resolveWith(mockSnapshots.default);
  }
};
