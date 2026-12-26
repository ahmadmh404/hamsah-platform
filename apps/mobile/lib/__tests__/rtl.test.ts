import { enforceNativeRtl, shouldForceNativeRtl } from "../rtl";

describe("RTL enforcement", () => {
  it("reasserts RTL on native when the device starts in LTR", () => {
    expect(shouldForceNativeRtl({ isWeb: false, isRtl: false })).toBe(true);
    const manager = { allowRTL: jest.fn(), forceRTL: jest.fn() };
    expect(enforceNativeRtl({ isWeb: false, isRtl: false }, manager)).toBe(
      true,
    );
    expect(manager.allowRTL).toHaveBeenCalledWith(true);
    expect(manager.forceRTL).toHaveBeenCalledWith(true);
  });

  it("leaves native RTL alone once forced and never touches web", () => {
    const manager = { allowRTL: jest.fn(), forceRTL: jest.fn() };
    expect(enforceNativeRtl({ isWeb: false, isRtl: true }, manager)).toBe(
      false,
    );
    expect(enforceNativeRtl({ isWeb: true, isRtl: false }, manager)).toBe(
      false,
    );
    expect(manager.allowRTL).not.toHaveBeenCalled();
    expect(manager.forceRTL).not.toHaveBeenCalled();
  });
});
