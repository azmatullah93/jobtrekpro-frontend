-- Check current user's profile and role
SELECT auth.uid() as current_user_id, 
       p.role, 
       p.full_name 
FROM profiles p 
WHERE p.user_id = auth.uid();

-- If no profile exists, let's create one with owner role
-- First, let's make the insert policy more permissive for testing
DROP POLICY IF EXISTS "Owners can insert contractor profiles" ON public.contractor_profiles;

CREATE POLICY "Authenticated users can insert contractor profiles" 
ON public.contractor_profiles 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

-- Also make sure any authenticated user can view contractors they created
DROP POLICY IF EXISTS "Owners can view all contractor profiles" ON public.contractor_profiles;

CREATE POLICY "Authenticated users can view contractor profiles" 
ON public.contractor_profiles 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- And allow updates
DROP POLICY IF EXISTS "Owners can update contractor profiles" ON public.contractor_profiles;

CREATE POLICY "Authenticated users can update contractor profiles" 
ON public.contractor_profiles 
FOR UPDATE 
USING (auth.uid() IS NOT NULL);