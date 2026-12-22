import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import SystemStatus from '../components/SystemStatus';

export default function AuthPage({ mode, onLogin }) {
  const registering = mode === 'register';
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      onLogin(await api(`/auth/${mode}`, { method: 'POST', body }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <section className="auth-intro">
        <span className="brand">LabTrack</span>
        <h1>Book lab equipment before someone else does.</h1>
        <p>See what is free, reserve it for your dates, and track every request.</p>
      </section>
      <section className="auth-panel">
        <form onSubmit={submit} data-testid="auth-form">
          <h2>{registering ? 'Create account' : 'Log in'}</h2>
          {registering && (
            <label>Full name<input name="name" autoComplete="name" required maxLength={100} /></label>
          )}
          <label>Email<input name="email" type="email" autoComplete="email" required /></label>
          <label>
            Password
            <input
              name="password" type="password" required minLength={registering ? 8 : undefined}
              autoComplete={registering ? 'new-password' : 'current-password'}
            />
          </label>
          {error && <p className="error" role="alert" data-testid="form-error">{error}</p>}
          <button type="submit" disabled={busy} data-testid="auth-submit">
            {registering ? 'Create account' : 'Log in'}
          </button>
          <p className="switch">
            {registering
              ? <>Already registered? <Link to="/login">Log in</Link></>
              : <>New here? <Link to="/register">Create an account</Link></>}
          </p>
        </form>
        <SystemStatus />
      </section>
    </div>
  );
}
