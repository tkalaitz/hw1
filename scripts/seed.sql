-- Seed Data for Learning Trajectory Engine
-- Run this after the main schema.sql to populate test data

-- Insert sample course objectives
INSERT INTO course_objectives (objective_text, objective_order) VALUES
('Students will demonstrate critical thinking through analysis of complex texts', 1),
('Students will effectively communicate ideas through written composition', 2),
('Students will apply disciplinary concepts to real-world scenarios', 3),
('Students will engage in collaborative knowledge construction', 4);

-- Insert sample students
INSERT INTO students (name, email, student_id) VALUES
('Alice Johnson', 'alice.johnson@example.com', 'S001'),
('Bob Smith', 'bob.smith@example.com', 'S002'),
('Carol Williams', 'carol.williams@example.com', 'S003'),
('David Brown', 'david.brown@example.com', 'S004');

-- Create portfolios for each student
INSERT INTO portfolios (student_id, storage_path)
SELECT id, id || '/' FROM students;

-- Note: To add sample artifacts with actual trajectory data, you should:
-- 1. Upload files through the web interface
-- 2. Or manually insert artifact records and trajectory points

-- Sample artifact structure (commented out - use web interface instead):
/*
INSERT INTO artifacts (student_id, type, title, text_content, ai_coding, final_coding)
SELECT
  s.id,
  'baseline',
  'Initial Diagnostic Essay',
  'Sample text content...',
  '{"discourse": 2, "epistemic": 2, "icap": "Active", "metacognition": 1, "disciplinary": 2}'::jsonb,
  '{"discourse": 3, "epistemic": 2, "icap": "Active", "metacognition": 2, "disciplinary": 2}'::jsonb
FROM students s
WHERE s.email = 'alice.johnson@example.com';
*/

-- Verify seed data
SELECT 'Seed data summary:' as message;
SELECT COUNT(*) as total_students FROM students;
SELECT COUNT(*) as total_portfolios FROM portfolios;
SELECT COUNT(*) as total_objectives FROM course_objectives;
SELECT COUNT(*) as active_rubrics FROM rubric WHERE is_active = true;
