-- Create price book table for services and pricing
CREATE TABLE public.price_book (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  service_name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  base_price DECIMAL(10,2),
  unit TEXT DEFAULT 'each', -- each, hour, sqft, etc.
  keywords TEXT[], -- searchable keywords
  labor_hours DECIMAL(4,2),
  materials_cost DECIMAL(10,2),
  markup_percentage DECIMAL(5,2) DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.price_book ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "users_can_manage_own_price_book" ON public.price_book
  FOR ALL USING (auth.uid() = user_id);

-- Create index for fast keyword searching
CREATE INDEX idx_price_book_keywords ON public.price_book USING GIN(keywords);
CREATE INDEX idx_price_book_service_name ON public.price_book(service_name);
CREATE INDEX idx_price_book_category ON public.price_book(category);

-- Create storage bucket for price book uploads
INSERT INTO storage.buckets (id, name, public) VALUES ('price-books', 'price-books', false);

-- Create storage policies
CREATE POLICY "Users can upload their own price books" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'price-books' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view their own price books" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'price-books' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update their own price books" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'price-books' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own price books" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'price-books' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Insert sample price book data
INSERT INTO public.price_book (
  user_id, service_name, description, category, base_price, 
  unit, keywords, labor_hours, materials_cost
) VALUES 
  ((SELECT id FROM auth.users LIMIT 1), 'HVAC Filter Replacement', 'Replace standard air filter', 'HVAC', 45.00, 'each', ARRAY['hvac', 'filter', 'air', 'replacement', 'maintenance'], 0.5, 15.00),
  ((SELECT id FROM auth.users LIMIT 1), 'Toilet Repair', 'Fix running toilet, replace flapper', 'Plumbing', 85.00, 'each', ARRAY['toilet', 'plumbing', 'repair', 'flapper', 'running'], 1.0, 25.00),
  ((SELECT id FROM auth.users LIMIT 1), 'Electrical Outlet Installation', 'Install new GFCI outlet', 'Electrical', 120.00, 'each', ARRAY['electrical', 'outlet', 'gfci', 'install', 'socket'], 1.5, 35.00),
  ((SELECT id FROM auth.users LIMIT 1), 'Lawn Mowing Service', 'Standard lawn mowing and edging', 'Landscaping', 60.00, 'visit', ARRAY['lawn', 'mowing', 'grass', 'landscaping', 'yard'], 1.0, 5.00),
  ((SELECT id FROM auth.users LIMIT 1), 'Kitchen Faucet Replacement', 'Replace kitchen faucet with new hardware', 'Plumbing', 180.00, 'each', ARRAY['kitchen', 'faucet', 'plumbing', 'replacement', 'sink'], 2.0, 80.00),
  ((SELECT id FROM auth.users LIMIT 1), 'AC Unit Cleaning', 'Deep clean AC condenser unit', 'HVAC', 95.00, 'each', ARRAY['ac', 'air conditioning', 'cleaning', 'hvac', 'condenser'], 1.5, 20.00)
ON CONFLICT DO NOTHING;