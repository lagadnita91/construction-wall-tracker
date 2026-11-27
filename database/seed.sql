USE construction_tracker;

-- Password for all seeded users is Admin@123
INSERT IGNORE INTO users (id, name, email, password_hash, role, phone, is_active) VALUES
(1, 'Rajesh Patil (Owner)', 'admin@construction.in', '$2a$10$8K1p/a0dL1LXMw0fS0sZ2e.qG4vV7k6X5sO9z.8M2nQ1rT3uW6yVe', 'ADMIN', '+919876543210', TRUE),
(2, 'Suresh Jadhav (Site 1)', 'sup1@construction.in', '$2a$10$8K1p/a0dL1LXMw0fS0sZ2e.qG4vV7k6X5sO9z.8M2nQ1rT3uW6yVe', 'SUPERVISOR', '+919876543211', TRUE),
(3, 'Amit Deshmukh (Site 2)', 'sup2@construction.in', '$2a$10$8K1p/a0dL1LXMw0fS0sZ2e.qG4vV7k6X5sO9z.8M2nQ1rT3uW6yVe', 'SUPERVISOR', '+919876543212', TRUE);

INSERT IGNORE INTO sites (id, name, code, address, status, daily_reminder_time, whatsapp_group_phone) VALUES
(1, 'Site 1 - Gokuldham Residency Wing A', 'SITE-01', 'Plot 14, Wardha Road, Nagpur', 'ACTIVE', '18:30', '+919876543210'),
(2, 'Site 2 - Metro Heights Commercial', 'SITE-02', 'IT Park Road, Nagpur', 'ACTIVE', '19:00', '+919876543210'),
(3, 'Site 3 - Sai Enclave Row Houses', 'SITE-03', 'Hingna Road, Nagpur', 'ACTIVE', '18:00', '+919876543210');

INSERT IGNORE INTO user_sites (user_id, site_id) VALUES
(2, 1),
(3, 2);

INSERT IGNORE INTO workers (id, site_id, name, worker_type, phone, daily_wage, is_active) VALUES
(1, 1, 'Ramesh Mistri', 'MISTRI', '9822001101', 950.00, TRUE),
(2, 1, 'Ganesh Mistri', 'MISTRI', '9822001102', 950.00, TRUE),
(3, 1, 'Sunil Bigari', 'BIGARI', '9822001103', 550.00, TRUE),
(4, 1, 'Kiran Bigari', 'BIGARI', '9822001104', 550.00, TRUE),
(5, 1, 'Sunita Bai', 'BAI', '9822001105', 450.00, TRUE),
(6, 1, 'Meena Bai', 'BAI', '9822001106', 450.00, TRUE),
(7, 2, 'Prakash Mistri', 'MISTRI', '9822002201', 980.00, TRUE),
(8, 2, 'Vijay Bigari', 'BIGARI', '9822002202', 560.00, TRUE),
(9, 2, 'Kavita Bai', 'BAI', '9822002203', 460.00, TRUE),
(10, 3, 'Mahesh Mistri', 'MISTRI', '9822003301', 950.00, TRUE);

INSERT IGNORE INTO drawings (id, site_id, name, file_url, file_type, page_width, page_height, scale_px_per_ft) VALUES
(1, 1, 'Wing A - Ground Floor Plan', 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%201000%20700%22%3E%3Crect%20width%3D%221000%22%20height%3D%22700%22%20fill%3D%22%23f8fafc%22/%3E%3C/svg%3E', 'SVG', 1000, 700, 20),
(2, 2, 'Metro Heights - Floor 1 Plan', 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%201000%20700%22%3E%3Crect%20width%3D%221000%22%20height%3D%22700%22%20fill%3D%22%23f8fafc%22/%3E%3C/svg%3E', 'SVG', 1000, 700, 20);

INSERT IGNORE INTO walls (id, site_id, drawing_id, wall_code, wall_name, length_ft, thickness_in, target_height_ft, polygon_json) VALUES
(1, 1, 1, 'W-101', 'North Exterior Wall (9")', 42.0, 9.0, 9.0, '[{"x":80,"y":80},{"x":920,"y":80},{"x":920,"y":98},{"x":80,"y":98}]'),
(2, 1, 1, 'W-102', 'South Exterior Wall (9")', 42.0, 9.0, 9.0, '[{"x":80,"y":602},{"x":920,"y":602},{"x":920,"y":620},{"x":80,"y":620}]'),
(3, 1, 1, 'W-105', 'Center Partition Wall (6")', 25.0, 6.0, 9.0, '[{"x":520,"y":98},{"x":534,"y":98},{"x":534,"y":602},{"x":520,"y":602}]'),
(4, 1, 1, 'W-106', 'Kitchen Cross Partition (4")', 21.0, 4.0, 9.0, '[{"x":98,"y":380},{"x":520,"y":380},{"x":520,"y":390},{"x":98,"y":390}]'),
(5, 2, 2, 'M-201', 'North Front Wall (9")', 40.0, 9.0, 9.0, '[{"x":100,"y":100},{"x":900,"y":100},{"x":900,"y":118},{"x":100,"y":118}]');
