# Instrucciones para usar la Colección de Postman

## Importar la Colección

1. Abre Postman
2. Haz clic en **Import** (botón en la esquina superior izquierda)
3. Selecciona el archivo `MiGranja_API.postman_collection.json`
4. La colección se importará con todos los endpoints

## Configuración Inicial

### Variables de Colección

La colección incluye las siguientes variables que se configuran automáticamente:

- `baseUrl`: URL base de la API (por defecto: `http://localhost:3000`)
- `authToken`: Token JWT de autenticación (se guarda automáticamente después del login)
- `userId`: ID del usuario autenticado
- `farmId`: ID de la granja creada
- `batchId`: ID del lote creado
- `recordId`: ID del registro de producción creado
- `ruleId`: ID de la regla de notificación creada

### Cambiar la URL Base

Si tu API está en un servidor diferente:

1. Haz clic derecho en la colección **MiGranja API**
2. Selecciona **Edit**
3. Ve a la pestaña **Variables**
4. Cambia el valor de `baseUrl` a tu URL (ej: `https://api.migranja.com`)
5. Haz clic en **Save**

## Flujo de Uso Recomendado

### 1. Verificar que el servidor esté corriendo

Primero, ejecuta el endpoint **Health Check** para verificar que la API esté funcionando:
- `GET /health`

### 2. Registrar un nuevo usuario

Ejecuta el endpoint:
- `POST /api/users/register`

Esto creará un nuevo usuario. El `userId` se guardará automáticamente en las variables de la colección.

### 3. Iniciar sesión

Ejecuta el endpoint:
- `POST /api/users/login`

**Importante:** El token JWT se guardará automáticamente en la variable `authToken` y se usará en todas las peticiones siguientes que requieran autenticación.

### 4. Crear una granja

Ejecuta el endpoint:
- `POST /api/farms`

El `farmId` se guardará automáticamente para usar en los siguientes pasos.

### 5. Crear un lote

Ejecuta el endpoint:
- `POST /api/batches`

El `batchId` se guardará automáticamente.

### 6. Crear registros de producción

Puedes crear diferentes tipos de registros:
- `POST /api/production-records` (Alimentación)
- `POST /api/production-records` (Peso)
- `POST /api/production-records` (Huevos)
- `POST /api/production-records` (Vacuna)

### 7. Crear reglas de notificación

Ejecuta el endpoint:
- `POST /api/notification-rules`

## Características de la Colección

### Autenticación Automática

La colección está configurada para usar Bearer Token automáticamente. Una vez que hagas login, el token se guardará y se usará en todas las peticiones que requieran autenticación.

### Variables Automáticas

Los siguientes endpoints guardan automáticamente los IDs en variables:
- **Registrar Usuario** → guarda `userId`
- **Login** → guarda `authToken` y `userId`
- **Crear Granja** → guarda `farmId`
- **Crear Lote** → guarda `batchId`
- **Crear Registro de Producción** → guarda `recordId`
- **Crear Regla de Notificación** → guarda `ruleId`

### Ejemplos de Request Bodies

Cada endpoint incluye ejemplos de request bodies que puedes modificar según tus necesidades.

## Estructura de la Colección

La colección está organizada en las siguientes carpetas:

1. **Autenticación**
   - Registrar Usuario
   - Login

2. **Granjas**
   - Listar Granjas
   - Crear Granja
   - Actualizar Granja
   - Eliminar Granja

3. **Lotes**
   - Listar Lotes (con filtro por farmId)
   - Listar Todos los Lotes
   - Crear Lote
   - Actualizar Lote
   - Eliminar Lote

4. **Registros de Producción**
   - Listar Registros (con filtro por batchId)
   - Listar Todos los Registros
   - Crear Registro - Alimentación
   - Crear Registro - Peso
   - Crear Registro - Huevos
   - Crear Registro - Vacuna
   - Actualizar Registro
   - Eliminar Registro

5. **Reglas de Notificación**
   - Listar Reglas (con filtro por batchId)
   - Listar Todas las Reglas
   - Crear Regla - Alimentación
   - Crear Regla - Vacunación
   - Crear Regla - Recolección de Huevos
   - Actualizar Regla
   - Eliminar Regla

6. **Health Check**
   - Verificar estado del servidor

## Notas Importantes

- **Fechas:** Todas las fechas deben estar en formato ISO 8601 (ej: `2024-01-15T10:30:00Z`)
- **Tipos de Registros:** Los tipos válidos son: `feeding`, `weight`, `egg`, `vaccine`
- **Tipos de Reglas:** Los tipos válidos son: `feeding`, `vaccination`, `egg_collection`
- **Formato de Tiempo:** Las reglas de notificación usan formato `HH:mm` (24 horas)

## Solución de Problemas

### Error 401 (Unauthorized)
- Verifica que hayas ejecutado el endpoint de Login primero
- El token puede haber expirado, vuelve a hacer login

### Error 404 (Not Found)
- Verifica que los IDs en las variables sean correctos
- Asegúrate de que el recurso exista en la base de datos

### Error 400 (Bad Request)
- Verifica que los datos del request body sean válidos
- Revisa que los campos requeridos estén presentes
- Verifica los formatos de fecha y otros campos

### Variables no se actualizan
- Asegúrate de que los scripts de test estén habilitados en Postman
- Verifica que la respuesta tenga el código de estado esperado (200, 201)

