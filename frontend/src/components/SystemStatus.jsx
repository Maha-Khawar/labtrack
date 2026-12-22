import { useEffect, useState } from 'react';

// Shows live proof that frontend -> backend -> database are connected
export default function SystemStatus() {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const check = () =>
      fetch('/api/health')
        .then((res) => res.json())
        .then(setStatus)
        .catch(() => setStatus({ status: 'error', database: 'unknown' }));
    check();
    const timer = setInterval(check, 10000);
    return () => clearInterval(timer);
  }, []);

  const apiUp = Boolean(status?.server);
  const dbUp = status?.database === 'connected';
  return (
    <div className="system-status" data-testid="system-status">
      <span className={apiUp ? 'dot up' : 'dot'} />
      Backend: {status ? (apiUp ? 'connected' : 'not reachable') : 'checking'}
      <span className={dbUp ? 'dot up' : 'dot'} />
      Database: {status?.database || 'checking'}
      {apiUp && <span className="server">Served by {status.server}</span>}
    </div>
  );
}
