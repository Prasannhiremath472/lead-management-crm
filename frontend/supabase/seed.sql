-- ====================================================================
-- EDUFLOW SEED DATA (Realistic Demo Environment)
-- ====================================================================

-- 1. Organization & Branch
INSERT INTO organizations (id, name, slug, email, phone, website, address, city, state, country, pin_code)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'PIIDM Institute of Digital Marketing & Tech',
  'piidm-institute',
  'admissions@piidm.edu',
  '+91 98230 45678',
  'https://piidm.edu',
  '402, Pinnacle Business Park, FC Road, Shivajinagar',
  'Pune',
  'Maharashtra',
  'India',
  '411005'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO branches (id, organization_id, name, code, phone, email, address, city, state)
VALUES (
  '22222222-2222-2222-2222-222222222222',
  '11111111-1111-1111-1111-111111111111',
  'Pune Central Campus',
  'PUN-01',
  '+91 98230 45678',
  'pune@piidm.edu',
  '402 Pinnacle Business Park, FC Road',
  'Pune',
  'Maharashtra'
) ON CONFLICT (id) DO NOTHING;

-- 2. Staff Profiles
INSERT INTO profiles (id, organization_id, role, full_name, email, phone, avatar_url)
VALUES 
  ('a0000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'super_admin', 'Dr. Rajesh Deshmukh', 'director@piidm.edu', '+91 98220 11223', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'),
  ('a0000000-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'counsellor', 'Priya Sharma', 'priya.counsellor@piidm.edu', '+91 98220 22334', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150'),
  ('a0000000-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'accounts', 'Amit Kulkarni', 'accounts@piidm.edu', '+91 98220 33445', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'),
  ('a0000000-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111111', 'faculty', 'Prof. Sameer Joshi', 'sameer.faculty@piidm.edu', '+91 98220 44556', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150'),
  ('a0000000-0000-0000-0000-000000000005', '11111111-1111-1111-1111-111111111111', 'placement_officer', 'Neha Saxena', 'placements@piidm.edu', '+91 98220 55667', 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150'),
  ('s0000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'student', 'Rohan Mehta', 'rohan.mehta@student.piidm.edu', '+91 98765 43210', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150')
ON CONFLICT (id) DO NOTHING;

-- 3. Staff Entries
INSERT INTO staff (id, profile_id, organization_id, staff_code, designation, department, qualifications)
VALUES
  ('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'STF-001', 'Institute Director', 'Administration', 'Ph.D. in Computer Science'),
  ('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'STF-002', 'Senior Academic Counsellor', 'Admissions', 'MBA in HR & Marketing'),
  ('b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'STF-003', 'Finance & Accounts Head', 'Finance', 'M.Com, Chartered Accountant (Inter)'),
  ('b0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111111', 'STF-004', 'Lead Technical Trainer', 'Academics', 'M.Tech Software Engineering'),
  ('b0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000005', '11111111-1111-1111-1111-111111111111', 'STF-005', 'Corporate Relations Head', 'Placements', 'MBA Corporate Relations')
ON CONFLICT (id) DO NOTHING;

-- 4. Courses
INSERT INTO courses (id, organization_id, title, code, category, description, duration_weeks, fee_amount, thumbnail_url)
VALUES
  ('c0000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Master in Digital Marketing & Growth Hacking', 'MDM-201', 'Marketing', 'Comprehensive 16-week program covering SEO, SEM, Performance Marketing, Meta Ads, and AI Automation tools.', 16, 45000.00, 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600'),
  ('c0000000-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'Full Stack Web & AI Application Development', 'FSW-301', 'Technology', 'Hands-on training in React 19, TypeScript, Node.js, PostgreSQL, Next.js, and GenAI Integrations.', 24, 65000.00, 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600'),
  ('c0000000-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'UI/UX Product Design Specialization', 'UIX-101', 'Design', 'Figma mastery, design systems, usability research, mobile application prototypes and enterprise web workflows.', 12, 38000.00, 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=600')
ON CONFLICT (id) DO NOTHING;

-- 5. Course Modules & Lessons for FSW-301
INSERT INTO course_modules (id, course_id, title, description, order_index, duration_hours)
VALUES
  ('m0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002', 'Module 1: Modern JavaScript & TypeScript Foundations', 'Deep dive into ES6+, async programming, type contracts, and tooling.', 1, 25),
  ('m0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000002', 'Module 2: React 19 & Component Architecture', 'Hooks, state management, routing, Tailwind CSS and performance optimization.', 2, 35),
  ('m0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000002', 'Module 3: PostgreSQL, Supabase & Cloud Backend', 'Schema design, migrations, relational queries, Row Level Security, and edge functions.', 3, 30)
ON CONFLICT (id) DO NOTHING;

INSERT INTO lessons (id, module_id, title, description, video_url, duration_minutes, order_index, is_free_preview)
VALUES
  ('l0000000-0000-0000-0000-000000000001', 'm0000000-0000-0000-0000-000000000001', 'Introduction to TypeScript Generics & Type Guards', 'Writing bulletproof utility types and narrowing type states.', 'https://www.youtube.com/watch?v=ahCwqrYqo9o', 45, 1, true),
  ('l0000000-0000-0000-0000-000000000002', 'm0000000-0000-0000-0000-000000000001', 'Event Loop, Microtasks & Async Await in Depth', 'Understanding promises under the hood and handling errors.', 'https://www.youtube.com/watch?v=8aGhZQkoFbQ', 50, 2, false),
  ('l0000000-0000-0000-0000-000000000003', 'm0000000-0000-0000-0000-000000000002', 'Building Accessible Design Systems with Tailwind & Radix', 'Designing reusable button, input, modal and table components.', 'https://www.youtube.com/watch?v=dFgzHOX84xQ', 60, 1, false)
ON CONFLICT (id) DO NOTHING;

-- 6. Batches
INSERT INTO batches (id, organization_id, course_id, faculty_id, name, code, start_date, end_date, timetable, capacity, status)
VALUES
  ('d0000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'c0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000004', 'FSW Morning Batch 2026-A', 'BAT-FSW-01', '2026-01-15', '2026-07-15', 'Mon-Fri 09:30 AM - 12:30 PM', 30, 'ongoing'),
  ('d0000000-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'c0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000004', 'MDM Weekend Pro Batch 2026', 'BAT-MDM-01', '2026-02-01', '2026-06-01', 'Sat-Sun 10:00 AM - 03:00 PM', 35, 'ongoing')
ON CONFLICT (id) DO NOTHING;

-- 7. Students
INSERT INTO students (
  id, profile_id, organization_id, student_id, full_name, email, phone, date_of_birth, gender,
  address, area, city, state, pin_code, highest_education, college, qualification,
  enrolled_course_id, enrolled_batch_id, admission_date, admission_status, parent_name, parent_phone, status
)
VALUES
  (
    'e0000000-0000-0000-0000-000000000001',
    's0000000-0000-0000-0000-000000000001',
    '11111111-1111-1111-1111-111111111111',
    'STU-2026-001',
    'Rohan Mehta',
    'rohan.mehta@student.piidm.edu',
    '+91 98765 43210',
    '2002-05-14',
    'Male',
    'Flat 304, Green Park Heights, Aundh',
    'Aundh',
    'Pune',
    'Maharashtra',
    '411007',
    'B.E. Computer Science',
    'Pune Institute of Computer Technology (PICT)',
    'Graduated 2024',
    'c0000000-0000-0000-0000-000000000002',
    'd0000000-0000-0000-0000-000000000001',
    '2026-01-10',
    'enrolled',
    'Sunil Mehta',
    '+91 98765 11111',
    'active'
  ),
  (
    'e0000000-0000-0000-0000-000000000002',
    NULL,
    '11111111-1111-1111-1111-111111111111',
    'STU-2026-002',
    'Ananya Nair',
    'ananya.nair@example.com',
    '+91 98987 65432',
    '2001-09-21',
    'Female',
    'B-12, Kumar Shantiniketan, Baner',
    'Baner',
    'Pune',
    'Maharashtra',
    '411045',
    'B.Com Marketing',
    'Symbiosis College of Arts and Commerce',
    'Graduated 2023',
    'c0000000-0000-0000-0000-000000000001',
    'd0000000-0000-0000-0000-000000000002',
    '2026-01-20',
    'enrolled',
    'Radhakrishnan Nair',
    '+91 98987 22222',
    'active'
  ),
  (
    'e0000000-0000-0000-0000-000000000003',
    NULL,
    '11111111-1111-1111-1111-111111111111',
    'STU-2026-003',
    'Aditya Verma',
    'aditya.v@example.com',
    '+91 97654 32109',
    '2003-02-11',
    'Male',
    'Sector 4, Viman Nagar',
    'Viman Nagar',
    'Pune',
    'Maharashtra',
    '411014',
    'B.Tech IT',
    'MIT World Peace University',
    'Final Year',
    'c0000000-0000-0000-0000-000000000002',
    'd0000000-0000-0000-0000-000000000001',
    '2026-02-02',
    'enrolled',
    'Rajesh Verma',
    '+91 97654 33333',
    'active'
  )
ON CONFLICT (id) DO NOTHING;

-- 8. Invoices & Payments for Rohan Mehta
INSERT INTO fee_invoices (id, invoice_number, student_id, course_id, title, subtotal_amount, discount_amount, tax_amount, total_amount, paid_amount, status, due_date)
VALUES (
  'f0000000-0000-0000-0000-000000000001',
  'INV-2026-001',
  'e0000000-0000-0000-0000-000000000001',
  'c0000000-0000-0000-0000-000000000002',
  'Full Stack Web & AI Application Development - Tuition Fee',
  65000.00,
  5000.00,
  0.00,
  60000.00,
  35000.00,
  'partially_paid',
  '2026-03-15'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO payments (id, receipt_number, invoice_id, student_id, amount, payment_method, transaction_reference, payment_date, collected_by, notes)
VALUES
  ('p0000000-0000-0000-0000-000000000001', 'REC-2026-001', 'f0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000001', 20000.00, 'upi', 'UPI/2026/0110/9871628172', '2026-01-10', 'b0000000-0000-0000-0000-000000000003', 'Initial registration and 1st installment payment'),
  ('p0000000-0000-0000-0000-000000000002', 'REC-2026-002', 'f0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000001', 15000.00, 'bank_transfer', 'NEFT/HDFC/20260215/998127', '2026-02-15', 'b0000000-0000-0000-0000-000000000003', '2nd Installment payment')
ON CONFLICT (id) DO NOTHING;

-- 9. Enquiries (Leads)
INSERT INTO enquiries (id, organization_id, name, email, phone, course_id, source, status, counsellor_id, follow_up_date, notes)
VALUES
  ('10000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Siddharth Patil', 'siddharth.p@gmail.com', '+91 98231 99887', 'c0000000-0000-0000-0000-000000000002', 'Instagram Ad', 'interested', 'b0000000-0000-0000-0000-000000000002', '2026-03-01', 'Looking for weekend batch or recorded backup sessions due to work.'),
  ('10000000-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'Tanvi Chitnis', 'tanvi.c@outlook.com', '+91 98232 88776', 'c0000000-0000-0000-0000-000000000001', 'Google Search', 'follow_up', 'b0000000-0000-0000-0000-000000000002', '2026-03-02', 'Attended demo lecture yesterday. Requested syllabus PDF and fee installment schedule.'),
  ('10000000-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'Kavita Shinde', 'kavita.s@gmail.com', '+91 98233 77665', 'c0000000-0000-0000-0000-000000000003', 'Walk-in', 'new', 'b0000000-0000-0000-0000-000000000002', '2026-03-03', 'Walked in with parent. Interested in UI/UX portfolio building.')
ON CONFLICT (id) DO NOTHING;

-- 10. Jobs & Applications
INSERT INTO jobs (id, organization_id, company_name, job_title, job_type, location, salary_range, eligibility_criteria, job_description, application_deadline, status)
VALUES
  ('j0000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Zensar Technologies', 'Associate Full Stack Engineer', 'Full-time', 'Pune (Hybrid)', '₹ 6,50,000 - ₹ 8,50,000 PA', 'Minimum 75% in Course Evaluations, React & TypeScript proficiency', 'Join our Digital Cloud team building modern client micro-frontends with React, GraphQL, and cloud-native databases.', '2026-03-25', 'open'),
  ('j0000000-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'Schlumberger Digital', 'Frontend Developer Trainee', 'Full-time', 'Pune (Viman Nagar)', '₹ 5,00,000 - ₹ 7,00,000 PA', 'Graduates of 2024/2025 with strong JavaScript data structures knowledge', 'Responsible for engineering clean UI dashboards, responsive data tables and analytics views.', '2026-04-10', 'open')
ON CONFLICT (id) DO NOTHING;

INSERT INTO job_applications (id, job_id, student_id, resume_url, status, feedback)
VALUES (
  'ja000000-0000-0000-0000-000000000001',
  'j0000000-0000-0000-0000-000000000001',
  'e0000000-0000-0000-0000-000000000001',
  'https://piidm.edu/storage/resumes/rohan-mehta-cv.pdf',
  'shortlisted',
  'Strong portfolio projects in React and Tailwind. Selected for round 1 technical interview.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO interviews (id, job_application_id, interview_date, interview_time, mode, meeting_link, round_name, feedback, result)
VALUES (
  'in000000-0000-0000-0000-000000000001',
  'ja000000-0000-0000-0000-000000000001',
  '2026-03-05',
  '11:00:00',
  'Online',
  'https://meet.google.com/abc-defg-hij',
  'Technical Evaluation Round 1',
  'Candidate demonstrated good knowledge of React lifecycle and TypeScript interfaces.',
  'pending'
) ON CONFLICT (id) DO NOTHING;
