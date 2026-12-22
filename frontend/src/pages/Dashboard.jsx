import { Link } from 'react-router-dom';
import { useLoad } from '../useLoad';

const COLUMNS = {
  display: 'grid',
  gap: '1.5rem',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
  alignItems: 'start',
  marginTop: '2rem',
};
const HEADING = { marginBottom: '.75rem' };

// The latest five bookings: the student's own, or everyone's for the admin
function RecentBookings({ admin }) {
  const { data, error } = useLoad(admin ? '/bookings' : '/bookings/mine');
  return (
    <section data-testid="recent-bookings">
      <h2 style={HEADING}>{admin ? 'Latest requests' : 'My recent bookings'}</h2>
      {error && <p className="error" role="alert">{error}</p>}
      {data && !data.length && <p>No bookings yet.</p>}
      {data?.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Equipment</th><th>{admin ? 'Student' : 'From'}</th><th>Status</th></tr></thead>
            <tbody>
              {data.slice(0, 5).map((b) => (
                <tr key={b.id}>
                  <td>{b.equipment_name}</td>
                  <td>{admin ? b.user_name : b.start_date}</td>
                  <td><span className={`status ${b.status}`}>{b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

// The five items with the smallest share of units free today
function Availability() {
  const { data, error } = useLoad('/equipment');
  const items = [...(data || [])]
    .sort((a, b) => a.available_today / a.total_quantity - b.available_today / b.total_quantity)
    .slice(0, 5);
  return (
    <section data-testid="availability">
      <h2 style={HEADING}>Availability today</h2>
      {error && <p className="error" role="alert">{error}</p>}
      {items.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Equipment</th><th>Free units</th></tr></thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td className="nowrap">
                    <meter min="0" max={item.total_quantity} value={item.available_today}
                      aria-label={`${item.name} free units`} />{' '}
                    {item.available_today} of {item.total_quantity}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default function Dashboard({ user }) {
  const { data, error } = useLoad('/stats');
  const admin = user.role === 'admin';
  const tiles = data && [
    ['Equipment types', data.equipment_types],
    ['Total units', data.total_units],
    [admin ? 'Requests to review' : 'My pending requests', data.pending],
    [admin ? 'Items on loan' : 'My approved bookings', data.approved],
  ];

  return (
    <>
      <h1 data-testid="dashboard-title">Welcome, {user.name}</h1>
      {error && <p className="error" role="alert">{error}</p>}
      {tiles && (
        <dl className="tiles" data-testid="stats">
          {tiles.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      )}
      <p>
        <Link className="button" to="/equipment">Browse equipment</Link>{' '}
        <Link className="button secondary" to={admin ? '/admin/bookings' : '/bookings'}>
          {admin ? 'Review requests' : 'See my bookings'}
        </Link>
      </p>
      <div style={COLUMNS}>
        <RecentBookings admin={admin} />
        <Availability />
      </div>
    </>
  );
}
