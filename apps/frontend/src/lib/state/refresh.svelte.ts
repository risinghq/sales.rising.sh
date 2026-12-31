/**
 * Runs `refresh` again and again while the component is mounted and its tab is
 * on screen, and at once when the tab comes back. A run waits for the one
 * before it. A failed run is left to the next: what is on screen stays.
 */
export function refreshWhileVisible(
  refresh: () => Promise<unknown>,
  everyMs = 3000,
) {
  $effect(() => {
    let isRunning = false;

    async function run() {
      if (isRunning || document.hidden) return;

      isRunning = true;
      await refresh().catch(() => {});
      isRunning = false;
    }

    const timer = setInterval(run, everyMs);
    document.addEventListener("visibilitychange", run);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", run);
    };
  });
}
