-- Enhance jobs table for Smart Calendar & Dispatch System
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS location_address TEXT;
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS job_type TEXT DEFAULT 'maintenance';
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS assigned_technician_id UUID;
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS territory TEXT;
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS duration_minutes INTEGER DEFAULT 60;
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS color_code TEXT DEFAULT '#3B82F6';
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS is_recurring BOOLEAN DEFAULT FALSE;
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS recurring_pattern TEXT;
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS property_image_url TEXT;
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS total_cost DECIMAL(10,2);
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS paid_amount DECIMAL(10,2) DEFAULT 0;
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS invoice_sent BOOLEAN DEFAULT FALSE;
ALTER TABLE public.jobs ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'pending';

-- Create job_actions table for live automation tracking
CREATE TABLE IF NOT EXISTS public.job_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  technician_id UUID NOT NULL,
  action_type TEXT NOT NULL, -- 'on_my_way', 'start_job', 'finish_job'
  timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on job_actions
ALTER TABLE public.job_actions ENABLE ROW LEVEL SECURITY;

-- Create policies for job_actions
CREATE POLICY "job_actions_select_policy" ON public.job_actions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.jobs 
      WHERE jobs.id = job_actions.job_id 
      AND (jobs.user_id = auth.uid() OR jobs.assigned_technician_id = auth.uid())
    )
  );

CREATE POLICY "job_actions_insert_policy" ON public.job_actions
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.jobs 
      WHERE jobs.id = job_actions.job_id 
      AND (jobs.user_id = auth.uid() OR jobs.assigned_technician_id = auth.uid())
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_jobs_scheduled_date ON public.jobs(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_jobs_assigned_technician ON public.jobs(assigned_technician_id);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON public.jobs(status);
CREATE INDEX IF NOT EXISTS idx_job_actions_job_id ON public.job_actions(job_id);
CREATE INDEX IF NOT EXISTS idx_job_actions_technician_id ON public.job_actions(technician_id);

-- Insert sample job data for testing
INSERT INTO public.jobs (
  title, description, status, priority, scheduled_date, 
  location_address, job_type, duration_minutes, color_code, 
  total_cost, user_id
) VALUES 
  ('HVAC Maintenance', 'Annual AC unit inspection and cleaning', 'scheduled', 'high', '2025-01-15 09:00:00+00', '123 Main St, Austin, TX 78701', 'hvac', 120, '#EF4444', 150.00, (SELECT id FROM auth.users LIMIT 1)),
  ('Plumbing Repair', 'Fix leaky kitchen faucet', 'scheduled', 'medium', '2025-01-15 14:00:00+00', '456 Oak Ave, Austin, TX 78702', 'plumbing', 60, '#10B981', 85.00, (SELECT id FROM auth.users LIMIT 1)),
  ('Electrical Install', 'Install new ceiling fan in bedroom', 'scheduled', 'medium', '2025-01-16 10:00:00+00', '789 Pine Rd, Austin, TX 78703', 'electrical', 90, '#F59E0B', 120.00, (SELECT id FROM auth.users LIMIT 1)),
  ('Lawn Service', 'Weekly lawn mowing and edging', 'scheduled', 'low', '2025-01-16 16:00:00+00', '321 Elm St, Austin, TX 78704', 'landscaping', 45, '#8B5CF6', 40.00, (SELECT id FROM auth.users LIMIT 1))
ON CONFLICT DO NOTHING;