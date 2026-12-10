-- KaamConnect Sample Demonstration Data (Mysuru, Karnataka Region)
-- NOTE: All records below are demonstration records for project testing and evaluation.

USE kaamconnect_db;

-- Master Skills
INSERT INTO Skills (skill_name, category) VALUES
('Electrician', 'Electrician'),
('House Wiring', 'Electrician'),
('Motor Repair', 'Electrician'),
('Plumber', 'Plumber'),
('Pipe Fitting', 'Plumber'),
('Sanitary Installation', 'Plumber'),
('Construction Worker', 'Construction Worker'),
('Masonry', 'Construction Worker'),
('Concrete Mixing', 'Construction Worker'),
('Carpenter', 'Carpenter'),
('Woodwork', 'Carpenter'),
('Door & Window Fitting', 'Carpenter'),
('Painter', 'Painter'),
('Wall Putty & Primer', 'Painter'),
('Agricultural Worker', 'Agricultural Worker'),
('Harvesting & Irrigation', 'Agricultural Worker'),
('Housekeeping', 'Housekeeping'),
('Driver', 'Driver'),
('Delivery Worker', 'Delivery Worker'),
('Gardener', 'Gardener'),
('Security Guard', 'Security Guard')
ON DUPLICATE KEY UPDATE category = VALUES(category);

-- Sample Demo Users (Passwords hashed in production via Werkzeug PBKDF2-SHA256)
-- Demo reference hashes below are placeholders; run backend/seed_db.py to generate valid Werkzeug hashes.
INSERT INTO Users (user_id, role, full_name, mobile_number, email, password_hash) VALUES
(1, 'admin', 'KaamConnect System Admin', '9000000001', 'admin@kaamconnect.demo', 'pbkdf2:sha256:600000$demo_salt$hash_via_seed_script'),
(2, 'worker', 'Ravi Kumar', '9845011101', 'ravi.kumar@demo.local', 'pbkdf2:sha256:600000$demo_salt$hash_via_seed_script'),
(3, 'worker', 'Lakshmi Devi', '9845011102', 'lakshmi.devi@demo.local', 'pbkdf2:sha256:600000$demo_salt$hash_via_seed_script'),
(4, 'worker', 'Mahesh Gowda', '9845011103', 'mahesh.gowda@demo.local', 'pbkdf2:sha256:600000$demo_salt$hash_via_seed_script'),
(5, 'worker', 'Suresh Nayak', '9845011104', 'suresh.nayak@demo.local', 'pbkdf2:sha256:600000$demo_salt$hash_via_seed_script'),
(6, 'employer', 'Chamundi Builders & Infra', '9880022201', 'contact@chamundibuilders.demo', 'pbkdf2:sha256:600000$demo_salt$hash_via_seed_script'),
(7, 'employer', 'Mysuru Heritage Homes', '9880022202', 'hiring@heritagehomes.demo', 'pbkdf2:sha256:600000$demo_salt$hash_via_seed_script'),
(8, 'employer', 'Kaveri Green Farms', '9880022203', 'farm@kaverigreen.demo', 'pbkdf2:sha256:600000$demo_salt$hash_via_seed_script');

INSERT INTO WorkerProfiles (worker_id, user_id, state, district, city_village, work_location, latitude, longitude, primary_skill, years_experience, expected_daily_wage, availability_status, work_history, average_rating, total_reviews) VALUES
(1, 2, 'Karnataka', 'Mysuru', 'Mysuru', 'Kuvempunagar, Mysuru', 12.2958000, 76.6394000, 'Electrician', 3.0, 700, 'Available Immediately', '3 years residential & commercial wiring across Kuvempunagar and Saraswathipuram.', 4.80, 5),
(2, 3, 'Karnataka', 'Mysuru', 'Hinkal', 'Hinkal & Bogadi, Mysuru', 12.3112000, 76.5985000, 'Agricultural Worker', 5.0, 500, 'Available Immediately', '5 years nursery maintenance, drip irrigation, and seasonal crop harvesting.', 4.90, 4),
(3, 4, 'Karnataka', 'Mysuru', 'Vijayanagar', 'Vijayanagar 2nd Stage, Mysuru', 12.3284000, 76.6122000, 'Plumber', 4.0, 650, 'Available Immediately', '4 years bathroom fitting, PVC/CPVC piping, and overhead tank repair.', 4.70, 3),
(4, 5, 'Karnataka', 'Mysuru', 'Hootagalli', 'Hootagalli Industrial Area, Mysuru', 12.3541000, 76.5837000, 'Carpenter', 6.0, 800, 'Available This Week', '6 years teak door frames, modular kitchen woodwork, and shuttering.', 4.85, 6);

