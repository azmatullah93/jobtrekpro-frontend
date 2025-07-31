-- Create contractor_profiles table
CREATE TABLE public.contractor_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  date_of_birth DATE,
  specializations TEXT[],
  skill_level TEXT,
  years_experience INTEGER,
  hourly_rate DECIMAL(10,2),
  home_base_address TEXT,
  service_radius INTEGER,
  service_areas TEXT[],
  has_vehicle BOOLEAN DEFAULT false,
  vehicle_type TEXT,
  owns_tools BOOLEAN DEFAULT false,
  license_number TEXT,
  license_state TEXT,
  insurance_provider TEXT,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.contractor_profiles ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Owners can view all contractor profiles" 
ON public.contractor_profiles 
FOR SELECT 
USING (auth.uid() IN (SELECT user_id FROM profiles WHERE role = 'owner'));

CREATE POLICY "Owners can insert contractor profiles" 
ON public.contractor_profiles 
FOR INSERT 
WITH CHECK (auth.uid() IN (SELECT user_id FROM profiles WHERE role = 'owner'));

CREATE POLICY "Owners can update contractor profiles" 
ON public.contractor_profiles 
FOR UPDATE 
USING (auth.uid() IN (SELECT user_id FROM profiles WHERE role = 'owner'));

CREATE POLICY "Contractors can view their own profile" 
ON public.contractor_profiles 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Contractors can update their own profile" 
ON public.contractor_profiles 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_contractor_profiles_updated_at
BEFORE UPDATE ON public.contractor_profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();