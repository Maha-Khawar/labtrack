const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const isText = (value, max) =>
  typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max;

function isDate(value) {
  if (typeof value !== 'string' || !DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

// Each function returns an error message, or null when the input is valid.

function validateRegistration({ name, email, password } = {}) {
  if (!isText(name, 100)) return 'Name is required';
  if (!isText(email, 150) || !EMAIL.test(email.trim())) return 'A valid email is required';
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters';
  }
  return null;
}

function validateEquipment({ name, category, location, total_quantity } = {}) {
  if (!isText(name, 120)) return 'Name is required';
  if (!isText(category, 60)) return 'Category is required';
  if (!isText(location, 100)) return 'Location is required';
  if (!Number.isInteger(total_quantity) || total_quantity < 1) {
    return 'Total quantity must be a whole number of 1 or more';
  }
  return null;
}

function validateBooking({ equipment_id, quantity, start_date, end_date, purpose } = {}) {
  if (!Number.isInteger(equipment_id)) return 'Equipment is required';
  if (!Number.isInteger(quantity) || quantity < 1) return 'Quantity must be 1 or more';
  if (!isDate(start_date) || !isDate(end_date)) return 'Valid start and end dates are required';
  if (end_date < start_date) return 'End date cannot be before start date';
  if (!isText(purpose, 250)) return 'Purpose is required';
  return null;
}

module.exports = { validateRegistration, validateEquipment, validateBooking };