INSERT INTO EmployerProfiles (employer_id, user_id, company_name, contact_person, business_category, business_location, state, district, city_village, description, verification_status, average_rating, total_reviews) VALUES
(1, 6, 'Chamundi Builders & Infra', 'Prakash Shetty', 'Construction & Civil Works', 'Hebbal & Kuvempunagar, Mysuru', 'Karnataka', 'Mysuru', 'Mysuru', 'Residential apartment and commercial construction contractor in Mysuru.', 'Verified', 4.75, 4),
(2, 7, 'Mysuru Heritage Homes', 'Anitha Rao', 'Home Renovation & Maintenance', 'Vijayanagar & Hootagalli, Mysuru', 'Karnataka', 'Mysuru', 'Vijayanagar', 'Local interior finishing, plumbing, painting, and carpentry services.', 'Verified', 4.85, 3),
(3, 8, 'Kaveri Green Farms', 'Nagaraj Urs', 'Agriculture & Horticulture', 'Nanjangud Road Rural Belt, Mysuru', 'Karnataka', 'Mysuru', 'Rural Mysuru', 'Organic vegetable and coconut plantation near Mysuru.', 'Pending', 4.50, 1);

INSERT INTO Jobs (job_id, employer_id, title, category, description, state, district, city_village, job_location, latitude, longitude, daily_wage, working_hours, experience_required, vacancies, job_duration, job_type, required_availability, start_date, application_deadline, contact_phone, status) VALUES
(1, 1, 'Electrician Required', 'Electrician', 'Complete 2BHK residential wiring, MCB distribution box setup, and earthing work.', 'Karnataka', 'Mysuru', 'Mysuru', 'Saraswathipuram, Mysuru', 12.3015000, 76.6312000, 700, '9:00 AM - 5:30 PM', 2.0, 2, '15 Days', 'Daily Wage', 'Immediate', '2026-12-10', '2026-12-20', '9880022201', 'Open'),
(2, 2, 'Plumber Required', 'Plumber', 'Bathroom sanitary fitting, CPVC water line installation, and leakage testing.', 'Karnataka', 'Mysuru', 'Vijayanagar', 'Vijayanagar 3rd Stage, Mysuru', 12.3310000, 76.6095000, 650, '9:30 AM - 5:30 PM', 2.0, 2, '10 Days', 'Daily Wage', 'Immediate', '2026-12-11', '2026-12-22', '9880022202', 'Open'),
(3, 1, 'Construction Worker', 'Construction Worker', 'Brick masonry support, concrete mixing, and site material handling for G+2 building.', 'Karnataka', 'Mysuru', 'Hebbal', 'Hebbal Ring Road, Mysuru', 12.3590000, 76.6180000, 600, '8:30 AM - 5:00 PM', 1.0, 6, '30 Days', 'Contract', 'Immediate', '2026-12-10', '2026-12-25', '9880022201', 'Open'),
(4, 2, 'Carpenter Required', 'Carpenter', 'Main door frame installation, window shutters, and wardrobe hardware fitting.', 'Karnataka', 'Mysuru', 'Hootagalli', 'Hootagalli Layout, Mysuru', 12.3520000, 76.5880000, 800, '9:00 AM - 6:00 PM', 3.0, 2, '20 Days', 'Contract', 'This Week', '2026-12-12', '2026-12-24', '9880022202', 'Open'),
(5, 2, 'Painter Required', 'Painter', 'Interior wall putty, primer coat, and weatherproof exterior emulsion painting.', 'Karnataka', 'Mysuru', 'Mysuru', 'Gokulam 2nd Stage, Mysuru', 12.3245000, 76.6250000, 750, '9:00 AM - 5:30 PM', 2.0, 3, '12 Days', 'Daily Wage', 'Immediate', '2026-12-11', '2026-12-21', '9880022202', 'Open'),
(6, 3, 'Agricultural Worker', 'Agricultural Worker', 'Seasonal harvesting, drip irrigation line maintenance, and organic mulching work.', 'Karnataka', 'Mysuru', 'Rural Mysuru', 'Nanjangud Road Rural Area, Mysuru', 12.2380000, 76.6620000, 500, '7:30 AM - 3:30 PM', 0.0, 5, '14 Days', 'Seasonal', 'Immediate', '2026-12-10', '2026-12-26', '9880022203', 'Open');
