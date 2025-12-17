import { useEffect, useState } from 'react';
import { subscribeToApiLog } from '../../services/apiLog.js';

function shouldShow() {
  try {
    if (import.meta.env.VITE_DEBUG_API === '1') return true;
  } catch (_) {}
  try {
    const params = new URLSearchParams(window.location.search || '');
    return params.get('debug') === 'api';
  } catch (_) {}
  return false;
}

export function ApiDebugBadge() {
  const [entry, setEntry] = useState(null);

  useEffect(() => {
    const unsub = subscribeToApiLog(setEntry);
    return () => unsub();
  }, []);

  if (!shouldShow() || !entry) return null;

  const { method, url, status, type } = entry || {};

  return (
    <div className="fixed bottom-3 left-3 z-50 bg-black/80 text-white text-xs px-3 py-2 rounded-md shadow-lg max-w-[80vw] whitespace-nowrap overflow-hidden text-ellipsis">
      <span className="opacity-70 mr-2">[{type}]</span>
      <span className="font-semibold mr-2">{method}</span>
      <span className="opacity-90 mr-2">{url}</span>
      {status ? <span className="ml-2 opacity-80">• {status}</span> : null}
    </div>
  );
}

export default ApiDebugBadge;
