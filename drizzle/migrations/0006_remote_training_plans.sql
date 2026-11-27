CREATE TABLE public.training_plans (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 100),
 surname text NOT NULL CHECK (char_length(btrim(surname)) BETWEEN 1 AND 150),
 goal text NOT NULL CHECK (char_length(btrim(goal)) BETWEEN 1 AND 2000),
 equipment text NOT NULL DEFAULT '' CHECK (char_length(equipment) <= 1000),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','rejected')),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.training_plans TO authenticated;
GRANT UPDATE (status) ON public.training_plans TO authenticated;
GRANT ALL ON public.training_plans TO service_role;
ALTER TABLE public.training_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Participants read training plans" ON public.training_plans FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'owner'));
CREATE POLICY "Clients request pending training plans" ON public.training_plans FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND status = 'pending' AND NOT public.has_role(auth.uid(), 'owner'));
CREATE POLICY "Owner reviews training plans" ON public.training_plans FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'owner') AND status = 'pending') WITH CHECK (public.has_role(auth.uid(), 'owner') AND status IN ('active', 'rejected'));
CREATE UNIQUE INDEX training_plans_one_live_per_client ON public.training_plans(user_id) WHERE status IN ('pending', 'active');
CREATE TABLE public.training_workouts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 plan_id uuid NOT NULL REFERENCES public.training_plans(id) ON DELETE CASCADE,
 day date NOT NULL,
 title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 150),
 instructions text NOT NULL DEFAULT '' CHECK (char_length(instructions) <= 5000),
 UNIQUE(plan_id, day)
);
GRANT SELECT, INSERT, UPDATE ON public.training_workouts TO authenticated;
GRANT ALL ON public.training_workouts TO service_role;
ALTER TABLE public.training_workouts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Participants read daily workouts" ON public.training_workouts FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.training_plans p WHERE p.id = plan_id AND (p.user_id = auth.uid() OR public.has_role(auth.uid(), 'owner'))));
CREATE POLICY "Owner creates daily workouts" ON public.training_workouts FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'owner') AND EXISTS (SELECT 1 FROM public.training_plans p WHERE p.id = plan_id AND p.status = 'active'));
CREATE POLICY "Owner edits daily workouts" ON public.training_workouts FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'owner') AND EXISTS (SELECT 1 FROM public.training_plans p WHERE p.id = plan_id AND p.status = 'active')) WITH CHECK (public.has_role(auth.uid(), 'owner') AND EXISTS (SELECT 1 FROM public.training_plans p WHERE p.id = plan_id AND p.status = 'active'));
CREATE TABLE public.training_plan_messages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 plan_id uuid NOT NULL REFERENCES public.training_plans(id) ON DELETE CASCADE,
 author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 body text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 2000),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.training_plan_messages TO authenticated;
GRANT ALL ON public.training_plan_messages TO service_role;
ALTER TABLE public.training_plan_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Participants read plan messages" ON public.training_plan_messages FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.training_plans p WHERE p.id = plan_id AND (p.user_id = auth.uid() OR public.has_role(auth.uid(), 'owner'))));
CREATE POLICY "Participants send plan messages" ON public.training_plan_messages FOR INSERT TO authenticated WITH CHECK (author_id = auth.uid() AND EXISTS (SELECT 1 FROM public.training_plans p WHERE p.id = plan_id AND (p.user_id = auth.uid() OR public.has_role(auth.uid(), 'owner'))));
CREATE INDEX training_plan_messages_room_date ON public.training_plan_messages(plan_id, created_at);
