import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { LibraryLoader, SituationRowData } from "../types/library";
import {
  buildLibraryViewModel,
  mergeRows,
  type LibraryLoadPhase,
  type LibraryViewModel,
  type LoadMoreStatus,
} from "../utils/libraryViewModel";

export interface UseChildLibraryResult {
  readonly model: LibraryViewModel;
  readonly loadMore: () => void;
  readonly retry: () => void;
}

/** Cursor paging for one child's shelf. Responses from an older request are ignored. */
export const useChildLibrary = (
  loader: LibraryLoader,
): UseChildLibraryResult => {
  const [phase, setPhase] = useState<LibraryLoadPhase>("loading");
  const [rows, setRows] = useState<readonly SituationRowData[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [moreStatus, setMoreStatus] = useState<LoadMoreStatus>("idle");
  const [attempt, setAttempt] = useState(0);
  const requestId = useRef(0);
  const cursorRef = useRef<string | null>(null);
  const moreInFlight = useRef(false);

  useEffect(() => {
    const id = ++requestId.current;
    moreInFlight.current = false;
    setPhase("loading");
    setRows([]);
    setMoreStatus("idle");
    loader(null).then(
      (page) => {
        if (id !== requestId.current) return;
        cursorRef.current = page.nextCursor;
        setRows(page.rows);
        setNextCursor(page.nextCursor);
        setPhase("ready");
      },
      () => {
        if (id !== requestId.current) return;
        setPhase("failed");
      },
    );
    return () => {
      requestId.current += 1;
    };
  }, [loader, attempt]);

  const loadMore = useCallback(() => {
    if (moreInFlight.current || cursorRef.current === null) return;
    moreInFlight.current = true;
    const id = requestId.current;
    setMoreStatus("loading");
    loader(cursorRef.current).then(
      (page) => {
        moreInFlight.current = false;
        if (id !== requestId.current) return;
        cursorRef.current = page.nextCursor;
        setRows((prev) => mergeRows(prev, page.rows));
        setNextCursor(page.nextCursor);
        setMoreStatus("idle");
      },
      () => {
        moreInFlight.current = false;
        if (id !== requestId.current) return;
        setMoreStatus("failed");
      },
    );
  }, [loader]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const model = useMemo(
    () => buildLibraryViewModel(phase, rows, nextCursor, moreStatus),
    [phase, rows, nextCursor, moreStatus],
  );
  return { model, loadMore, retry };
};
