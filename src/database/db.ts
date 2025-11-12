import dotenv from "dotenv";
import admin from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore";

// Cargar variables de entorno PRIMERO antes de cualquier otra cosa
dotenv.config();

// Función para construir el objeto de credenciales desde variables de entorno
function getServiceAccountFromEnv(): admin.ServiceAccount {
  const requiredFields = [
    'FIREBASE_TYPE',
    'FIREBASE_PROJECT_ID',
    'FIREBASE_PRIVATE_KEY_ID',
    'FIREBASE_PRIVATE_KEY',
    'FIREBASE_CLIENT_EMAIL',
    'FIREBASE_CLIENT_ID',
    'FIREBASE_AUTH_URI',
    'FIREBASE_TOKEN_URI',
    'FIREBASE_AUTH_PROVIDER_X509_CERT_URL',
    'FIREBASE_CLIENT_X509_CERT_URL'
  ];


  const missingFields: string[] = [];
  const emptyFields: string[] = [];
  const serviceAccount: any = {};

  // Verificar y asignar cada campo requerido
  for (const field of requiredFields) {
    const envValue = process.env[field];
    
    // Verificar si la variable existe
    if (envValue === undefined) {
      missingFields.push(field);
    } 
    // Verificar si la variable tiene un valor (no está vacía)
    else if (envValue.trim() === '') {
      emptyFields.push(field);
    } 
    // La variable existe y tiene valor
    else {
      // Convertir el nombre de la variable de entorno al nombre del campo en el objeto
      const fieldName = field.replace('FIREBASE_', '').toLowerCase()
        .replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
      serviceAccount[fieldName] = envValue;
    }
  }

  // Construir mensaje de error detallado
  if (missingFields.length > 0 || emptyFields.length > 0) {
    let errorMessage = '❌ Error en la configuración de Firebase:\n\n';
    
    if (missingFields.length > 0) {
      errorMessage += `Las siguientes variables de entorno NO están definidas:\n`;
      missingFields.forEach(field => {
        errorMessage += `  - ${field}\n`;
      });
      errorMessage += '\n';
    }
    
    if (emptyFields.length > 0) {
      errorMessage += `Las siguientes variables de entorno están definidas pero VACÍAS:\n`;
      emptyFields.forEach(field => {
        errorMessage += `  - ${field}\n`;
      });
      errorMessage += '\n';
    }
    
    errorMessage += `Por favor, configura todas las variables de entorno necesarias en tu archivo .env\n`;
    errorMessage += `Ejemplo:\n`;
    errorMessage += `  FIREBASE_TYPE=service_account\n`;
    errorMessage += `  FIREBASE_PROJECT_ID=tu-proyecto-id\n`;
    errorMessage += `  FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\\n...\\n-----END PRIVATE KEY-----\\n"\n`;
    errorMessage += `  ... (y las demás variables requeridas)`;
    
    throw new Error(errorMessage);
  }

  return serviceAccount as admin.ServiceAccount;
}

// Inicializar Firebase Admin
// SIEMPRE usar variables de entorno - NO usar Application Default Credentials
if (!admin.apps.length) {
  try {
    const serviceAccount = getServiceAccountFromEnv();
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    console.log("✅ Firebase inicializado con variables de entorno");
    console.log(`   Proyecto: ${serviceAccount.projectId}`);
  } catch (error: any) {
    // Si falla, mostrar el error detallado y detener el servidor
    console.error("\n" + error.message);
    console.error("\n💡 El servidor no puede iniciar sin las credenciales de Firebase configuradas.");
    throw error;
  }
}

// Variable para almacenar la instancia de Firestore
let dbInstance: ReturnType<typeof getFirestore> | null = null;

// Función para obtener la instancia de Firestore de forma segura
function getDb(): ReturnType<typeof getFirestore> {
  if (dbInstance) {
    return dbInstance;
  }

  // Verificar que Firebase esté inicializado antes de obtener Firestore
  if (!admin.apps.length) {
    const error = new Error("Firebase Admin no está inicializado. Verifica tus credenciales en .env");
    console.error("❌", error.message);
    throw error;
  }

  dbInstance = getFirestore();

  if (!dbInstance) {
    const error = new Error("No se pudo obtener la instancia de Firestore");
    console.error("❌", error.message);
    throw error;
  }

  console.log("✅ Firestore inicializado correctamente");
  return dbInstance;
}

// Inicializar db - si hay error, el servidor no debería iniciar
try {
  dbInstance = getDb();
} catch (error: any) {
  console.error("❌ Error crítico al inicializar Firestore:", error.message);
  console.error("💡 El servidor no puede iniciar sin una conexión a Firestore");
  console.error("💡 Verifica tu configuración de Firebase en el archivo .env");
  // Re-lanzar el error para que el servidor no inicie
  throw error;
}

// Colecciones
export const collections = {
  users: "users",
  farms: "farms",
  batches: "batches",
  productionRecords: "production_records",
  notificationRules: "notification_rules"
};

// Función de inicialización (no es necesaria para Firestore, pero la mantenemos por compatibilidad)
export function initializeDatabase(): void {
  try {
    // Verificar que Firebase esté inicializado
    if (!admin.apps.length) {
      throw new Error("Firebase no está inicializado");
    }
    console.log("✅ Base de datos inicializada correctamente");
  } catch (error) {
    console.error("❌ Error al inicializar la base de datos:", error);
    throw error;
  }
}

// Exportar db usando getDb() para asegurar que siempre esté inicializado
export const db = getDb();
export default db;
