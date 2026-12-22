import { NavLink } from 'react-router-dom';
import SystemStatus from './SystemStatus';

export default function Layout({ user, onLogout, children }) {
  return (
    <div className="shell">
      <header className="topbar">
        <span className="brand">LabTrack</span>
        <nav>
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/equipment">Equipment</NavLink>
          <NavLink to="/bookings">My bookings</NavLink>
          {user.role === 'admin' && <NavLink to="/admin/bookings">All bookings</NavLink>}
          {user.role === 'admin' && <NavLink to="/admin/equipment">Manage equipment</NavLink>}
        </nav>
        <div className="account">
          <span data-testid="user-name">{user.name}</span>
          <button type="button" className="quiet" onClick={onLogout} data-testid="logout">Log out</button>
        </div>
      </header>
      <main>{children}</main>
      <footer><SystemStatus /></footer>
    </div>
  );
}
