const subscribers = new Set();

export function subscribeToApiLog(fn) {
  subscribers.add(fn);
  return () => subscribers.delete(fn);
}

export function pushApiLog(entry) {
  subscribers.forEach((fn) => {
    try { fn(entry); } catch (_) {}
  });
}

export default { subscribeToApiLog, pushApiLog };
