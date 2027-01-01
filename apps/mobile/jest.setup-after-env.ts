import * as SecureStore from "expo-secure-store";
import { resetSelectedChildForTests } from "@/lib/selected-child-store";

// The selected child store is a module singleton; clear it between tests so a
// persisted selection never leaks into the next case.
afterEach(() => {
  resetSelectedChildForTests();
  const secure = SecureStore as unknown as { __memStore?: Map<string, string> };
  secure.__memStore?.clear();
});
