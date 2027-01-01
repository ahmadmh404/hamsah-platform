import * as SecureStore from "expo-secure-store";
import {
  clearLoadedSelectedChild,
  getSelectedChild,
  loadSelectedChild,
  resetSelectedChildForTests,
  selectChild,
} from "./selected-child-store";

const mockGet = jest.mocked(SecureStore.getItemAsync);
const mockSet = jest.mocked(SecureStore.setItemAsync);
const mockDelete = jest.mocked(SecureStore.deleteItemAsync);

beforeEach(() => {
  resetSelectedChildForTests();
  mockGet.mockClear();
  mockSet.mockClear();
  mockDelete.mockClear();
});

describe("selected child store", () => {
  it("loads the stored id for a session and exposes it as ready", async () => {
    await mockSet("hamsa.selectedChild.user_1", "child-a");
    await loadSelectedChild("user_1");
    expect(getSelectedChild()).toEqual({ childId: "child-a", status: "ready" });
  });

  it("starts with no selection when nothing is stored", async () => {
    await loadSelectedChild("user_2");
    expect(getSelectedChild()).toEqual({ childId: null, status: "ready" });
  });

  it("persists a new selection and clears it when null", () => {
    void loadSelectedChild("user_1");
    selectChild("child-b");
    expect(mockSet).toHaveBeenCalledWith(
      "hamsa.selectedChild.user_1",
      "child-b",
    );
    selectChild(null);
    expect(mockDelete).toHaveBeenCalledWith("hamsa.selectedChild.user_1");
  });

  it("keeps selections per user so they never leak across accounts", async () => {
    await mockSet("hamsa.selectedChild.user_1", "child-a");
    await mockSet("hamsa.selectedChild.user_2", "child-b");
    await loadSelectedChild("user_1");
    expect(getSelectedChild().childId).toBe("child-a");
    await loadSelectedChild("user_2");
    expect(getSelectedChild().childId).toBe("child-b");
  });

  it("clearSelectedChild drops the in-memory value and storage entry", () => {
    void loadSelectedChild("user_1");
    selectChild("child-a");
    clearLoadedSelectedChild();
    expect(getSelectedChild()).toEqual({ childId: null, status: "idle" });
    expect(mockDelete).toHaveBeenCalledWith("hamsa.selectedChild.user_1");
  });

  it("falls back to no selection when the storage read fails", async () => {
    mockGet.mockRejectedValueOnce(new Error("storage down"));
    await loadSelectedChild("user_1");
    expect(getSelectedChild()).toEqual({ childId: null, status: "ready" });
  });

  it("recovers when the same session is loaded again after a clear", async () => {
    await loadSelectedChild("user_1");
    clearLoadedSelectedChild();
    await loadSelectedChild("user_1");
    expect(getSelectedChild().status).toBe("ready");
  });

  it("recovers when the same session is loaded again while already loading", async () => {
    // First load starts and is in flight.
    const first = loadSelectedChild("user_1");
    // A second call for the same session must not strand the state.
    await loadSelectedChild("user_1");
    await first;
    expect(getSelectedChild().status).toBe("ready");
  });
});
