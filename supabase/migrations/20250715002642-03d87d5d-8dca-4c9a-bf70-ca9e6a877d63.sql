-- Create customer_payments table for tracking payments received
CREATE TABLE public.customer_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  client_id UUID REFERENCES public.clients(id),
  job_id UUID REFERENCES public.jobs(id),
  stripe_payment_intent_id TEXT,
  stripe_charge_id TEXT,
  amount INTEGER NOT NULL, -- Amount in cents
  currency TEXT DEFAULT 'usd',
  payment_method TEXT, -- 'card', 'ach', 'cash', etc.
  payment_status TEXT DEFAULT 'pending', -- 'pending', 'paid', 'failed', 'refunded', 'processing'
  client_name TEXT,
  job_name TEXT,
  payment_date TIMESTAMPTZ,
  fees_amount INTEGER DEFAULT 0, -- Platform fees in cents
  net_amount INTEGER, -- Amount after fees
  receipt_email TEXT,
  receipt_sent BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create stripe_payouts table for tracking Stripe payout schedules
CREATE TABLE public.stripe_payouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  stripe_payout_id TEXT UNIQUE,
  amount INTEGER NOT NULL, -- Amount in cents
  currency TEXT DEFAULT 'usd',
  arrival_date TIMESTAMPTZ,
  status TEXT, -- 'pending', 'paid', 'failed', 'canceled'
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on both tables
ALTER TABLE public.customer_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stripe_payouts ENABLE ROW LEVEL SECURITY;

-- RLS policies for customer_payments
CREATE POLICY "Users can view their own payments" 
ON public.customer_payments 
FOR SELECT 
USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own payments" 
ON public.customer_payments 
FOR INSERT 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own payments" 
ON public.customer_payments 
FOR UPDATE 
USING (user_id = auth.uid());

-- RLS policies for stripe_payouts
CREATE POLICY "Users can view their own payouts" 
ON public.stripe_payouts 
FOR SELECT 
USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own payouts" 
ON public.stripe_payouts 
FOR INSERT 
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own payouts" 
ON public.stripe_payouts 
FOR UPDATE 
USING (user_id = auth.uid());

-- Add updated_at triggers
CREATE TRIGGER update_customer_payments_updated_at
BEFORE UPDATE ON public.customer_payments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_stripe_payouts_updated_at
BEFORE UPDATE ON public.stripe_payouts
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_customer_payments_user_id ON public.customer_payments(user_id);
CREATE INDEX idx_customer_payments_payment_date ON public.customer_payments(payment_date DESC);
CREATE INDEX idx_customer_payments_status ON public.customer_payments(payment_status);
CREATE INDEX idx_stripe_payouts_user_id ON public.stripe_payouts(user_id);
CREATE INDEX idx_stripe_payouts_arrival_date ON public.stripe_payouts(arrival_date DESC);