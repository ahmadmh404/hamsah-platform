import { useCallback, useEffect, useRef, useState } from "react";
import type { ChildResponse } from "@hamsa/contracts";
import { ApiError, type ClerkTokenGetter } from "@/lib/api/request";
import { fetchChild } from "../api";

export type ChildEditorLoadPhase =
  | { readonly kind: "loading" }
  | { readonly kind: "load_error" }
  | { readonly kind: "not_found" }
  | { readonly kind: "ready"; readonly child: ChildResponse | null };

export interface UseChildEditorLoaderResult {
  readonly phase: ChildEditorLoadPhase;
  readonly retry: () => void;
}

/**
 * Loads the child for the editor in edit mode. A null `childId` is add mode
 * and is ready immediately with a null child. A `not_found` answer becomes
 * its own phase; any other failure is a calm retry. Stale load responses are
 * ignored.
 */
export function useChildEditorLoader(
  childId: string | null,
  getToken: ClerkTokenGetter,
): UseChildEditorLoaderResult {
  const [phase, setPhase] = useState<ChildEditorLoadPhase>(() =>
    childId === null ? { kind: "ready", child: null } : { kind: "loading" },
  );
  const token = useRef(0);
  const getTokenRef = useRef(getToken);

  useEffect(() => {
    getTokenRef.current = getToken;
  }, [getToken]);

  const load = useCallback(() => {
    if (childId === null) return;
    const id = ++token.current;
    fetchChild(getTokenRef.current, childId).then(
      (child) => {
        if (id !== token.current) return;
        setPhase({ kind: "ready", child });
      },
      (error: unknown) => {
        if (id !== token.current) return;
        setPhase(
          error instanceof ApiError && error.code === "not_found"
            ? { kind: "not_found" }
            : { kind: "load_error" },
        );
      },
    );
  }, [childId]);

  useEffect(() => {
    if (childId === null) return undefined;
    load();
    return () => {
      token.current += 1;
    };
  }, [childId, load]);

  const retry = useCallback(() => {
    setPhase({ kind: "loading" });
    load();
  }, [load]);

  return { phase, retry };
}
