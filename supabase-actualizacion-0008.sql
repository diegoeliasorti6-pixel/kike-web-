-- 0008: reseñas reales, seguimiento de progreso, huecos libres y registro de recordatorios.

-- ===== Reseñas =====
-- Solo puede reseñar quien ha tenido una cita aceptada o un plan activo. Kike aprueba antes de que se publique.
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  author_name text NOT NULL,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body text NOT NULL CHECK (char_length(body) BETWEEN 10 AND 800),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id)
);
GRANT SELECT ON public.reviews TO anon, authenticated;
GRANT ALL ON public.reviews TO service_role;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads approved reviews" ON public.reviews FOR SELECT TO anon, authenticated USING (status = 'approved');
CREATE POLICY "Authors and owners read reviews" ON public.reviews FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'owner'));

CREATE FUNCTION public.submit_review(p_rating smallint, p_body text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE shown text;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Inicia sesión'; END IF;
  IF NOT (
    EXISTS (SELECT 1 FROM public.appointments a WHERE a.user_id = auth.uid() AND a.status = 'accepted')
    OR EXISTS (SELECT 1 FROM public.training_plans t WHERE t.user_id = auth.uid() AND t.status = 'active')
  ) THEN RAISE EXCEPTION 'Solo pueden dejar reseña las personas que han entrenado con Kike'; END IF;
  SELECT btrim(p.name) || CASE WHEN btrim(p.surname) <> '' THEN ' ' || upper(left(btrim(p.surname), 1)) || '.' ELSE '' END
    INTO shown FROM public.profiles p WHERE p.id = auth.uid();
  IF shown IS NULL OR btrim(shown) = '' THEN RAISE EXCEPTION 'Completa tu nombre en el perfil antes de dejar una reseña'; END IF;
  INSERT INTO public.reviews(user_id, author_name, rating, body, status)
  VALUES (auth.uid(), shown, p_rating, btrim(p_body), 'pending')
  ON CONFLICT (user_id) DO UPDATE
    SET author_name = EXCLUDED.author_name, rating = EXCLUDED.rating, body = EXCLUDED.body, status = 'pending', created_at = now();
END $$;

CREATE FUNCTION public.moderate_review(p_id uuid, p_status text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'owner') THEN RAISE EXCEPTION 'Solo un propietario puede moderar reseñas'; END IF;
  IF p_status NOT IN ('approved','rejected') THEN RAISE EXCEPTION 'Estado inválido'; END IF;
  UPDATE public.reviews SET status = p_status WHERE id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Reseña no encontrada'; END IF;
END $$;

-- ===== Seguimiento de progreso =====
CREATE TABLE public.progress_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day date NOT NULL,
  weight_kg numeric(5,1) CHECK (weight_kg BETWEEN 20 AND 400),
  waist_cm numeric(5,1) CHECK (waist_cm BETWEEN 30 AND 300),
  hip_cm numeric(5,1) CHECK (hip_cm BETWEEN 30 AND 300),
  note text CHECK (note IS NULL OR char_length(note) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, day),
  CHECK (weight_kg IS NOT NULL OR waist_cm IS NOT NULL OR hip_cm IS NOT NULL OR note IS NOT NULL)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.progress_entries TO authenticated;
GRANT ALL ON public.progress_entries TO service_role;
ALTER TABLE public.progress_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own or owner progress" ON public.progress_entries FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'owner'));
CREATE POLICY "Insert own progress" ON public.progress_entries FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Update own progress" ON public.progress_entries FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Delete own progress" ON public.progress_entries FOR DELETE TO authenticated USING (user_id = auth.uid());
CREATE INDEX progress_user_day ON public.progress_entries(user_id, day);

CREATE FUNCTION public.list_progress_clients() RETURNS TABLE(user_id uuid, name text, surname text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'owner') THEN RAISE EXCEPTION 'Solo un propietario puede ver el progreso de los clientes'; END IF;
  RETURN QUERY SELECT p.id, p.name::text, p.surname::text FROM public.profiles p
    WHERE EXISTS (SELECT 1 FROM public.progress_entries e WHERE e.user_id = p.id) ORDER BY p.name, p.surname;
END $$;

-- ===== Huecos libres =====
-- Kike marca las horas en que puede atender cada día de la semana (1 = lunes ... 7 = domingo).
CREATE TABLE public.availability_slots (
  weekday smallint NOT NULL CHECK (weekday BETWEEN 1 AND 7),
  start_time text NOT NULL CHECK (start_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  PRIMARY KEY (weekday, start_time)
);
GRANT SELECT ON public.availability_slots TO authenticated;
GRANT ALL ON public.availability_slots TO service_role;
ALTER TABLE public.availability_slots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed in users read availability" ON public.availability_slots FOR SELECT TO authenticated USING (true);

ALTER TABLE public.appointments ADD COLUMN requested_time text CHECK (requested_time IS NULL OR requested_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$');

CREATE FUNCTION public.save_availability(p_slots jsonb) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'owner') THEN RAISE EXCEPTION 'Solo un propietario puede cambiar la disponibilidad'; END IF;
  IF jsonb_typeof(p_slots) <> 'array' THEN RAISE EXCEPTION 'Formato inválido'; END IF;
  DELETE FROM public.availability_slots WHERE true;
  INSERT INTO public.availability_slots(weekday, start_time)
    SELECT DISTINCT (e->>'weekday')::smallint, e->>'time' FROM jsonb_array_elements(p_slots) e;
END $$;

-- Devuelve los huecos libres sin exponer los datos de nadie: quita los ya aceptados, los pedidos y los semanales ocupados.
CREATE FUNCTION public.free_slots(p_from date, p_to date) RETURNS TABLE(day date, slot_time text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT d::date, s.start_time
  FROM generate_series(p_from::timestamp, least(p_to, p_from + 60)::timestamp, interval '1 day') AS d
  JOIN public.availability_slots s ON s.weekday = extract(isodow FROM d)::smallint
  WHERE ((d::date + s.start_time::time) AT TIME ZONE 'Europe/Madrid') > now()
    AND NOT EXISTS (
      SELECT 1 FROM public.appointments a
      WHERE a.status = 'accepted'
        AND tstzrange(a.starts_at, a.ends_at, '[)') && tstzrange((d::date + s.start_time::time) AT TIME ZONE 'Europe/Madrid', ((d::date + s.start_time::time) AT TIME ZONE 'Europe/Madrid') + interval '1 hour', '[)'))
    AND NOT EXISTS (
      SELECT 1 FROM public.appointments a
      WHERE a.status = 'accepted' AND a.weekly AND a.day <= d::date
        AND extract(isodow FROM a.day) = extract(isodow FROM d)
        AND to_char(a.starts_at AT TIME ZONE 'Europe/Madrid', 'HH24:MI') = s.start_time)
    AND NOT EXISTS (
      SELECT 1 FROM public.appointments a
      WHERE a.status = 'pending' AND a.day = d::date AND a.requested_time = s.start_time)
  ORDER BY 1, 2
$$;

CREATE FUNCTION public.request_appointment_slot(p_name text, p_surname text, p_phone text, p_address text, p_day date, p_time text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE new_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Inicia sesión'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.free_slots(p_day, p_day) f WHERE f.slot_time = p_time) THEN
    RAISE EXCEPTION 'Ese hueco ya no está disponible. Elige otro.';
  END IF;
  new_id := public.request_appointment(p_name, p_surname, p_phone, p_address, p_day);
  UPDATE public.appointments SET requested_time = p_time WHERE appointments.id = new_id;
  RETURN new_id;
END $$;

-- ===== Recordatorios por correo =====
-- Solo la usa el servidor (clave de servicio): evita enviar dos veces el mismo recordatorio.
CREATE TABLE public.reminder_log (
  appointment_id uuid NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  day date NOT NULL,
  sent_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (appointment_id, day)
);
ALTER TABLE public.reminder_log ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.reminder_log TO service_role;

-- ===== Permisos de las funciones =====
REVOKE ALL ON FUNCTION public.submit_review(smallint, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.moderate_review(uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.list_progress_clients() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.save_availability(jsonb) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.free_slots(date, date) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.request_appointment_slot(text, text, text, text, date, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_review(smallint, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.moderate_review(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_progress_clients() TO authenticated;
GRANT EXECUTE ON FUNCTION public.save_availability(jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.free_slots(date, date) TO authenticated;
GRANT EXECUTE ON FUNCTION public.request_appointment_slot(text, text, text, text, date, text) TO authenticated;
