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