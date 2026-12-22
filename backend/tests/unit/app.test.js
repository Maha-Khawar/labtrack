const request = require('supertest');
const jwt = require('jsonwebtoken');

// Replace the real database with a fake one, so these tests need no PostgreSQL
jest.mock('../../src/db', () => ({ query: jest.fn(), connect: jest.fn() }));
const db = require('../../src/db');
const app = require('../../src/app');

const token = (role) => jwt.sign({ id: 1, name: 'Test', role }, process.env.JWT_SECRET);

beforeEach(() => {
  jest.resetAllMocks();
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

test('health is ok when the database answers', async () => {
  db.query.mockResolvedValue({ rows: [] });
  const res = await request(app).get('/api/health');
  expect(res.status).toBe(200);
  expect(res.body.database).toBe('connected');
});

test('health returns 503 when the database is down', async () => {
  db.query.mockRejectedValue(new Error('down'));
  const res = await request(app).get('/api/health');
  expect(res.status).toBe(503);
  expect(res.body.database).toBe('disconnected');
});

test('equipment needs a login', async () => {
  expect((await request(app).get('/api/equipment')).status).toBe(401);
});

test('a student cannot add equipment', async () => {
  const res = await request(app).post('/api/equipment')
    .set('Authorization', `Bearer ${token('student')}`).send({});
  expect(res.status).toBe(403);
  expect(db.query).not.toHaveBeenCalled();
});

test('unknown routes return 404', async () => {
  expect((await request(app).get('/api/nothing')).status).toBe(404);
});
