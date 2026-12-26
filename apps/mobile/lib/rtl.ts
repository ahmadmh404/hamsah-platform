export interface RtlPlatformState {
  readonly isWeb: boolean;
  readonly isRtl: boolean;
}

export interface RtlManager {
  allowRTL(allow: boolean): void;
  forceRTL(force: boolean): void;
}

/**
 * Decides whether native layout direction must be forced to RTL.
 *
 * A device set to a Latin language (for example English) starts React Native
 * in LTR. `forceRTL(true)` takes effect on the next reload, so callers that
 * receive true must reload before trusting native layout metrics. The root
 * view also pins Yoga direction so the first frame is correct while the
 * preference is being applied.
 */
export function shouldForceNativeRtl(platform: RtlPlatformState): boolean {
  return !platform.isWeb && !platform.isRtl;
}

export function enforceNativeRtl(
  platform: RtlPlatformState,
  manager: RtlManager,
): boolean {
  if (!shouldForceNativeRtl(platform)) return false;
  manager.allowRTL(true);
  manager.forceRTL(true);
  return true;
}
