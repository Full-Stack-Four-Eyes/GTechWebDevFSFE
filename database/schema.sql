-- LGU GradFlow Database Schema for Supabase
-- This file contains the SQL schema for all required tables

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firebase_uid TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'supervisor', 'internal_examiner', 'external_examiner', 'hod', 'dean', 'student_affairs', 'accounts', 'admin')),
  student_id TEXT,
  department TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- FYP Ideas table
CREATE TABLE IF NOT EXISTS fyp_ideas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  objectives TEXT NOT NULL,
  technologies TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  supervisor_id UUID REFERENCES users(id),
  supervisor_status TEXT DEFAULT 'pending' CHECK (supervisor_status IN ('pending', 'approved', 'rejected')),
  supervisor_remarks TEXT,
  supervisor_updated_at TIMESTAMP WITH TIME ZONE,
  enrollment_status TEXT DEFAULT 'pending' CHECK (enrollment_status IN ('pending', 'approved', 'rejected')),
  enrollment_remarks TEXT,
  enrollment_updated_at TIMESTAMP WITH TIME ZONE,
  hod_id UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- FYP Proposals table
CREATE TABLE IF NOT EXISTS fyp_proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id UUID NOT NULL REFERENCES fyp_ideas(id),
  document_url TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  supervisor_id UUID REFERENCES users(id),
  supervisor_remarks TEXT,
  supervisor_reviewed_at TIMESTAMP WITH TIME ZONE,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- FYP SRS table
CREATE TABLE IF NOT EXISTS fyp_srs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id UUID NOT NULL REFERENCES fyp_ideas(id),
  document_url TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  supervisor_id UUID REFERENCES users(id),
  supervisor_remarks TEXT,
  supervisor_reviewed_at TIMESTAMP WITH TIME ZONE,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- FYP Evaluations table
CREATE TABLE IF NOT EXISTS fyp_evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id UUID NOT NULL REFERENCES fyp_ideas(id),
  evaluation_type TEXT NOT NULL CHECK (evaluation_type IN ('proposal', 'srs', 'internal', 'external')),
  examiner_type TEXT NOT NULL CHECK (examiner_type IN ('internal', 'external')),
  examiner_id UUID REFERENCES users(id),
  marks DECIMAL(5,2),
  feedback TEXT,
  recommendations TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
  evaluated_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Degree Clearance table
CREATE TABLE IF NOT EXISTS degree_clearance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id),
  department_status TEXT DEFAULT 'pending' CHECK (department_status IN ('pending', 'approved', 'rejected')),
  department_remarks TEXT,
  department_updated_at TIMESTAMP WITH TIME ZONE,
  academic_status TEXT DEFAULT 'pending' CHECK (academic_status IN ('pending', 'approved', 'rejected')),
  academic_remarks TEXT,
  academic_updated_at TIMESTAMP WITH TIME ZONE,
  student_affairs_status TEXT DEFAULT 'pending' CHECK (student_affairs_status IN ('pending', 'approved', 'rejected')),
  student_affairs_remarks TEXT,
  student_affairs_updated_at TIMESTAMP WITH TIME ZONE,
  accounts_status TEXT DEFAULT 'pending' CHECK (accounts_status IN ('pending', 'approved', 'rejected')),
  accounts_remarks TEXT,
  accounts_updated_at TIMESTAMP WITH TIME ZONE,
  overall_status TEXT DEFAULT 'pending' CHECK (overall_status IN ('pending', 'approved', 'rejected')),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info' CHECK (type IN ('info', 'success', 'error', 'warning')),
  link TEXT,
  read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_firebase_uid ON users(firebase_uid);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_fyp_ideas_student_id ON fyp_ideas(student_id);
CREATE INDEX IF NOT EXISTS idx_fyp_ideas_supervisor_id ON fyp_ideas(supervisor_id);
CREATE INDEX IF NOT EXISTS idx_fyp_ideas_status ON fyp_ideas(status);
CREATE INDEX IF NOT EXISTS idx_fyp_proposals_idea_id ON fyp_proposals(idea_id);
CREATE INDEX IF NOT EXISTS idx_fyp_srs_idea_id ON fyp_srs(idea_id);
CREATE INDEX IF NOT EXISTS idx_fyp_evaluations_idea_id ON fyp_evaluations(idea_id);
CREATE INDEX IF NOT EXISTS idx_degree_clearance_student_id ON degree_clearance(student_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE fyp_ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE fyp_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE fyp_srs ENABLE ROW LEVEL SECURITY;
ALTER TABLE fyp_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE degree_clearance ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Basic RLS policies (adjust based on your security requirements)
-- Users can read their own data
CREATE POLICY "Users can view own data" ON users FOR SELECT USING (auth.uid()::text = firebase_uid);

-- Students can view their own FYP ideas
CREATE POLICY "Students can view own FYP ideas" ON fyp_ideas FOR SELECT USING (
  auth.uid()::text IN (SELECT firebase_uid FROM users WHERE id = student_id)
);

-- Supervisors can view assigned FYP ideas
CREATE POLICY "Supervisors can view assigned ideas" ON fyp_ideas FOR SELECT USING (
  auth.uid()::text IN (SELECT firebase_uid FROM users WHERE id = supervisor_id)
);

-- Users can view their own notifications
CREATE POLICY "Users can view own notifications" ON notifications FOR SELECT USING (
  auth.uid()::text IN (SELECT firebase_uid FROM users WHERE id = user_id)
);

-- Note: You'll need to create more comprehensive RLS policies based on your specific requirements
-- This is a basic setup to get you started

