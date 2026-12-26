import { createContext, useContext } from "react";

export type RequestGate = () => Promise<string | null>;

export const ParentGateContext = createContext<RequestGate | null>(null);

export function useParentGate(): RequestGate {
  const value = useContext(ParentGateContext);
  if (!value) throw new Error("ParentGateProvider is missing");
  return value;
}
