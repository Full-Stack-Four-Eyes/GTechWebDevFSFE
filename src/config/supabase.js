import { createClient } from '@supabase/supabase-js';

// Supabase configuration - Used ONLY for file storage
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://jpknmutmkkybahlnhsau.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Impwa25tdXRta2t5YmFobG5oc2F1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyMjA1ODAsImV4cCI6MjA3OTc5NjU4MH0.4rZ3A9LRQi9q1g08Mxgw_HJIp4HnrRL3Mny-Cf1J9yE';

// Create Supabase client - For file storage only
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Storage bucket name
export const STORAGE_BUCKET = 'GradFlowDB';

