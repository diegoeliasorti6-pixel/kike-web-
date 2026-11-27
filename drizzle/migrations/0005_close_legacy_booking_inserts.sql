DROP POLICY IF EXISTS "Visitors can submit a booking request" ON public.booking_requests;
REVOKE INSERT ON public.booking_requests FROM anon;