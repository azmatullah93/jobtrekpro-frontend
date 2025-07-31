-- Create contractor profiles table with all required information
CREATE TABLE public.contractor_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Basic Information
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  date_of_birth DATE,
  profile_image_url TEXT,
  
  -- Location Data
  home_base_address TEXT NOT NULL,
  home_base_latitude DECIMAL(10,8),
  home_base_longitude DECIMAL(11,8),
  service_radius_miles INTEGER DEFAULT 25,
  service_areas TEXT[], -- Array of service area names
  
  -- Professional Information
  specializations TEXT[] NOT NULL, -- ["plumbing", "electrical", "hvac"]
  skill_level TEXT NOT NULL CHECK (skill_level IN ('apprentice', 'journeyman', 'master')),
  years_experience INTEGER NOT NULL,
  hourly_rate DECIMAL(10,2),
  
  -- Availability
  availability_schedule JSONB, -- {"monday": {"start": "08:00", "end": "17:00", "available": true}, ...}
  max_jobs_per_day INTEGER DEFAULT 6,
  preferred_job_types TEXT[],
  
  -- Equipment & Vehicle
  has_own_vehicle BOOLEAN DEFAULT false,
  vehicle_type TEXT, -- "truck", "van", "car"
  vehicle_capacity TEXT, -- "small", "medium", "large"
  owns_tools BOOLEAN DEFAULT false,
  tool_specializations TEXT[], -- ["basic_plumbing", "electrical_meters", "hvac_gauges"]
  
  -- Legal & Insurance
  license_number TEXT,
  license_state TEXT,
  license_expiry DATE,
  insurance_provider TEXT,
  insurance_policy_number TEXT,
  insurance_expiry DATE,
  background_check_completed BOOLEAN DEFAULT false,
  background_check_date DATE,
  
  -- Emergency Contact
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  emergency_contact_relationship TEXT,
  
  -- System Data
  onboarding_completed BOOLEAN DEFAULT false,
  onboarding_completed_at TIMESTAMP WITH TIME ZONE,
  approved_by UUID REFERENCES auth.users(id),
  approved_at TIMESTAMP WITH TIME ZONE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  
  -- Constraints
  UNIQUE(user_id),
  UNIQUE(email),
  UNIQUE(license_number, license_state)
);

-- Create real-time location tracking table
CREATE TABLE public.contractor_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contractor_id UUID NOT NULL REFERENCES contractor_profiles(id) ON DELETE CASCADE,
  
  -- Location Data
  latitude DECIMAL(10,8) NOT NULL,
  longitude DECIMAL(11,8) NOT NULL,
  accuracy_meters INTEGER,
  altitude_meters INTEGER,
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  is_working BOOLEAN DEFAULT false,
  current_job_id UUID REFERENCES jobs(id),
  
  -- Metadata
  tracked_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  
  -- Index for performance
  INDEX idx_contractor_locations_contractor_id ON contractor_locations(contractor_id),
  INDEX idx_contractor_locations_tracked_at ON contractor_locations(tracked_at DESC)
);

-- Create contractor skills reference table
CREATE TABLE public.contractor_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL, -- "plumbing", "electrical", "hvac", "general"
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Insert default skills
INSERT INTO public.contractor_skills (name, category, description) VALUES
('Basic Plumbing', 'plumbing', 'Pipe repairs, fixture installation, drain cleaning'),
('Advanced Plumbing', 'plumbing', 'Sewer line repair, water heater installation, repiping'),
('Residential Electrical', 'electrical', 'Outlet installation, circuit breaker work, home wiring'),
('Commercial Electrical', 'electrical', 'Three-phase systems, industrial equipment, commercial lighting'),
('HVAC Repair', 'hvac', 'AC/heating repair, duct cleaning, thermostat installation'),
('HVAC Installation', 'hvac', 'Complete system installation, duct design, equipment sizing'),
('General Maintenance', 'general', 'Preventive maintenance, basic repairs, property upkeep'),
('Emergency Services', 'general', 'After-hours emergency response, urgent repairs');

-- Enable RLS
ALTER TABLE public.contractor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contractor_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contractor_skills ENABLE ROW LEVEL SECURITY;

-- RLS Policies for contractor_profiles
CREATE POLICY "Contractors can view and update their own profile"
ON public.contractor_profiles
FOR ALL
USING (auth.uid() = user_id);

CREATE POLICY "Owners can view all contractor profiles"
ON public.contractor_profiles
FOR SELECT
USING (
  auth.uid() IN (
    SELECT user_id FROM profiles WHERE role = 'owner'
  )
);

CREATE POLICY "Owners can update contractor profiles"
ON public.contractor_profiles
FOR UPDATE
USING (
  auth.uid() IN (
    SELECT user_id FROM profiles WHERE role = 'owner'
  )
);

-- RLS Policies for contractor_locations
CREATE POLICY "Contractors can manage their own locations"
ON public.contractor_locations
FOR ALL
USING (
  contractor_id IN (
    SELECT id FROM contractor_profiles WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Owners can view all contractor locations"
ON public.contractor_locations
FOR SELECT
USING (
  auth.uid() IN (
    SELECT user_id FROM profiles WHERE role = 'owner'
  )
);

-- RLS Policies for contractor_skills (read-only for all authenticated users)
CREATE POLICY "Authenticated users can view skills"
ON public.contractor_skills
FOR SELECT
USING (auth.uid() IS NOT NULL);

-- Create updated_at trigger for contractor_profiles
CREATE TRIGGER update_contractor_profiles_updated_at
BEFORE UPDATE ON public.contractor_profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for performance
CREATE INDEX idx_contractor_profiles_status ON contractor_profiles(status);
CREATE INDEX idx_contractor_profiles_location ON contractor_profiles(home_base_latitude, home_base_longitude);
CREATE INDEX idx_contractor_profiles_specializations ON contractor_profiles USING GIN(specializations);
CREATE INDEX idx_contractor_profiles_service_areas ON contractor_profiles USING GIN(service_areas);