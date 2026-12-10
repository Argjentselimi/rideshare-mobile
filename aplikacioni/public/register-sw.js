if ("serviceWorker" in navigator) {
  const register = () => {
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
  };

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(register, { timeout: 3000 });
  } else {
    window.setTimeout(register, 1500);
  }
}
