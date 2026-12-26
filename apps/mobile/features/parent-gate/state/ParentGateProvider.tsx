import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { ParentGateDialog } from "../components/organisms/ParentGateDialog";
import { ParentGateContext, type RequestGate } from "./parent-gate-context";

/**
 * Hosts the one parent gate dialog. Any feature calls `requestGate()` and gets
 * the one time gate token only if an adult passed the gate, otherwise null.
 * A second request while one is open shares the same answer.
 */
export function ParentGateProvider({ children }: PropsWithChildren) {
  const [open, setOpen] = useState(false);
  const pending = useRef<{
    promise: Promise<string | null>;
    resolve: (gateToken: string | null) => void;
  } | null>(null);

  const finish = useCallback((gateToken: string | null) => {
    const current = pending.current;
    pending.current = null;
    setOpen(false);
    current?.resolve(gateToken);
  }, []);

  const request = useCallback<RequestGate>(() => {
    if (pending.current) return pending.current.promise;
    let resolve: (gateToken: string | null) => void = () => undefined;
    const promise = new Promise<string | null>((res) => {
      resolve = res;
    });
    pending.current = { promise, resolve };
    setOpen(true);
    return promise;
  }, []);

  const value = useMemo(() => request, [request]);

  return (
    <ParentGateContext.Provider value={value}>
      {children}
      <ParentGateDialog
        visible={open}
        onPassed={(gateToken) => finish(gateToken)}
        onCancel={() => finish(null)}
      />
    </ParentGateContext.Provider>
  );
}
