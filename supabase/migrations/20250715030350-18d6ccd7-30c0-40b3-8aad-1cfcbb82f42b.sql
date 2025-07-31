-- Make home_base_address required for contractors since it's essential for Smart Dispatch
ALTER TABLE public.contractor_profiles 
ALTER COLUMN home_base_address SET NOT NULL;