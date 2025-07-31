-- Remove sample data that was inserted for all users
DELETE FROM public.price_book WHERE service_name IN (
  'HVAC Filter Replacement',
  'Toilet Repair', 
  'Electrical Outlet Installation',
  'Lawn Mowing Service',
  'Kitchen Faucet Replacement',
  'AC Unit Cleaning'
);