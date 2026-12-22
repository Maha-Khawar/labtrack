import { useState } from 'react';
import { api } from '../api';
import { useLoad } from '../useLoad';

// Used for both "My bookings" and the admin "All bookings" page
export default function Bookings({ admin = false }) {
  const { data, error, reload } = useLoad(admin ? '/bookings' : '/bookings/mine');
  const [actionError, setActionError] = useState('');

  async function change(path, body) {
    setActionError('');
    try {
      await api(path, { method: 'PATCH', body });
    } catch (err) {
      setActionError(err.message);
    }
    reload();
  }
  const setStatus = (id, status) => change(`/bookings/${id}/status`, { status });

  return (
    <>
      <h1>{admin ? 'All bookings' : 'My bookings'}</h1>
      {(error || actionError) && <p className="error" role="alert">{error || actionError}</p>}
      {data && !data.length && <p>No bookings yet. Pick something from the Equipment page.</p>}
      {data?.length > 0 && (
        <div className="table-wrap">
          <table data-testid="bookings-table">
            <thead>
              <tr>
                <th>Equipment</th>{admin && <th>Student</th>}<th>Qty</th><th>Dates</th>
                <th>Purpose</th><th>Status</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.map((b) => (
                <tr key={b.id}>
                  <td>{b.equipment_name}</td>
                  {admin && <td>{b.user_name}</td>}
                  <td>{b.quantity}</td>
                  <td className="nowrap">{b.start_date} to {b.end_date}</td>
                  <td>{b.purpose}</td>
                  <td><span className={`status ${b.status}`}>{b.status}</span></td>
                  <td className="nowrap">
                    {admin && b.status === 'pending' && (
                      <>
                        <button type="button" className="small" onClick={() => setStatus(b.id, 'approved')}>Approve</button>{' '}
                        <button type="button" className="small secondary" onClick={() => setStatus(b.id, 'rejected')}>Reject</button>
                      </>
                    )}
                    {admin && b.status === 'approved' && (
                      <button type="button" className="small secondary" onClick={() => setStatus(b.id, 'returned')}>Mark returned</button>
                    )}
                    {!admin && b.status === 'pending' && (
                      <button type="button" className="small secondary" onClick={() => change(`/bookings/${b.id}/cancel`)}>Cancel</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
