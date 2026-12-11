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

---

## 7. Mejoras nuevas (reseñas, recordatorios, progreso, huecos libres, inglés, app instalable)

**Nota:** el alojamiento actual es Cloudflare Workers (el apartado 3 sobre Netlify está obsoleto).

1. **Base de datos.** En Supabase > SQL Editor pega y ejecuta el contenido de `supabase-actualizacion-0008.sql`. Se ejecuta una sola vez.
2. **Variables de ejecución** (Worker > Configuración > Variables y secretos):
   - `RESEND_API_KEY` (secreto): clave de Resend.
   - `REMINDER_FROM`: remitente verificado, por ejemplo `Kike Bogantes <citas@tudominio.es>`.
   - `CRON_SECRET` (secreto): una contraseña larga inventada por ti.
   Sin `RESEND_API_KEY` y `REMINDER_FROM` no se envían correos, pero la tarea diaria sigue consultando la base de datos (así Supabase gratis no se pausa).
3. **Tarea diaria.** En GitHub crea `.github/workflows/recordatorios.yml` con el contenido de `extras/recordatorios.yml` (botón Add file > Create new file, escribiendo la ruta completa). En Settings > Secrets and variables > Actions añade:
   - `REMINDERS_URL` = `https://TU-DOMINIO/api/reminders`
   - `CRON_SECRET` = el mismo valor que en Cloudflare.
   Pruébalo en Actions > Recordatorios > Run workflow.
4. **Resend:** hasta que verifiques un dominio propio, solo puede enviar a tu propio correo. Verifica el dominio cuando se compre.
5. **Huecos libres.** Kike entra en `/disponibilidad` y marca sus horas. Si no marca ninguna, los clientes siguen pidiendo cita eligiendo día en el calendario.
6. **Reseñas.** Solo pueden opinar clientes con cita aceptada o plan activo. Kike las aprueba en `/resenas`. Las reseñas inventadas de la portada ya no existen: la sección aparece cuando hay alguna aprobada.
7. **App instalable.** Desde el móvil: menú del navegador > «Añadir a pantalla de inicio».
8. **Idioma.** El selector ES/EN está en la cabecera. Portada, acceso, formulario de cita y las páginas nuevas están traducidos; el interior de agenda y planes sigue mayormente en español.
9. **Antes de entregar al cliente:** rellena los datos del titular en `src/components/legal-page.tsx` y la fecha en la política de privacidad.

## 8. Teléfono y versión de día/noche
- El WhatsApp de Kike es +34 625 98 28 54 (`src/lib/site.ts`).
- Hay dos versiones de la web: **noche** (la de siempre, por defecto) y **día** (fondo claro, logo con negro y blanco invertidos). El botón sol/luna de la cabecera cambia entre ellas y recuerda la elección en ese navegador. El logo de día es `public/kike-bogantes-simbolo-dia.png`.

## 9. Sección "Sobre mí"
La portada incluye la foto de Kike (`public/kike.jpg`) y un texto basado solo en lo que ya dice la web. Para añadir datos reales (titulación, años de experiencia…), Kike los confirma y se escriben en `src/lib/about.ts`; mientras esté vacío no se muestra ninguno. La foto lleva el logo de Wellness Revolution en la camiseta: conviene que Kike confirme que quiere esa foto.
