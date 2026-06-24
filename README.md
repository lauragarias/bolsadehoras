# ✱ Portal de clientes · Laura G.Arias

Portal web donde tus clientes de **bolsa de horas** entran con su contraseña y ven:

- **Su bolsa de horas en vivo** (cuánto han consumido y cuánto les queda) — leído de tu Airtable.
- **Sus tareas** y un formulario para **pedirte nuevas** → se crean solas en **Todoist**.
- **Sus accesos/credenciales**, que caen en tu tabla `Credenciales` de Airtable.

Y tú tienes un **panel de administración** con:

- Un **cronómetro** para asignar tu tiempo a un cliente y que se **descuente de su bolsa**.
- La vista de todos los clientes, su consumo, y un botón para **darles acceso** al portal.

Todo se apoya en tu base de Airtable **Laura G.Arias** (no duplica datos).

---

## 1. Qué necesitas instalado

- **Node.js 18 o superior** → https://nodejs.org (descarga la versión "LTS").
  Para comprobar si lo tienes, abre la Terminal y escribe `node -v`.

## 2. Poner en marcha el proyecto (en tu Mac)

Abre la Terminal dentro de esta carpeta y ejecuta, una sola vez:

```bash
npm install
```

Luego crea tu archivo de configuración a partir del ejemplo:

```bash
cp .env.local.example .env.local
```

Abre `.env.local` y rellena los valores (ver apartado 3). Cuando esté listo:

```bash
npm run dev
```

Abre el navegador en **http://localhost:3000**.

## 3. Los valores de `.env.local` (los secretos)

| Variable | De dónde sale |
|---|---|
| `AIRTABLE_TOKEN` | Airtable → foto de perfil → *Developer hub* → *Personal access tokens* → crea uno con permisos `data.records:read`, `data.records:write`, `schema.bases:read` sobre la base **Laura G.Arias**. |
| `AIRTABLE_BASE_ID` | Ya viene puesto (`apps2BpbLBw6hVoGR`). |
| `TODOIST_TOKEN` | Todoist → Ajustes → *Integraciones* → pestaña *Para desarrolladores* → copia el *API token*. |
| `TODOIST_PROJECT_ID` | (Opcional) ID del proyecto de Todoist donde quieres que caigan las tareas. Si lo dejas vacío, van a la Bandeja de entrada. |
| `SESSION_SECRET` | Una cadena larga y secreta. Genérala con: `openssl rand -base64 32` |
| `ADMIN_EMAIL` | Tu email (ya viene el tuyo puesto). |
| `ADMIN_PASSWORD_HASH` | El "hash" de tu contraseña de admin. Genéralo con el comando de abajo. |

### Generar tu contraseña de admin

```bash
npm run hash -- "laContraseñaQueQuieras"
```

Copia el `Hash:` que imprime y pégalo en `ADMIN_PASSWORD_HASH`.

## 4. Dar acceso a un cliente

1. Entra al portal con tu email y tu contraseña de admin → vas al **panel**.
2. En la tarjeta del cliente, pulsa **Gestionar** → **Dar / reiniciar acceso**.
3. Escribe su email y una contraseña, y guarda.
4. Pásale al cliente esa contraseña y la dirección del portal. ¡Listo!

> Solo aparecen en el panel los clientes que **tienen una bolsa de horas** creada en Airtable.

## 5. El cronómetro

Arriba del panel: elige **cliente** + **bolsa** (+ tarea si quieres), dale a **Empezar**,
y al terminar pulsa **Guardar**. La sesión se registra en la tabla `Sesiones` y el tiempo
se suma a `hConsumidasPortal` de esa bolsa → el cliente lo ve al instante.

> `hConsumidas` (tu campo manual de siempre) **no se toca**. El portal usa un campo aparte,
> `hConsumidasPortal`, y suma los dos para calcular lo que le queda al cliente.

## 6. Publicar en internet (Vercel)

1. Crea una cuenta en https://vercel.com (gratis).
2. Sube esta carpeta a un repositorio de GitHub (o usa `vercel` desde la Terminal).
3. En Vercel → *Import project* → añade **las mismas variables** de `.env.local` en
   *Settings → Environment Variables*.
4. Deploy. Tendrás una URL pública; puedes conectarle tu dominio.

---

## Seguridad — léelo

- Las **contraseñas del portal** (la tuya y la de los clientes) se guardan **cifradas** (hash bcrypt). Nadie puede leerlas, ni siquiera tú.
- Las **credenciales que suben los clientes** (sus accesos a WordPress, Google, etc.) se guardan en tu tabla `Credenciales` de Airtable **en texto legible**, como pediste. Quien tenga acceso a tu base puede verlas. Limita quién entra a esa base.
- Nunca subas `.env.local` a internet (ya está protegido en `.gitignore`).

## Estructura

```
src/
  app/
    login/          Pantalla de acceso
    dashboard/      Portal del cliente (bolsa, tareas, accesos)
    admin/          Panel de Laura (cronómetro + clientes)
    api/sesiones/   Guarda las sesiones del cronómetro
  components/       Tarjeta de la bolsa de horas
  lib/              Airtable, Todoist, sesiones, autenticación
```
