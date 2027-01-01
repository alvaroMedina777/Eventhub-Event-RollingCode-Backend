# Coleccion Bruno - TICKETO API

Coleccion de Bruno incluida en el repositorio para documentar y ejecutar todos los endpoints del backend de TICKETO.

Ruta de la coleccion: `docs/bruno/TICKETO`

## Preparacion

1. Tener MongoDB disponible y el archivo `.env` configurado en la raiz del backend.
2. Instalar dependencias.

```bash
pnpm install
```

3. Crear los datos de prueba que usa la coleccion.

```bash
pnpm bruno:fixtures
```

4. Levantar el servidor.

```bash
pnpm dev
```

5. Abrir la coleccion `docs/bruno/TICKETO` en Bruno y seleccionar el entorno `local`.

El entorno `local` apunta a `http://localhost:5300`. Si el backend corre en otro puerto, ajustar `baseUrl` en `environments/local.bru` o en las variables del entorno desde Bruno.

## Entorno local

| Variable | Valor |
| --- | --- |
| `baseUrl` | `http://localhost:5300` |
| `adminEmail` | `bruno.superadmin@ticketotest.com` |
| `adminPassword` | `Password123` |
| `adminUserId` | `64b000000000000000000001` |
| `registerUsername` | `BrunoRegistro` |
| `registerEmail` | `bruno.registro@ticketotest.com` |
| `registerPassword` | `Password123` |
| `verifyEmail` | `verificar.bruno@ticketotest.com` |
| `verifyCode` | `123456` |
| `verifyUserId` | `64b000000000000000000002` |
| `eventId` | `64b0000000000000000000a1` |
| `eventToDeleteId` | `64b0000000000000000000b2` |
| `pendingPurchaseId` | `64b0000000000000000000c3` |

Son datos de prueba locales. No usar estas credenciales en produccion.

## Requests

Ejecutar las carpetas en el orden sugerido. El login deja la cookie de sesion en Bruno para los requests autenticados.

### Health

| Request | Metodo | Endpoint | Esperado |
| --- | --- | --- | --- |
| Health check | GET | `/api/health` | 200 |

### Auth

| Request | Metodo | Endpoint | Esperado |
| --- | --- | --- | --- |
| Registrar usuario | POST | `/api/auth/register` | 201 |
| Verificar email | POST | `/api/auth/verify-email` | 200 |
| Iniciar sesion | POST | `/api/auth/login` | 200 |
| Usuario autenticado | GET | `/api/auth/me` | 200 |
| Login invalido | POST | `/api/auth/login` | 401 |

### Users

| Request | Metodo | Endpoint | Esperado |
| --- | --- | --- | --- |
| Listar usuarios | GET | `/api/users` | 200 |
| Obtener usuario por ID | GET | `/api/users/:id` | 200 |
| Actualizar perfil | PATCH | `/api/users/profile` | 200 |
| Cambiar rol | PATCH | `/api/users/:id/role` | 200 |

### Events

| Request | Metodo | Endpoint | Esperado |
| --- | --- | --- | --- |
| Listar eventos | GET | `/api/events?page=1&limit=5` | 200 |
| Obtener evento por ID | GET | `/api/events/:id` | 200 |
| Eventos por organizador | GET | `/api/events/organizer/:id` | 200 |
| Crear evento | POST | `/api/events` | 201 |
| Actualizar evento | PATCH | `/api/events/:id` | 200 |
| Desactivar evento | DELETE | `/api/events/:id` | 200 |

### Upload

| Request | Metodo | Endpoint | Esperado |
| --- | --- | --- | --- |
| Subir imagen de evento | PUT | `/api/upload/:id` | 200 |

El request usa `fixtures/event.webp` como archivo multipart.

### Purchases

| Request | Metodo | Endpoint | Esperado |
| --- | --- | --- | --- |
| Crear compra | POST | `/api/purchases` | 201 |
| Mis compras | GET | `/api/purchases/me` | 200 |
| Cancelar compra | PATCH | `/api/purchases/:id/cancel` | 200 |
| Webhook de Mercado Pago | POST | `/api/purchases/webhook` | 200 |

La compra que cancela el request `Cancelar compra` es la compra pendiente creada por `pnpm bruno:fixtures`. La creacion de compra guarda el ID de la nueva compra en la variable `createdPurchaseId`.

### Concierge

| Request | Metodo | Endpoint | Esperado |
| --- | --- | --- | --- |
| Consultar concierge | POST | `/api/concierge` | 200 |
| Concierge sin mensaje | POST | `/api/concierge` | 400 |

### Session

| Request | Metodo | Endpoint | Esperado |
| --- | --- | --- | --- |
| Cerrar sesion | POST | `/api/auth/logout` | 200 |

## Variables encadenadas

- `Iniciar sesion` guarda la cookie de sesion en el cookie jar de Bruno.
- `Crear evento` guarda el ID creado en `createdEventId`.
- `Crear compra` guarda el ID creado en `createdPurchaseId`.

## Servicios externos

Algunos requests dependen de servicios configurados en el `.env` del backend:

- `Registrar usuario` envia un correo de verificacion con Brevo. Si el envio falla, el endpoint devuelve 503.
- `Subir imagen de evento` sube el archivo a Cloudinary.
- `Crear compra` crea la preferencia en Mercado Pago si `MP_ACCESS_TOKEN`, `FRONT_URL` y `API_URL` estan configurados.
- `Consultar concierge` usa Gemini. Requiere `GEMINI_API_KEY` para obtener recomendaciones reales.

## Repetir la ejecucion

La coleccion modifica datos de prueba. Antes de volver a ejecutarla desde el inicio, correr:

```bash
pnpm bruno:fixtures
```

El script elimina y vuelve a crear solo los usuarios, eventos y compras de prueba identificados por los emails `@ticketotest.com`, los IDs fijos de la coleccion y el titulo `Evento creado desde Bruno`.
