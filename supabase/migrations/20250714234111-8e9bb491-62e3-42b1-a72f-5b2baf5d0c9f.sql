-- Create storage bucket for business logos and documents
INSERT INTO storage.buckets (id, name, public) VALUES ('business-assets', 'business-assets', true);

-- Create storage policies for business assets
CREATE POLICY "Users can view all business assets" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'business-assets');

CREATE POLICY "Users can upload their own business assets" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'business-assets' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their own business assets" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'business-assets' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own business assets" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'business-assets' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Add business information columns to profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS business_name TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS business_address TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS business_phone TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS business_email TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS business_website TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS logo_url TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS business_description TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS business_type TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS tax_id TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS license_number TEXT;