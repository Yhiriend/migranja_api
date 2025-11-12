# Solución de Problemas - MiGranja API

## Error al consumir endpoints

Si estás recibiendo errores al consumir cualquier endpoint, sigue estos pasos:

### 1. Verificar que el servidor esté corriendo

```bash
npm run dev
```

Deberías ver mensajes como:
```
✅ Firebase inicializado con...
✅ Firestore inicializado correctamente
✅ Base de datos inicializada correctamente
🚀 Servidor corriendo en el puerto 3000
```

### 2. Verificar configuración de Firebase

El error más común es que Firebase no esté configurado correctamente. Verifica:

#### Configurar variables de entorno individuales

1. Crea un archivo `.env` en la raíz del proyecto
2. Obtén tus credenciales de Firebase:
   - Ve a [Firebase Console](https://console.firebase.google.com/)
   - Selecciona tu proyecto
   - Ve a Configuración del proyecto > Cuentas de servicio
   - Haz clic en "Generar nueva clave privada"
   - Descarga el archivo JSON

3. Abre el archivo JSON descargado y copia cada valor a las variables de entorno correspondientes en tu `.env`:
```env
FIREBASE_TYPE=service_account
FIREBASE_PROJECT_ID=valor-del-campo-project_id
FIREBASE_PRIVATE_KEY_ID=valor-del-campo-private_key_id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=valor-del-campo-client_email
FIREBASE_CLIENT_ID=valor-del-campo-client_id
FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
FIREBASE_AUTH_PROVIDER_X509_CERT_URL=https://www.googleapis.com/oauth2/v1/certs
FIREBASE_CLIENT_X509_CERT_URL=valor-del-campo-client_x509_cert_url
```

**Nota:** 
- El campo `FIREBASE_PRIVATE_KEY` debe incluir los saltos de línea como `\n`
- En Windows, asegúrate de usar comillas dobles para valores que contengan caracteres especiales
- Todos los campos son requeridos

### 3. Verificar que Firestore esté habilitado

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto
3. Ve a Firestore Database
4. Si no está habilitado, haz clic en "Crear base de datos"
5. Selecciona modo de producción o prueba (para desarrollo, prueba está bien)

### 4. Verificar los logs del servidor

Cuando ejecutes un endpoint, revisa la consola del servidor. Deberías ver:

**Si Firebase está bien configurado:**
```
✅ Firebase inicializado con FIREBASE_SERVICE_ACCOUNT_KEY
✅ Firestore inicializado correctamente
✅ Base de datos inicializada correctamente
```

**Si hay un error:**
```
❌ Error al inicializar Firebase...
💡 Por favor, configura FIREBASE_SERVICE_ACCOUNT_KEY o FIREBASE_SERVICE_ACCOUNT_PATH en tu archivo .env
```

### 5. Errores comunes y soluciones

#### Error: "Firebase no pudo inicializarse"
- **Causa:** No hay credenciales configuradas
- **Solución:** Configura `FIREBASE_SERVICE_ACCOUNT_KEY` o `FIREBASE_SERVICE_ACCOUNT_PATH` en `.env`

#### Error: "Error al parsear FIREBASE_SERVICE_ACCOUNT_KEY"
- **Causa:** El JSON está mal formateado
- **Solución:** Verifica que el JSON esté correctamente escapado en el archivo `.env`

#### Error: "Cannot find module 'firebase-admin'"
- **Causa:** Las dependencias no están instaladas
- **Solución:** Ejecuta `npm install`

#### Error: "Permission denied" o "Unauthorized"
- **Causa:** Las credenciales no tienen permisos en Firestore
- **Solución:** 
  1. Verifica que el archivo JSON de credenciales sea correcto
  2. Asegúrate de que Firestore esté habilitado en tu proyecto
  3. Verifica las reglas de seguridad de Firestore (para desarrollo, puedes usar reglas permisivas temporalmente)

#### Error 500 en cualquier endpoint
- **Causa:** Error en el servidor
- **Solución:** 
  1. Revisa los logs del servidor para ver el error específico
  2. Verifica que Firebase esté inicializado correctamente
  3. Verifica que las colecciones existan (se crean automáticamente al usar la API)

### 6. Probar la conexión

1. Primero prueba el health check:
```bash
curl http://localhost:3000/health
```

Deberías recibir:
```json
{"status":"ok","message":"API is running"}
```

2. Luego prueba registrar un usuario:
```bash
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User"}'
```

### 7. Verificar variables de entorno

Asegúrate de que el archivo `.env` esté en la raíz del proyecto y tenga el formato correcto:

```env
PORT=3000
JWT_SECRET=tu_secreto_aqui
FIREBASE_SERVICE_ACCOUNT_KEY='{"type":"service_account",...}'
# O
FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json
```

### 8. Limpiar y reinstalar

Si nada funciona, intenta:

```bash
# Eliminar node_modules y reinstalar
rm -rf node_modules package-lock.json
npm install

# Verificar que TypeScript compile
npm run type-check

# Reiniciar el servidor
npm run dev
```

### 9. Verificar formato del JSON en .env (Windows)

En Windows, si usas `FIREBASE_SERVICE_ACCOUNT_KEY`, el formato puede ser complicado. Prueba:

```env
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account","project_id":"..."}
```

O mejor aún, usa la opción de archivo:
```env
FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json
```

### 10. Contacto y más ayuda

Si el problema persiste:
1. Revisa los logs completos del servidor
2. Verifica que todas las dependencias estén instaladas
3. Asegúrate de estar usando Node.js v18 o superior
4. Verifica que el puerto 3000 no esté en uso por otra aplicación

