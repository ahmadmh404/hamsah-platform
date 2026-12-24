import { buildLibraryRows, libraryChildren, libraryConfig } from "./mockData";
import type {
  LibraryLoader,
  LibraryPage,
  LibraryScenario,
  LibraryScenarioKey,
} from "../types/library";

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/** Pages `all` by numeric cursor (the cursor is the next start index). */
const paged =
  (all: ReturnType<typeof buildLibraryRows>, ms = 400): LibraryLoader =>
  async (cursor) => {
    await delay(ms);
    const start = cursor === null ? 0 : Number(cursor);
    const end = start + libraryConfig.pageSize;
    const page: LibraryPage = {
      rows: all.slice(start, end),
      nextCursor: end < all.length ? String(end) : null,
    };
    return page;
  };

/**
 * Mock loaders per Library scenario.
 * `loading` never settles; `error` fails once; `loading_more` never settles after page 1;
 * `load_more_error` fails page 2 once.
 */
export const createMockLibrary = (
  scenario: LibraryScenarioKey,
): LibraryScenario => {
  const child = libraryChildren.adam;
  switch (scenario) {
    case "loading":
      return { child, loader: () => new Promise<LibraryPage>(() => undefined) };
    case "empty":
      return { child, loader: paged([]) };
    case "error": {
      let attempts = 0;
      const ok = paged(buildLibraryRows(14));
      return {
        child,
        loader: async (cursor) => {
          attempts += 1;
          if (attempts === 1) {
            await delay(400);
            throw new Error("network");
          }
          return ok(cursor);
        },
      };
    }
    case "loading_more": {
      const ok = paged(buildLibraryRows(25), 200);
      return {
        child,
        loader: (cursor) =>
          cursor === null
            ? ok(cursor)
            : new Promise<LibraryPage>(() => undefined),
      };
    }
    case "load_more_error": {
      const ok = paged(buildLibraryRows(25), 300);
      let failed = false;
      return {
        child,
        loader: async (cursor) => {
          if (cursor !== null && !failed) {
            failed = true;
            await delay(300);
            throw new Error("network");
          }
          return ok(cursor);
        },
      };
    }
    case "long_name_exact_page":
      return {
        child: libraryChildren.longName,
        loader: paged(buildLibraryRows(libraryConfig.pageSize)),
      };
    default:
      return { child, loader: paged(buildLibraryRows(14)) };
  }
};
