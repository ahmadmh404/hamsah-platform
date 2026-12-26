import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@clerk/expo";
import { useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/request";
import { createChild, deleteChild, fetchChild, updateChild } from "../api";
import {
  buildChildPatch,
  emptyChildForm,
  formFromChild,
  isDirty,
  toCreateInput,
  validateChildForm,
} from "../lib/form";
import { MAX_CHILDREN } from "../data/copy";
import type {
  ChildEditorCloseReason,
  ChildEditorPhase,
  ChildFormErrors,
  ChildFormValues,
  DeleteStatus,
  SaveFailure,
  SaveStatus,
} from "../types";

export interface UseChildEditorOptions {
  /** Opens the parent gate; resolves the one time token when an adult passed it. */
  readonly requestGate: () => Promise<string | null>;
  readonly onClose: (reason: ChildEditorCloseReason) => void;
}

export interface UseChildEditorResult {
  readonly mode: "add" | "edit";
  readonly phase: ChildEditorPhase;
  readonly values: ChildFormValues;
  /** Shown only after the first save attempt. */
  readonly errors: ChildFormErrors;
  readonly saveStatus: SaveStatus;
  readonly saveFailure: SaveFailure;
  readonly deleteStatus: DeleteStatus;
  readonly confirmingDelete: boolean;
  readonly confirmingDiscard: boolean;
  readonly setName: (name: string) => void;
  readonly setAge: (age: ChildFormValues["ageYears"]) => void;
  readonly setGender: (gender: ChildFormValues["gender"]) => void;
  readonly save: () => void;
  readonly requestClose: () => void;
  readonly keepEditing: () => void;
  readonly discard: () => void;
  readonly askDelete: () => void;
  readonly cancelDelete: () => void;
  readonly confirmDelete: () => void;
  readonly retryLoad: () => void;
}

/**
 * Owns the child editor's async and stateful orchestration: load in edit mode,
 * save (create or patch), discard confirmation, and delete behind the gate.
 */
export function useChildEditor(
  childId: string | null,
  { requestGate, onClose }: UseChildEditorOptions,
): UseChildEditorResult {
  const { getToken } = useAuth();
  const queryClient = useQueryClient();
  // Clerk's getToken changes identity on every render; keep it in a ref so
  // effects that fetch do not re-run in a loop on each render.
  const getTokenRef = useRef(getToken);
  useEffect(() => {
    getTokenRef.current = getToken;
  }, [getToken]);
  const mode = childId === null ? "add" : "edit";
  const [phase, setPhase] = useState<ChildEditorPhase>(
    mode === "add" ? "ready" : "loading",
  );
  const [values, setValues] = useState<ChildFormValues>(emptyChildForm);
  const [initial, setInitial] = useState<ChildFormValues>(emptyChildForm);
  const [attempted, setAttempted] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [saveFailure, setSaveFailure] = useState<SaveFailure>(null);
  const [deleteStatus, setDeleteStatus] = useState<DeleteStatus>("idle");
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const busy = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (childId === null) return undefined;
    let active = true;
    fetchChild(getTokenRef.current, childId).then(
      (loaded) => {
        if (!active) return;
        const form = formFromChild(loaded);
        setValues(form);
        setInitial(form);
        setPhase("ready");
      },
      (error: unknown) => {
        if (!active) return;
        setPhase(
          error instanceof ApiError && error.code === "not_found"
            ? "missing"
            : "failed",
        );
      },
    );
    return () => {
      active = false;
    };
  }, [childId, attempt]);

  const invalidateChildQueries = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ["children"] });
    void queryClient.invalidateQueries({ queryKey: ["home"] });
    void queryClient.invalidateQueries({ queryKey: ["settings"] });
  }, [queryClient]);

  const clearFailures = useCallback(() => {
    setSaveFailure(null);
    setSaveStatus((current) => (current === "failed" ? "idle" : current));
  }, []);

  const setName = useCallback(
    (name: string) => {
      setValues((current) => ({ ...current, firstName: name }));
      clearFailures();
    },
    [clearFailures],
  );
  const setAge = useCallback(
    (age: ChildFormValues["ageYears"]) => {
      setValues((current) => ({ ...current, ageYears: age }));
      clearFailures();
    },
    [clearFailures],
  );
  const setGender = useCallback(
    (gender: ChildFormValues["gender"]) => {
      setValues((current) => ({ ...current, gender }));
      clearFailures();
    },
    [clearFailures],
  );

  const save = useCallback(() => {
    if (busy.current || phase !== "ready") return;
    setAttempted(true);
    const input = toCreateInput(values);
    if (!input) return;
    if (mode === "edit" && !isDirty(values, initial)) {
      onClose("dismissed");
      return;
    }
    busy.current = true;
    setSaveStatus("saving");
    setSaveFailure(null);

    const request =
      mode === "add" || childId === null
        ? createChild(getToken, input)
        : (() => {
            const patch = buildChildPatch(values, initial);
            return patch
              ? updateChild(getToken, childId, patch)
              : Promise.resolve(null);
          })();

    request.then(
      () => {
        busy.current = false;
        if (!mounted.current) return;
        setSaveStatus("idle");
        invalidateChildQueries();
        onClose("saved");
      },
      (error: unknown) => {
        busy.current = false;
        if (!mounted.current) return;
        setSaveStatus("failed");
        setSaveFailure(
          error instanceof ApiError && error.code === "conflict"
            ? "limit_reached"
            : "network",
        );
      },
    );
  }, [
    childId,
    getToken,
    initial,
    invalidateChildQueries,
    mode,
    onClose,
    phase,
    values,
  ]);

  const requestClose = useCallback(() => {
    if (busy.current) return;
    if (phase === "ready" && isDirty(values, initial)) {
      setConfirmingDiscard(true);
    } else {
      onClose("dismissed");
    }
  }, [initial, onClose, phase, values]);

  const keepEditing = useCallback(() => setConfirmingDiscard(false), []);
  const discard = useCallback(() => {
    setConfirmingDiscard(false);
    onClose("dismissed");
  }, [onClose]);

  const askDelete = useCallback(() => {
    if (busy.current || mode !== "edit") return;
    setDeleteStatus("idle");
    setConfirmingDelete(true);
  }, [mode]);
  const cancelDelete = useCallback(() => setConfirmingDelete(false), []);
  const confirmDelete = useCallback(() => {
    if (busy.current || childId === null) return;
    setConfirmingDelete(false);
    busy.current = true;
    requestGate()
      .then(async (gateToken) => {
        if (!gateToken) {
          busy.current = false;
          return;
        }
        if (mounted.current) setDeleteStatus("deleting");
        try {
          await deleteChild(getToken, childId, gateToken);
          busy.current = false;
          if (!mounted.current) return;
          setDeleteStatus("idle");
          invalidateChildQueries();
          onClose("deleted");
        } catch {
          busy.current = false;
          if (mounted.current) setDeleteStatus("failed");
        }
      })
      .catch(() => {
        busy.current = false;
      });
  }, [childId, getToken, invalidateChildQueries, onClose, requestGate]);

  const retryLoad = useCallback(() => setAttempt((n) => n + 1), []);
  const errors = useMemo(
    () => (attempted ? validateChildForm(values) : {}),
    [attempted, values],
  );

  return {
    mode,
    phase,
    values,
    errors,
    saveStatus,
    saveFailure,
    deleteStatus,
    confirmingDelete,
    confirmingDiscard,
    setName,
    setAge,
    setGender,
    save,
    requestClose,
    keepEditing,
    discard,
    askDelete,
    cancelDelete,
    confirmDelete,
    retryLoad,
  };
}

export { MAX_CHILDREN };
