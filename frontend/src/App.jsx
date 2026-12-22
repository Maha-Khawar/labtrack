import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { clearSession, getSession, saveSession } from './api';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import Equipment from './pages/Equipment';
import Bookings from './pages/Bookings';
import ManageEquipment from './pages/ManageEquipment';

export default function App() {
  const [user, setUser] = useState(getSession()?.user || null);

  function logIn(session) {
    saveSession(session);
    setUser(session.user);
  }
  function logOut() {
    clearSession();
    setUser(null);
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<AuthPage key="login" mode="login" onLogin={logIn} />} />
        <Route path="/register" element={<AuthPage key="register" mode="register" onLogin={logIn} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  const isAdmin = user.role === 'admin';
  return (
    <Layout user={user} onLogout={logOut}>
      <Routes>
        <Route path="/" element={<Dashboard user={user} />} />
        <Route path="/equipment" element={<Equipment />} />
        <Route path="/bookings" element={<Bookings key="mine" />} />
        {isAdmin && <Route path="/admin/bookings" element={<Bookings key="all" admin />} />}
        {isAdmin && <Route path="/admin/equipment" element={<ManageEquipment />} />}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
