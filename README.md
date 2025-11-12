# MiGranja API

API REST para gestión de granjas avícolas desarrollada con Node.js, Express y TypeScript.

## Características

- ✅ Autenticación JWT
- ✅ CRUD completo de Granjas
- ✅ CRUD completo de Lotes
- ✅ CRUD completo de Registros de Producción
- ✅ CRUD completo de Reglas de Notificación
- ✅ Validación de datos con Zod
- ✅ Base de datos Firebase Firestore
- ✅ TypeScript para type safety
- ✅ Manejo de errores centralizado

## Requisitos Previos

- Node.js (v18 o superior)
- npm o yarn

## Instalación

1. Instalar dependencias:
```bash
npm install
```

2. Configurar variables de entorno:
```bash
cp .env.example .env
```

Edita el archivo `.env` y configura:
- `PORT`: Puerto del servidor (default: 3000)
- `JWT_SECRET`: Secreto para firmar tokens JWT
- `FIREBASE_SERVICE_ACCOUNT_KEY`: JSON stringificado de las credenciales de Firebase (opción 1)
- `FIREBASE_SERVICE_ACCOUNT_PATH`: Ruta al archivo JSON de credenciales de Firebase (opción 2)

**Nota:** Si no se configuran las opciones anteriores, se usará Application Default Credentials (para Google Cloud).

## Uso

### Desarrollo
```bash
npm run dev
```

### Producción
```bash
npm run build
npm start
```

## Estructura del Proyecto

```
src/
├── controllers/     # Controladores de cada recurso
├── database/        # Configuración de base de datos
├── middleware/      # Middleware (auth, error handling)
├── routes/          # Definición de rutas
├── types/           # Tipos TypeScript
├── utils/           # Utilidades (JWT, password, UUID)
├── validators/      # Validaciones con Zod
├── app.ts           # Configuración de Express
└── server.ts        # Punto de entrada del servidor
```

## Endpoints

Ver la documentación completa en `API_DOC.md`.

### Autenticación
- `POST /api/users/login` - Iniciar sesión
- `POST /api/users/register` - Registrar usuario

### Granjas
- `GET /api/farms` - Listar granjas
- `POST /api/farms` - Crear granja
- `PUT /api/farms/:farmId` - Actualizar granja
- `DELETE /api/farms/:farmId` - Eliminar granja

### Lotes
- `GET /api/batches?farmId={farmId}` - Listar lotes
- `POST /api/batches` - Crear lote
- `PUT /api/batches/:batchId` - Actualizar lote
- `DELETE /api/batches/:batchId` - Eliminar lote

### Registros de Producción
- `GET /api/production-records?batchId={batchId}` - Listar registros
- `POST /api/production-records` - Crear registro
- `PUT /api/production-records/:recordId` - Actualizar registro
- `DELETE /api/production-records/:recordId` - Eliminar registro

### Reglas de Notificación
- `GET /api/notification-rules?batchId={batchId}` - Listar reglas
- `POST /api/notification-rules` - Crear regla
- `PUT /api/notification-rules/:ruleId` - Actualizar regla
- `DELETE /api/notification-rules/:ruleId` - Eliminar regla

## Autenticación

Todos los endpoints (excepto login y register) requieren un token JWT en el header:

```
Authorization: Bearer {token}
```

## Base de Datos

La aplicación usa **Firebase Firestore** como base de datos. 

### Configuración de Firebase

1. Crea un proyecto en [Firebase Console](https://console.firebase.google.com/)
2. Habilita Firestore Database en tu proyecto
3. Genera una clave de cuenta de servicio:
   - Ve a Configuración del proyecto > Cuentas de servicio
   - Haz clic en "Generar nueva clave privada"
   - Descarga el archivo JSON

4. Configura las credenciales usando variables de entorno individuales:

   Agrega las siguientes variables a tu archivo `.env`:
   ```env
   FIREBASE_TYPE=service_account
   FIREBASE_PROJECT_ID=tu-proyecto-id
   FIREBASE_PRIVATE_KEY_ID=tu-private-key-id
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@tu-proyecto.iam.gserviceaccount.com
   FIREBASE_CLIENT_ID=tu-client-id
   FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
   FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
   FIREBASE_AUTH_PROVIDER_X509_CERT_URL=https://www.googleapis.com/oauth2/v1/certs
   FIREBASE_CLIENT_X509_CERT_URL=https://www.googleapis.com/robot/v1/metadata/x509/...
   ```

   **Nota:** Puedes obtener estos valores del archivo JSON de credenciales que descargaste de Firebase Console.

   **Alternativa:** Si estás ejecutando en Google Cloud, se usará Application Default Credentials automáticamente.

### Colecciones de Firestore

Las siguientes colecciones se crean automáticamente al usar la API:
- `users` - Usuarios
- `farms` - Granjas
- `batches` - Lotes
- `production_records` - Registros de producción
- `notification_rules` - Reglas de notificación

## Scripts Disponibles

- `npm run dev` - Inicia el servidor en modo desarrollo con hot reload
- `npm run build` - Compila TypeScript a JavaScript
- `npm start` - Inicia el servidor en modo producción
- `npm run type-check` - Verifica tipos sin compilar

## Licencia

ISC

