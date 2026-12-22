// Runs against a real PostgreSQL that has database/init.sql loaded.
const request = require('supertest');
const app = require('../../src/app');
const db = require('../../src/db');

const login = async (email, password) =>
  (await request(app).post('/api/auth/login').send({ email, password })).body.token;

let student;
let admin;
let equipment;

beforeAll(async () => {
  student = await login('student@labtrack.test', 'Student123!');
  admin = await login('admin@labtrack.test', 'Admin123!');
  const res = await request(app).post('/api/equipment').set('Authorization', `Bearer ${admin}`)
    .send({ name: `Test item ${Date.now()}`, category: 'Test', location: 'Lab', total_quantity: 2 });
  equipment = res.body;
});

afterAll(async () => {
  if (equipment) {
    await db.query('DELETE FROM bookings WHERE equipment_id = $1', [equipment.id]);
    await db.query('DELETE FROM equipment WHERE id = $1', [equipment.id]);
  }
  await db.end();
});

const book = (changes) => request(app).post('/api/bookings')
  .set('Authorization', `Bearer ${student}`)
  .send({
    equipment_id: equipment.id, quantity: 2, start_date: '2090-01-10', end_date: '2090-01-12',
    purpose: 'Integration test', ...changes,
  });

test('wrong password is rejected', async () => {
  const res = await request(app).post('/api/auth/login')
    .send({ email: 'student@labtrack.test', password: 'wrong' });
  expect(res.status).toBe(401);
});

test('equipment list comes from the database', async () => {
  const res = await request(app).get('/api/equipment?search=raspberry')
    .set('Authorization', `Bearer ${student}`);
  expect(res.status).toBe(200);
  expect(res.body[0].name).toBe('Raspberry Pi 5 Kit');
});

test('booking flow: create, block overlap, approve, return', async () => {
  const created = await book();
  expect(created.status).toBe(201);
  expect(created.body.start_date).toBe('2090-01-10');

  expect((await book({ quantity: 1, start_date: '2090-01-12', end_date: '2090-01-13' })).status).toBe(409);
  expect((await book({ start_date: '2090-01-13', end_date: '2090-01-14' })).status).toBe(201);

  const setStatus = (status) => request(app).patch(`/api/bookings/${created.body.id}/status`)
    .set('Authorization', `Bearer ${admin}`).send({ status });
  expect((await setStatus('approved')).status).toBe(200);
  expect((await setStatus('rejected')).status).toBe(409);
  expect((await setStatus('returned')).status).toBe(200);
});

test('two simultaneous bookings cannot take the same units', async () => {
  const dates = { start_date: '2091-01-01', end_date: '2091-01-02' };
  const results = await Promise.all([book(dates), book(dates)]);
  expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
});

test('a booking in the past is rejected', async () => {
  expect((await book({ start_date: '2020-01-01', end_date: '2020-01-02' })).status).toBe(400);
});
