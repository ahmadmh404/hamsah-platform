/**
 * Polls an assertion with plain timers between tries. The mock services settle on real timers outside any
 * act scope, so this avoids RNTL's waitFor/findBy, which stopped flushing those updates in this setup.
 */
export const until = async (
  assertion: () => void,
  timeoutMs = 4000,
): Promise<void> => {
  const started = Date.now();
  for (;;) {
    try {
      assertion();
      return;
    } catch (error) {
      if (Date.now() - started > timeoutMs) throw error;
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
  }
};
