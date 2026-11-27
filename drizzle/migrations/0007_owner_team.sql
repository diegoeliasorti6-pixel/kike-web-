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
