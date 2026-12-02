-- Student Management System: table creation script (PostgreSQL)
CREATE TABLE IF NOT EXISTS students (
    id         SERIAL PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(255) NOT NULL UNIQUE,
    department VARCHAR(100) NOT NULL,
    year       INTEGER      NOT NULL CHECK (year BETWEEN 1 AND 6),
    created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_students_name ON students (LOWER(name));

-- Optional sample data
INSERT INTO students (name, email, department, year) VALUES
    ('Aarav Sharma', 'aarav@example.com', 'Computer Science', 2),
    ('Priya Nair',   'priya@example.com', 'Electronics',      3),
    ('Rahul Verma',  'rahul@example.com', 'Mechanical',       1)
ON CONFLICT (email) DO NOTHING;
