-- Learning Trajectory Engine Database Schema
-- Execute this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create students table
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  student_id TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create portfolios table
CREATE TABLE portfolios (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  baseline_coding JSONB,
  storage_path TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id)
);

-- Create artifacts table
CREATE TABLE artifacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('baseline', 'assignment', 'reflection')),
  title TEXT,
  text_content TEXT,
  file_url TEXT,
  file_name TEXT,
  ai_coding JSONB,
  instructor_coding JSONB,
  final_coding JSONB,
  instructor_notes TEXT,
  assignment_order INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create course_objectives table
CREATE TABLE course_objectives (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  objective_text TEXT NOT NULL,
  objective_order INTEGER,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create rubric table (stores the current rubric configuration)
CREATE TABLE rubric (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rubric_json JSONB NOT NULL,
  version INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create trajectories table (stores computed trajectory points)
CREATE TABLE trajectories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  artifact_id UUID REFERENCES artifacts(id) ON DELETE CASCADE,
  dimension TEXT NOT NULL,
  value NUMERIC,
  value_text TEXT,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(student_id, artifact_id, dimension)
);

-- Create assignment_types table
CREATE TABLE assignment_types (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  assignment_order INTEGER,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX idx_artifacts_student_id ON artifacts(student_id);
CREATE INDEX idx_artifacts_type ON artifacts(type);
CREATE INDEX idx_trajectories_student_id ON trajectories(student_id);
CREATE INDEX idx_trajectories_dimension ON trajectories(dimension);
CREATE INDEX idx_portfolios_student_id ON portfolios(student_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers to all tables
CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_portfolios_updated_at BEFORE UPDATE ON portfolios
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_artifacts_updated_at BEFORE UPDATE ON artifacts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_course_objectives_updated_at BEFORE UPDATE ON course_objectives
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rubric_updated_at BEFORE UPDATE ON rubric
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_assignment_types_updated_at BEFORE UPDATE ON assignment_types
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default rubric
INSERT INTO rubric (rubric_json, version, is_active) VALUES (
  '{
    "discourse": {
      "name": "Gee''s discourse features",
      "description": "Analysis of discourse patterns and language use",
      "scale": "1-5",
      "levels": {
        "1": "Minimal discourse features",
        "2": "Basic discourse patterns",
        "3": "Developing discourse sophistication",
        "4": "Advanced discourse features",
        "5": "Expert-level discourse"
      }
    },
    "epistemic": {
      "name": "Epistemic sophistication / knowledge-building",
      "description": "Depth of knowledge construction and epistemic awareness",
      "scale": "1-5",
      "levels": {
        "1": "Surface-level knowledge claims",
        "2": "Basic knowledge building",
        "3": "Moderate epistemic sophistication",
        "4": "Advanced knowledge construction",
        "5": "Deep epistemic reasoning"
      }
    },
    "icap": {
      "name": "ICAP engagement level",
      "description": "Interactive, Constructive, Active, or Passive engagement",
      "scale": "categorical",
      "levels": {
        "Passive": "Receiving information without processing",
        "Active": "Manipulating or rehearsing information",
        "Constructive": "Generating new ideas beyond given information",
        "Interactive": "Co-constructing knowledge with others"
      }
    },
    "metacognition": {
      "name": "Metacognitive self-awareness",
      "description": "Awareness and regulation of own thinking processes",
      "scale": "1-5",
      "levels": {
        "1": "No metacognitive awareness",
        "2": "Limited awareness of thinking",
        "3": "Moderate metacognitive monitoring",
        "4": "Strong metacognitive regulation",
        "5": "Sophisticated metacognitive practice"
      }
    },
    "disciplinary": {
      "name": "Disciplinary reasoning / cognitive apprenticeship",
      "description": "Use of discipline-specific thinking and practices",
      "scale": "1-5",
      "levels": {
        "1": "Novice reasoning",
        "2": "Basic disciplinary concepts",
        "3": "Developing disciplinary thinking",
        "4": "Proficient disciplinary reasoning",
        "5": "Expert-level disciplinary practice"
      }
    }
  }'::jsonb,
  1,
  TRUE
);

-- Create storage buckets (run this via Supabase dashboard or API)
-- Storage bucket for student artifacts: 'student-artifacts'
-- Folder structure: student-artifacts/{student_id}/{artifact_id}/filename

-- Row Level Security (RLS) Policies
-- Note: Adjust these based on your authentication requirements

ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE artifacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_objectives ENABLE ROW LEVEL SECURITY;
ALTER TABLE rubric ENABLE ROW LEVEL SECURITY;
ALTER TABLE trajectories ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignment_types ENABLE ROW LEVEL SECURITY;

-- For now, allow all operations for authenticated users (instructors)
-- You can refine these policies later

CREATE POLICY "Allow all for authenticated users" ON students
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Allow all for authenticated users" ON portfolios
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Allow all for authenticated users" ON artifacts
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Allow all for authenticated users" ON course_objectives
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Allow all for authenticated users" ON rubric
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Allow all for authenticated users" ON trajectories
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Allow all for authenticated users" ON assignment_types
  FOR ALL USING (auth.role() = 'authenticated');
