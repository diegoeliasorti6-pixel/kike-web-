CREATE TABLE public.booking_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  zone TEXT NOT NULL DEFAULT '',
  goal TEXT NOT NULL DEFAULT '',
  schedule TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT booking_requests_name_len CHECK (char_length(name) <= 120),
  CONSTRAINT booking_requests_phone_len CHECK (char_length(phone) <= 30),
  CONSTRAINT booking_requests_zone_len CHECK (char_length(zone) <= 120),
  CONSTRAINT booking_requests_goal_len CHECK (char_length(goal) <= 60),
  CONSTRAINT booking_requests_schedule_len CHECK (char_length(schedule) <= 60),
  CONSTRAINT booking_requests_message_len CHECK (char_length(message) <= 1000)
);

GRANT INSERT ON public.booking_requests TO anon;
GRANT SELECT ON public.booking_requests TO authenticated;
GRANT ALL ON public.booking_requests TO service_role;

ALTER TABLE public.booking_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Visitors can submit a booking request"
  ON public.booking_requests FOR INSERT TO anon
  WITH CHECK (true);

CREATE POLICY "Signed in users can review booking requests"
  ON public.booking_requests FOR SELECT TO authenticated
  USING (true);