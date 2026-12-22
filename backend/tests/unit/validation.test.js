const {
  validateRegistration, validateEquipment, validateBooking,
} = require('../../src/validation');

describe('registration', () => {
  const valid = { name: 'Ali', email: 'ali@example.com', password: 'longenough' };

  test('accepts valid input', () => expect(validateRegistration(valid)).toBeNull());
  test('rejects a bad email', () =>
    expect(validateRegistration({ ...valid, email: 'ali' })).toMatch(/email/));
  test('rejects a short password', () =>
    expect(validateRegistration({ ...valid, password: 'short' })).toMatch(/8 characters/));
  test('rejects a missing body', () => expect(validateRegistration(undefined)).toMatch(/Name/));
});

describe('equipment', () => {
  const valid = { name: 'Router', category: 'Networking', location: 'Lab 3', total_quantity: 3 };

  test('accepts valid input', () => expect(validateEquipment(valid)).toBeNull());
  test.each([0, -1, 1.5, '3'])('rejects quantity %p', (total_quantity) =>
    expect(validateEquipment({ ...valid, total_quantity })).toMatch(/quantity/));
});

describe('booking', () => {
  const valid = {
    equipment_id: 1, quantity: 1, start_date: '2030-01-10', end_date: '2030-01-12', purpose: 'Lab',
  };

  test('accepts valid input', () => expect(validateBooking(valid)).toBeNull());
  test('rejects an end date before the start date', () =>
    expect(validateBooking({ ...valid, end_date: '2030-01-09' })).toMatch(/End date/));
  test('rejects a date that does not exist', () =>
    expect(validateBooking({ ...valid, start_date: '2030-02-31' })).toMatch(/Valid start/));
});
