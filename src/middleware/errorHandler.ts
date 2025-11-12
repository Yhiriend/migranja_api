import { Request, Response, NextFunction } from "express";

export function errorHandler(
  err: Error,
  _: Request,
  res: Response,
  __: NextFunction
): void {
  console.error("Error:", err);
  console.error("Stack:", err.stack);

  // Si el error tiene un mensaje específico, mostrarlo
  const errorMessage = err.message || "Error interno del servidor";

  res.status(500).json({
    error: {
      message: errorMessage
    },
    status: 500
  });
}

