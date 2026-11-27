-- Esquema completo de la web de Kike Bogantes. Pégalo entero en Supabase > SQL Editor y pulsa Run.

-- ===== 0000_create_booking_requests.sql =====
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

-- ===== 0001_private_appointments_profiles_chat.sql =====
CREATE TABLE public.profiles (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, name text NOT NULL DEFAULT '', surname text NOT NULL DEFAULT '', phone text NOT NULL DEFAULT '', address text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own profile" ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY "Create own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());
CREATE POLICY "Update own profile" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE TYPE public.app_role AS ENUM ('owner');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role public.app_role NOT NULL, UNIQUE(user_id, role));
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
CREATE FUNCTION public.initialize_account() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN INSERT INTO public.profiles(id) VALUES(NEW.id) ON CONFLICT DO NOTHING; IF NEW.email_confirmed_at IS NOT NULL AND lower(NEW.email) = 'diegoeliasorti6@gmail.com' THEN INSERT INTO public.user_roles(user_id, role) VALUES(NEW.id, 'owner') ON CONFLICT DO NOTHING; END IF; RETURN NEW; END $$;
CREATE TRIGGER quique_initialize_account AFTER INSERT OR UPDATE OF email_confirmed_at, email ON auth.users FOR EACH ROW EXECUTE FUNCTION public.initialize_account();
INSERT INTO public.profiles(id) SELECT id FROM auth.users ON CONFLICT DO NOTHING;
INSERT INTO public.user_roles(user_id, role) SELECT id, 'owner'::public.app_role FROM auth.users WHERE lower(email) = 'diegoeliasorti6@gmail.com' AND email_confirmed_at IS NOT NULL ON CONFLICT DO NOTHING;
CREATE TABLE public.appointments (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, name text NOT NULL, surname text NOT NULL, phone text NOT NULL, address text NOT NULL, day date NOT NULL, status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','rejected','cancelled')), starts_at timestamptz, ends_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), CHECK (char_length(name) BETWEEN 2 AND 120), CHECK (char_length(surname) BETWEEN 2 AND 120), CHECK (char_length(phone) BETWEEN 6 AND 30), CHECK (char_length(address) BETWEEN 5 AND 240), CHECK (status <> 'accepted' OR (starts_at IS NOT NULL AND ends_at IS NOT NULL AND ends_at > starts_at)));
GRANT SELECT ON public.appointments TO authenticated;
GRANT ALL ON public.appointments TO service_role;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Participants read appointments" ON public.appointments FOR SELECT TO authenticated USING(user_id = auth.uid() OR public.has_role(auth.uid(), 'owner'));
CREATE INDEX appointments_user ON public.appointments(user_id);
CREATE INDEX appointments_day ON public.appointments(day);
ALTER TABLE public.appointments ADD CONSTRAINT no_overlapping_appointments EXCLUDE USING gist (tstzrange(starts_at, ends_at, '[)') WITH &&) WHERE(status = 'accepted');
CREATE TABLE public.appointment_messages (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), appointment_id uuid NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE, author_id uuid NOT NULL, body text NOT NULL CHECK(char_length(body) BETWEEN 1 AND 2000), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT ON public.appointment_messages TO authenticated;
GRANT ALL ON public.appointment_messages TO service_role;
ALTER TABLE public.appointment_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Participants read messages" ON public.appointment_messages FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.appointments a WHERE a.id = appointment_id AND (a.user_id = auth.uid() OR public.has_role(auth.uid(), 'owner'))));
CREATE POLICY "Participants send messages" ON public.appointment_messages FOR INSERT TO authenticated WITH CHECK(author_id = auth.uid() AND EXISTS(SELECT 1 FROM public.appointments a WHERE a.id = appointment_id AND (a.user_id = auth.uid() OR public.has_role(auth.uid(), 'owner'))));
CREATE INDEX messages_appointment ON public.appointment_messages(appointment_id, created_at);
CREATE FUNCTION public.request_appointment(p_name text, p_surname text, p_phone text, p_address text, p_day date) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ DECLARE result uuid; BEGIN IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Inicia sesión'; END IF; IF p_day < (now() AT TIME ZONE 'Europe/Madrid')::date THEN RAISE EXCEPTION 'Elige un día a partir de hoy'; END IF; INSERT INTO public.profiles(id,name,surname,phone,address) VALUES(auth.uid(),p_name,p_surname,p_phone,p_address) ON CONFLICT(id) DO UPDATE SET name=EXCLUDED.name,surname=EXCLUDED.surname,phone=EXCLUDED.phone,address=EXCLUDED.address; INSERT INTO public.appointments(user_id,name,surname,phone,address,day) VALUES(auth.uid(),p_name,p_surname,p_phone,p_address,p_day) RETURNING id INTO result; RETURN result; END $$;
REVOKE ALL ON FUNCTION public.request_appointment(text,text,text,text,date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.request_appointment(text,text,text,text,date) TO authenticated;
CREATE FUNCTION public.review_appointment(p_id uuid, p_status text, p_time text DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ DECLARE a public.appointments; s timestamptz; BEGIN IF NOT public.has_role(auth.uid(), 'owner') THEN RAISE EXCEPTION 'Solo Quique puede revisar solicitudes'; END IF; SELECT * INTO a FROM public.appointments WHERE id=p_id FOR UPDATE; IF NOT FOUND OR a.status <> 'pending' THEN RAISE EXCEPTION 'La solicitud ya no está pendiente'; END IF; IF p_status NOT IN ('accepted','rejected') THEN RAISE EXCEPTION 'Estado inválido'; END IF; IF p_status = 'accepted' THEN IF p_time IS NULL OR p_time !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' THEN RAISE EXCEPTION 'Elige una hora válida'; END IF; s := (a.day + p_time::time) AT TIME ZONE 'Europe/Madrid'; IF s < now() THEN RAISE EXCEPTION 'Elige una cita futura'; END IF; END IF; UPDATE public.appointments SET status=p_status, starts_at=s, ends_at=s + interval '1 hour' WHERE id=p_id; END $$;
REVOKE ALL ON FUNCTION public.review_appointment(uuid,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.review_appointment(uuid,text,text) TO authenticated;
CREATE FUNCTION public.cancel_appointment(p_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN UPDATE public.appointments SET status='cancelled' WHERE id=p_id AND (user_id=auth.uid() OR public.has_role(auth.uid(),'owner')) AND status IN ('pending','accepted'); IF NOT FOUND THEN RAISE EXCEPTION 'No se puede cancelar esta cita'; END IF; END $$;
REVOKE ALL ON FUNCTION public.cancel_appointment(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cancel_appointment(uuid) TO authenticated;
DROP POLICY "Signed in users can review booking requests" ON public.booking_requests;
CREATE POLICY "Owner reads legacy requests" ON public.booking_requests FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'owner'));
COMMENT ON TABLE public.booking_requests IS 'Legacy anonymous leads; new registered appointments use public.appointments.';

-- ===== 0002_owner_manual_appointments.sql =====
CREATE FUNCTION public.add_manual_appointment(p_name text,p_surname text,p_phone text,p_address text,p_day date,p_time text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ DECLARE s timestamptz; result uuid; BEGIN IF NOT public.has_role(auth.uid(),'owner') THEN RAISE EXCEPTION 'Solo Quique puede añadir citas'; END IF; IF p_time IS NULL OR p_time !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' THEN RAISE EXCEPTION 'Elige una hora válida'; END IF; s := (p_day + p_time::time) AT TIME ZONE 'Europe/Madrid'; IF s < now() THEN RAISE EXCEPTION 'Elige una cita futura'; END IF; INSERT INTO public.appointments(user_id,name,surname,phone,address,day,status,starts_at,ends_at) VALUES(auth.uid(),p_name,p_surname,p_phone,p_address,p_day,'accepted',s,s+interval '1 hour') RETURNING id INTO result; RETURN result; END $$;
REVOKE ALL ON FUNCTION public.add_manual_appointment(text,text,text,text,date,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.add_manual_appointment(text,text,text,text,date,text) TO authenticated;

-- ===== 0003_store_registration_name.sql =====
CREATE OR REPLACE FUNCTION public.initialize_account()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $function$
BEGIN
  INSERT INTO public.profiles(id, name)
  VALUES (NEW.id, left(coalesce(nullif(btrim(NEW.raw_user_meta_data->>'name'), ''), ''), 100))
  ON CONFLICT DO NOTHING;
  IF NEW.email_confirmed_at IS NOT NULL AND lower(NEW.email) = 'diegoeliasorti6@gmail.com' THEN
    INSERT INTO public.user_roles(user_id, role) VALUES (NEW.id, 'owner') ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END;
$function$;

-- ===== 0004_weekly_and_date_changes.sql =====
ALTER TABLE public.appointments ADD COLUMN weekly boolean NOT NULL DEFAULT false, ADD COLUMN proposed_day date, ADD COLUMN proposed_time text, ADD COLUMN proposed_by uuid;
CREATE FUNCTION public.set_appointment_weekly(p_id uuid, p_weekly boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN UPDATE public.appointments SET weekly=p_weekly WHERE id=p_id AND (user_id=auth.uid() OR public.has_role(auth.uid(),'owner')) AND status IN ('pending','accepted'); IF NOT FOUND THEN RAISE EXCEPTION 'No se puede cambiar esta cita'; END IF; END $$;
REVOKE ALL ON FUNCTION public.set_appointment_weekly(uuid,boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_appointment_weekly(uuid,boolean) TO authenticated;
CREATE FUNCTION public.propose_appointment_change(p_id uuid, p_day date, p_time text DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN IF p_day < (now() AT TIME ZONE 'Europe/Madrid')::date THEN RAISE EXCEPTION 'Elige un día a partir de hoy'; END IF; IF p_time IS NOT NULL AND p_time !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' THEN RAISE EXCEPTION 'Elige una hora válida'; END IF; UPDATE public.appointments SET proposed_day=p_day, proposed_time=p_time, proposed_by=auth.uid() WHERE id=p_id AND (user_id=auth.uid() OR public.has_role(auth.uid(),'owner')) AND status IN ('pending','accepted'); IF NOT FOUND THEN RAISE EXCEPTION 'No se puede cambiar esta cita'; END IF; END $$;
REVOKE ALL ON FUNCTION public.propose_appointment_change(uuid,date,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.propose_appointment_change(uuid,date,text) TO authenticated;
CREATE FUNCTION public.respond_appointment_change(p_id uuid, p_accept boolean, p_time text DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ DECLARE a public.appointments; t text; s timestamptz; BEGIN SELECT * INTO a FROM public.appointments WHERE id=p_id FOR UPDATE; IF NOT FOUND OR a.proposed_day IS NULL OR NOT (a.user_id=auth.uid() OR public.has_role(auth.uid(),'owner')) THEN RAISE EXCEPTION 'No hay cambio pendiente'; END IF; IF a.proposed_by = auth.uid() THEN RAISE EXCEPTION 'Espera a que la otra persona responda'; END IF; IF NOT p_accept THEN UPDATE public.appointments SET proposed_day=NULL, proposed_time=NULL, proposed_by=NULL WHERE id=p_id; RETURN; END IF; t := coalesce(a.proposed_time, p_time); IF t IS NULL OR t !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' THEN RAISE EXCEPTION 'Elige una hora válida'; END IF; s := (a.proposed_day + t::time) AT TIME ZONE 'Europe/Madrid'; IF s < now() THEN RAISE EXCEPTION 'Elige una cita futura'; END IF; UPDATE public.appointments SET day=a.proposed_day, starts_at=s, ends_at=s+interval '1 hour', status='accepted', proposed_day=NULL, proposed_time=NULL, proposed_by=NULL WHERE id=p_id; END $$;
REVOKE ALL ON FUNCTION public.respond_appointment_change(uuid,boolean,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.respond_appointment_change(uuid,boolean,text) TO authenticated;

-- ===== 0005_close_legacy_booking_inserts.sql =====
DROP POLICY IF EXISTS "Visitors can submit a booking request" ON public.booking_requests;
REVOKE INSERT ON public.booking_requests FROM anon;

-- ===== 0006_remote_training_plans.sql =====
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


-- ===== 0007_owner_team.sql =====
-- Un propietario puede nombrar a otro (por ejemplo a Kike) por su correo, y quitarle el acceso.
CREATE FUNCTION public.list_owners() RETURNS TABLE(user_id uuid, email text, name text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'owner') THEN RAISE EXCEPTION 'Solo un propietario puede ver el equipo'; END IF;
  RETURN QUERY SELECT r.user_id, u.email::text, coalesce(p.name, '')::text
    FROM public.user_roles r JOIN auth.users u ON u.id = r.user_id LEFT JOIN public.profiles p ON p.id = r.user_id
    WHERE r.role = 'owner' ORDER BY u.created_at;
END $$;

CREATE FUNCTION public.set_owner_by_email(p_email text, p_enable boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE target auth.users;
BEGIN
  IF NOT public.has_role(auth.uid(), 'owner') THEN RAISE EXCEPTION 'Solo un propietario puede cambiar el equipo'; END IF;
  SELECT * INTO target FROM auth.users WHERE lower(email) = lower(btrim(p_email));
  IF NOT FOUND THEN RAISE EXCEPTION 'No existe una cuenta con ese correo. Pídele que se registre primero.'; END IF;
  IF p_enable THEN
    IF target.email_confirmed_at IS NULL THEN RAISE EXCEPTION 'Esa cuenta todavía no ha confirmado su correo'; END IF;
    INSERT INTO public.user_roles(user_id, role) VALUES (target.id, 'owner') ON CONFLICT DO NOTHING;
  ELSE
    IF target.id = auth.uid() THEN RAISE EXCEPTION 'No puedes quitarte tú mismo el acceso'; END IF;
    DELETE FROM public.user_roles WHERE user_id = target.id AND role = 'owner';
  END IF;
END $$;

REVOKE ALL ON FUNCTION public.list_owners() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.set_owner_by_email(text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_owners() TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_owner_by_email(text, boolean) TO authenticated;
