# Publicar la web de Kike Bogantes sin Lovable

Todo gratuito: Supabase (base de datos y cuentas), GitHub (guarda el código) y Netlify (publica la web).
Cloudflare lo usas solo para el dominio. Los planes gratuitos de estos servicios permiten uso comercial,
pero revisa sus condiciones actuales.
Este paquete no se ha podido compilar desde aquí. Si algún paso falla, copia el mensaje de error y mándamelo.

## 1. Supabase
1. supabase.com > New project (región UE, p. ej. Frankfurt). Guarda la contraseña de la base de datos.
2. SQL Editor > New query > pega todo `supabase-esquema.sql` > Run.
3. Authentication > Providers > Email: activa "Confirm email". No actives otros proveedores.
4. Authentication > SMTP Settings: configura un envío de correo propio (Resend o Brevo tienen plan gratis).
   El envío por defecto de Supabase solo permite unos pocos correos por hora.
5. Project Settings > API: copia la URL, la clave `anon` (publishable) y la clave `service_role`.

## 2. GitHub
1. github.com > New repository (privado).
2. "uploading an existing file": arrastra el contenido de esta carpeta (no la carpeta en sí). Commit.

## 3. Netlify
1. app.netlify.com > Add new site > Import an existing project > GitHub > tu repositorio.
2. Netlify lee `netlify.toml` (build: `npm run build`, publicar: `dist`).
3. Site configuration > Environment variables: añade las seis variables de `.env.example` con tus valores
   (URL y claves de Supabase). `SUPABASE_SERVICE_ROLE_KEY` es secreta: no la pongas en ningún otro sitio.
4. Deploy. Cuando termine te da una dirección tipo `algo.netlify.app`.

## 4. Dominio (Cloudflare)
1. Netlify > Domain management > Add a domain, y escribe el tuyo.
2. En Cloudflare > DNS, crea lo que Netlify indique (normalmente un CNAME hacia `tu-sitio.netlify.app`).
   Pon el proxy de Cloudflare en "solo DNS" (nube gris) hasta que Netlify confirme el dominio.

## 5. Volver a Supabase
Authentication > URL Configuration: pon como "Site URL" tu dominio final (https://...) y añádelo a "Redirect URLs".
Sin esto, el enlace del correo de verificación no lleva a tu web.

## 6. Diego Elías como propietario y Kike como segundo propietario
1. Diego Elías se registra en la web con diegoeliasorti6@gmail.com, poniendo "Diego Elías" como nombre,
   y confirma el correo. Esa cuenta queda como propietaria automáticamente y ve todas las cuentas.
2. Kike Bogantes se registra con su propio correo y confirma el enlace.
3. Diego entra en Agenda > Equipo, escribe el correo de Kike y pulsa "Hacer propietario".
   Desde ese momento Kike gestiona citas, planes y chats igual que Diego.
   Diego puede quitarle el acceso desde la misma pantalla.
4. Prueba: con otro correo real, regístrate como cliente, pide una cita y un plan a distancia,
   y comprueba que los dos propietarios los ven.
