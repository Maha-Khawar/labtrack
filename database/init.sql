-- LabTrack schema and demo data.
-- Runs automatically the first time the database container starts,
-- or manually with: psql -U postgres -d labtrack -f database/init.sql

CREATE TABLE IF NOT EXISTS users (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    role          VARCHAR(20)  NOT NULL DEFAULT 'student'
                  CHECK (role IN ('student', 'admin')),
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS equipment (
    id             SERIAL PRIMARY KEY,
    name           VARCHAR(120) NOT NULL UNIQUE,
    category       VARCHAR(60)  NOT NULL,
    description    TEXT         NOT NULL DEFAULT '',
    location       VARCHAR(100) NOT NULL,
    total_quantity INTEGER      NOT NULL CHECK (total_quantity > 0),
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bookings (
    id           SERIAL PRIMARY KEY,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    equipment_id INTEGER NOT NULL REFERENCES equipment(id) ON DELETE RESTRICT,
    quantity     INTEGER NOT NULL CHECK (quantity > 0),
    start_date   DATE    NOT NULL,
    end_date     DATE    NOT NULL,
    purpose      VARCHAR(250) NOT NULL,
    status       VARCHAR(20)  NOT NULL DEFAULT 'pending'
                 CHECK (status IN ('pending', 'approved', 'rejected', 'returned', 'cancelled')),
    created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CHECK (end_date >= start_date)
);

CREATE INDEX IF NOT EXISTS idx_bookings_equipment_dates
    ON bookings (equipment_id, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings (user_id);

-- Demo accounts (passwords are stored as bcrypt hashes)
--   admin@labtrack.test   / Admin123!
--   student@labtrack.test / Student123!
INSERT INTO users (name, email, password_hash, role) VALUES
    ('Lab Admin',    'admin@labtrack.test',   '$2b$10$8rU08hKyHh2ZVNaYZ.M9/OjT9CRfm/OQ.DGL9Dpq8rEMJA4F3fRpq', 'admin'),
    ('Demo Student', 'student@labtrack.test', '$2b$10$yDf.WoiZmh88Ev3f5t6rLOiHCbV0K1LcFBKQXpGb1XF2lU9YZ99Ri', 'student')
ON CONFLICT (email) DO NOTHING;

INSERT INTO equipment (name, category, description, location, total_quantity) VALUES
    ('Raspberry Pi 5 Kit',     'Computing',   '8 GB board with power supply, case and 64 GB card.', 'Lab 1, Shelf A', 12),
    ('Arduino Uno Starter Kit','Electronics', 'Uno board, breadboard, sensors and jumper wires.',   'Lab 1, Shelf B', 20),
    ('Digital Oscilloscope',   'Measurement', '100 MHz, 2 channel bench oscilloscope.',             'Lab 2, Bench 4', 4),
    ('Digital Multimeter',     'Measurement', 'Voltage, current, resistance and continuity.',       'Lab 2, Drawer 1', 15),
    ('Soldering Station',      'Electronics', 'Temperature controlled iron with stand.',            'Lab 2, Bench 1', 6),
    ('Network Switch 24 Port', 'Networking',  'Managed gigabit switch for networking labs.',        'Lab 3, Rack 1', 5),
    ('LiDAR Sensor',           'Robotics',    '360 degree scanner, 12 m range, USB adapter.',       'Lab 4, Cabinet', 3),
    ('VR Headset',             'Computing',   'Standalone headset with two controllers.',           'Lab 4, Cabinet', 2)
ON CONFLICT (name) DO NOTHING;

INSERT INTO bookings (user_id, equipment_id, quantity, start_date, end_date, purpose, status)
SELECT u.id, e.id, 2, CURRENT_DATE, CURRENT_DATE + 5, 'IoT weather station project', 'approved'
FROM users u, equipment e
WHERE u.email = 'student@labtrack.test' AND e.name = 'Raspberry Pi 5 Kit'
  AND NOT EXISTS (SELECT 1 FROM bookings);

INSERT INTO bookings (user_id, equipment_id, quantity, start_date, end_date, purpose, status)
SELECT u.id, e.id, 1, CURRENT_DATE + 2, CURRENT_DATE + 4, 'Signal analysis lab task', 'pending'
FROM users u, equipment e
WHERE u.email = 'student@labtrack.test' AND e.name = 'Digital Oscilloscope'
  AND (SELECT count(*) FROM bookings) = 1;
