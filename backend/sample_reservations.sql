USE restaurant;

-- Add sample users
INSERT INTO users (email, password, name, role) VALUES
('customer1@example.com', 'pass', 'Customer One', 'customer'),
('receptionist1@example.com', 'pass', 'Receptionist One', 'receptionist');

-- Add sample table reservations
INSERT INTO reservations (user_id, type, number, date, time, guests, status)
VALUES
(1, 'table', 'T01', '2025-09-26', '19:00', 4, 'pending'),
(1, 'table', 'T02', '2025-09-26', '20:00', 2, 'pending');

-- Add sample room reservations
INSERT INTO reservations (user_id, type, number, date, time, guests, status)
VALUES
(1, 'room', 'R01', '2025-09-27', '18:00', 2, 'booked'),
(1, 'room', 'R02', '2025-09-27', '21:00', 3, 'booked');
