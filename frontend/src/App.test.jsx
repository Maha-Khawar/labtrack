import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import App from './App';
import { saveSession } from './api';

const reply = (status, body) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));

const EQUIPMENT = [
  { id: 1, name: 'LiDAR Sensor', category: 'Robotics', description: 'Scanner', location: 'Lab 4', total_quantity: 3, available_today: 3 },
  { id: 2, name: 'VR Headset', category: 'Computing', description: 'Headset', location: 'Lab 4', total_quantity: 2, available_today: 1 },
];

beforeEach(() => {
  localStorage.clear();
  // Fake backend
  vi.stubGlobal('fetch', vi.fn((url) => {
    if (url === '/api/health') return reply(200, { database: 'connected', server: 'api-1' });
    if (url === '/api/auth/login') return reply(401, { error: 'Invalid email or password' });
    if (url === '/api/equipment') return reply(200, EQUIPMENT);
    return reply(404, { error: 'Not found' });
  }));
});
afterEach(cleanup);

const open = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

test('visitors are sent to the login page', async () => {
  open('/equipment');
  expect(screen.getByRole('heading', { name: 'Log in' })).toBeTruthy();
  expect(await screen.findByText(/Served by api-1/)).toBeTruthy();
});

test('a failed login shows the error from the API', async () => {
  open('/login');
  await userEvent.type(screen.getByLabelText('Email'), 'a@b.co');
  await userEvent.type(screen.getByLabelText('Password'), 'wrong');
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
  expect((await screen.findByRole('alert')).textContent).toBe('Invalid email or password');
});

test('search filters the equipment list', async () => {
  saveSession({ token: 't', user: { id: 2, name: 'Demo', role: 'student' } });
  open('/equipment');
  await screen.findByText('LiDAR Sensor');
  await userEvent.type(screen.getByTestId('search'), 'vr');
  expect(screen.queryByText('LiDAR Sensor')).toBeNull();
  expect(screen.getByText('VR Headset')).toBeTruthy();
});

test('students do not see admin links', async () => {
  saveSession({ token: 't', user: { id: 2, name: 'Demo', role: 'student' } });
  open('/equipment');
  expect(screen.queryByText('Manage equipment')).toBeNull();
});
