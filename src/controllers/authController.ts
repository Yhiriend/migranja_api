import { Request, Response } from "express";
import { db, collections } from "../database/db";
import { hashPassword, comparePassword } from "../utils/password";
import { generateToken } from "../utils/jwt";
import { generateId } from "../utils/uuid";
import { LoginRequest, RegisterRequest } from "../types";

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password }: LoginRequest = req.body;

    const usersSnapshot = await db.collection(collections.users)
      .where("email", "==", email)
      .limit(1)
      .get();

    if (usersSnapshot.empty) {
      res.status(401).json({
        error: {
          message: "Invalid credentials"
        },
        status: 401
      });
      return;
    }

    const userDoc = usersSnapshot.docs[0];
    const user = { id: userDoc.id, ...userDoc.data() } as any;

    const isValidPassword = await comparePassword(password, user.password);

    if (!isValidPassword) {
      res.status(401).json({
        error: {
          message: "Invalid credentials"
        },
        status: 401
      });
      return;
    }

    const token = generateToken({
      userId: user.id,
      email: user.email
    });

    res.status(200).json({
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          created_at: user.created_at
        }
      },
      status: 200
    });
  } catch (error: any) {
    console.error("Login error:", error);
    console.error("Error details:", error.message);
    console.error("Error stack:", error.stack);
    
    // Si es un error de Firebase, dar más información
    if (error.code) {
      console.error("Firebase error code:", error.code);
    }
    
    res.status(500).json({
      error: {
        message: error.message || "Error interno del servidor",
        details: process.env.NODE_ENV === "development" ? error.message : undefined
      },
      status: 500
    });
  }
}

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { email, password, name }: RegisterRequest = req.body;

    // Verificar si el email ya existe
    const existingUsersSnapshot = await db.collection(collections.users)
      .where("email", "==", email)
      .limit(1)
      .get();

    if (!existingUsersSnapshot.empty) {
      res.status(400).json({
        error: {
          fields: {
            email: "Email already exists"
          }
        },
        status: 400
      });
      return;
    }

    const hashedPassword = await hashPassword(password);
    const id = generateId();
    const createdAt = new Date().toISOString();

    await db.collection(collections.users).doc(id).set({
      email,
      name,
      password: hashedPassword,
      created_at: createdAt
    });

    res.status(201).json({
      data: {
        id,
        email,
        name,
        created_at: createdAt
      },
      status: 201
    });
  } catch (error: any) {
    console.error("Register error:", error);
    console.error("Error details:", error.message);
    console.error("Error stack:", error.stack);
    
    // Si es un error de Firebase, dar más información
    if (error.code) {
      console.error("Firebase error code:", error.code);
    }
    
    res.status(500).json({
      error: {
        message: error.message || "Error interno del servidor",
        details: process.env.NODE_ENV === "development" ? error.message : undefined
      },
      status: 500
    });
  }
}
