-- Create user roles and permissions system
CREATE TYPE public.user_role AS ENUM ('owner', 'va_admin', 'technician');

-- Add role column to profiles table
ALTER TABLE public.profiles ADD COLUMN role public.user_role DEFAULT 'owner';

-- Create permissions table
CREATE TABLE public.user_permissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  granted_by UUID NOT NULL REFERENCES auth.users(id),
  permission_type TEXT NOT NULL,
  permission_value BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, permission_type)
);

-- Create tasks table for VA task management
CREATE TABLE public.tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  assigned_by UUID NOT NULL REFERENCES auth.users(id),
  status TEXT DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'completed')),
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  due_date TIMESTAMP WITH TIME ZONE,
  related_client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  related_job_id UUID REFERENCES public.jobs(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  user_id UUID NOT NULL REFERENCES auth.users(id)
);

-- Create activity log table
CREATE TABLE public.activity_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  details JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create internal notes table
CREATE TABLE public.internal_notes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id),
  resource_type TEXT NOT NULL,
  resource_id UUID NOT NULL,
  note TEXT NOT NULL,
  private BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all new tables
ALTER TABLE public.user_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.internal_notes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_permissions
CREATE POLICY "Users can view their own permissions" ON public.user_permissions
FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Owners can manage all permissions" ON public.user_permissions
FOR ALL USING (
  auth.uid() IN (
    SELECT user_id FROM public.profiles WHERE role = 'owner'
  )
);

-- RLS Policies for tasks
CREATE POLICY "Users can view assigned tasks or tasks they created" ON public.tasks
FOR SELECT USING (
  assigned_to = auth.uid() OR 
  assigned_by = auth.uid() OR 
  user_id = auth.uid()
);

CREATE POLICY "Users can update their assigned tasks" ON public.tasks
FOR UPDATE USING (
  assigned_to = auth.uid() OR 
  assigned_by = auth.uid()
);

CREATE POLICY "Owners and VAs can create tasks" ON public.tasks
FOR INSERT WITH CHECK (
  auth.uid() IN (
    SELECT user_id FROM public.profiles 
    WHERE role IN ('owner', 'va_admin')
  )
);

-- RLS Policies for activity_logs
CREATE POLICY "Users in same organization can view activity logs" ON public.activity_logs
FOR SELECT USING (true); -- Will be refined based on organization structure

CREATE POLICY "All authenticated users can insert activity logs" ON public.activity_logs
FOR INSERT WITH CHECK (user_id = auth.uid());

-- RLS Policies for internal_notes
CREATE POLICY "Users can view internal notes" ON public.internal_notes
FOR SELECT USING (
  NOT private OR user_id = auth.uid()
);

CREATE POLICY "Users can create internal notes" ON public.internal_notes
FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own internal notes" ON public.internal_notes
FOR UPDATE USING (user_id = auth.uid());

-- Create triggers for updated_at columns
CREATE TRIGGER update_user_permissions_updated_at
BEFORE UPDATE ON public.user_permissions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at
BEFORE UPDATE ON public.tasks
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_internal_notes_updated_at
BEFORE UPDATE ON public.internal_notes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();