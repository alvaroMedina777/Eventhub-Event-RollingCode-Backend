<p align="center">
  <img src="docs/assets/ticketologo.png" alt="TICKETO" width="220">
</p>

<h1 align="center">TICKETO Backend</h1>

<p align="center">API REST para la gestion de eventos, entradas, pagos y asistencia cultural.</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express">
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB">
  <img src="https://img.shields.io/badge/Mongoose-880000?style=for-the-badge&logo=mongoose&logoColor=white" alt="Mongoose">
  <img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT">
  <img src="https://img.shields.io/badge/pnpm-F69220?style=for-the-badge&logo=pnpm&logoColor=white" alt="pnpm">
  <img src="https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white" alt="Cloudinary">
  <img src="https://img.shields.io/badge/Mercado_Pago-00A9E0?style=for-the-badge&logo=mercadopago&logoColor=white" alt="Mercado Pago">
  <img src="https://img.shields.io/badge/Brevo-1476F1?style=for-the-badge&logo=brevo&logoColor=white" alt="Brevo">
  <img src="https://img.shields.io/badge/Google_Gemini-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Gemini">
  <img src="https://img.shields.io/badge/Bruno-F4AA41?style=for-the-badge&logo=bruno&logoColor=black" alt="Bruno">
</p>

## Descripcion

Backend de TICKETO desarrollado con Node.js, Express y MongoDB. Expone la API para autenticacion, usuarios, eventos, carga de imagenes, compras con Mercado Pago Checkout Pro, webhooks de pago, envio de correos y el asistente cultural con Gemini.

## Stack

- Node.js con modulos ES
- Express 5
- MongoDB y Mongoose
- JWT almacenado en cookie httpOnly
- Cloudinary para imagenes de eventos
- Mercado Pago Checkout Pro
- Brevo para correos transaccionales
- Gemini para el Concierge Cultural
- Bruno para documentar y probar la API

## Funcionalidades

- Registro, verificacion de email, login, sesion y logout.
- Gestion de usuarios y roles: cliente, organizador y superadmin.
- CRUD de eventos con baja logica, filtros, busqueda, paginacion y ordenamiento.
- Subida de imagenes de eventos a Cloudinary.
- Creacion y cancelacion de compras con control de stock.
- Integracion con Mercado Pago Checkout Pro y procesamiento de webhooks.
- Vencimiento automatico de compras pendientes.
- Envio de correo de confirmacion de compra.
- Concierge Cultural con recomendaciones de eventos disponibles.
- Rate limiting y validacion de datos de entrada.

## Requisitos

- Node.js 22 o superior
- pnpm
- MongoDB

## Inicio rapido

```bash
cp .env.example .env
pnpm install
pnpm seed
pnpm dev
```

El servidor levanta en `http://localhost:5300` por defecto, o en el puerto indicado en `PORT`.

## Variables de entorno

| Variable | Obligatoria | Descripcion |
| --- | --- | --- |
| `PORT` | No | Puerto del servidor. Por defecto `5300`. |
| `MONGO_URI` | Si | Cadena de conexion a MongoDB. |
| `JWT_SECRET` | Si | Clave para firmar los tokens de sesion. |
| `JWT_EXPIRES` | No | Duracion del token. Por defecto `7d`. |
| `CORS_ORIGIN` | No | Origenes permitidos, separados por coma. |
| `COOKIE_SAMESITE` | No | Politica SameSite de la cookie. |
| `COOKIE_SECURE` | No | Indica si la cookie requiere HTTPS. |
| `CLOUDINARY_CLOUD_NAME` | Si | Nombre del cloud de Cloudinary. |
| `CLOUDINARY_API_KEY` | Si | API key de Cloudinary. |
| `CLOUDINARY_API_SECRET` | Si | API secret de Cloudinary. |
| `BREVO_API_KEY` | Para correos | API key de Brevo. |
| `EMAIL_REMITENTE` | Para correos | Remitente de los correos. |
| `MP_ACCESS_TOKEN` | Para pagos | Access token de Mercado Pago. |
| `FRONT_URL` | Para pagos | URL publica del frontend. |
| `API_URL` | Para pagos | URL publica del backend. |
| `GEMINI_API_KEY` | Para Concierge | API key de Gemini. |
| `SEED_ORGANIZER_PASSWORD` | Para seed | Password del organizador inicial si no existe. |

## Scripts

| Script | Descripcion |
| --- | --- |
| `pnpm dev` | Inicia el servidor en modo desarrollo. |
| `pnpm start` | Inicia el servidor en modo normal. |
| `pnpm seed` | Carga eventos iniciales de prueba. |
| `pnpm bruno:fixtures` | Prepara usuarios, eventos y compra de prueba para la coleccion de Bruno. |

## Endpoints

| Metodo | Ruta | Acceso | Descripcion |
| --- | --- | --- | --- |
| GET | `/api/health` | Publico | Estado de la API. |
| POST | `/api/auth/register` | Publico | Registra un usuario y envia codigo de verificacion. |
| POST | `/api/auth/verify-email` | Publico | Verifica el email con codigo. |
| POST | `/api/auth/login` | Publico | Inicia sesion y setea la cookie de autenticacion. |
| GET | `/api/auth/me` | Autenticado | Devuelve el usuario de la sesion. |
| POST | `/api/auth/logout` | Publico | Cierra la sesion. |
| GET | `/api/users` | Superadmin | Lista usuarios. |
| GET | `/api/users/:id` | Superadmin | Obtiene un usuario por ID. |
| PATCH | `/api/users/profile` | Autenticado | Actualiza el nombre de usuario. |
| PATCH | `/api/users/:id/role` | Superadmin | Cambia el rol de un usuario. |
| GET | `/api/events` | Publico | Lista eventos activos con filtros y paginacion. |
| GET | `/api/events/:id` | Publico | Obtiene un evento activo por ID. |
| GET | `/api/events/organizer/:id` | Publico | Lista eventos activos de un organizador. |
| POST | `/api/events` | Organizador o superadmin | Crea un evento. |
| PATCH | `/api/events/:id` | Dueno o superadmin | Actualiza un evento. |
| DELETE | `/api/events/:id` | Dueno o superadmin | Desactiva un evento. |
| PUT | `/api/upload/:id` | Dueno o superadmin | Sube la imagen de un evento. |
| POST | `/api/purchases` | Autenticado | Crea una compra y la preferencia de pago. |
| GET | `/api/purchases/me` | Autenticado | Lista las compras del usuario. |
| PATCH | `/api/purchases/:id/cancel` | Autenticado | Cancela una compra pendiente propia. |
| POST | `/api/purchases/webhook` | Publico | Recibe notificaciones de Mercado Pago. |
| POST | `/api/concierge` | Publico | Consulta al Concierge Cultural. |

## Documentacion con Bruno

La coleccion de Bruno vive en `docs/bruno/TICKETO` e incluye requests para todos los endpoints, variables de entorno, encadenamiento de IDs y assertions.

```bash
pnpm bruno:fixtures
pnpm dev
```

Luego abrir la coleccion en Bruno, seleccionar el entorno `local` y ejecutar las carpetas en orden. La guia completa esta en [docs/bruno/README.md](docs/bruno/README.md).

<p align="center">
  <img src="docs/assets/bruno-ticketo.png" alt="Coleccion TICKETO en Bruno" width="900">
</p>

## Estructura del proyecto

```text
.
├── docs/
│   ├── assets/
│   └── bruno/TICKETO/
├── scripts/
│   ├── brunoFixtures.js
│   └── seedEvents.js
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── services/
│   └── utils/
├── index.js
└── package.json
```
