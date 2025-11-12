import express, { Application } from "express";
import cors from "cors";
import dotenv from "dotenv";

// Cargar variables de entorno PRIMERO
dotenv.config();

// Importar después de cargar dotenv
import { initializeDatabase } from "./database/db";
import { errorHandler } from "./middleware/errorHandler";

// Routes
import authRoutes from "./routes/authRoutes";
import farmRoutes from "./routes/farmRoutes";
import batchRoutes from "./routes/batchRoutes";
import productionRecordRoutes from "./routes/productionRecordRoutes";
import notificationRuleRoutes from "./routes/notificationRuleRoutes";

const app: Application = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Inicializar base de datos
initializeDatabase();

// Routes
app.use("/api/users", authRoutes);
app.use("/api/farms", farmRoutes);
app.use("/api/batches", batchRoutes);
app.use("/api/production-records", productionRecordRoutes);
app.use("/api/notification-rules", notificationRuleRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "API is running" });
});

// Error handler
app.use(errorHandler);

export default app;

