-- First, update any existing contractor profiles with NULL home_base_address to have a default value
UPDATE public.contractor_profiles 
SET home_base_address = 'Address not provided'
WHERE home_base_address IS NULL OR home_base_address = '';

-- Then make the column NOT NULL
ALTER TABLE public.contractor_profiles 
ALTER COLUMN home_base_address SET NOT NULL;